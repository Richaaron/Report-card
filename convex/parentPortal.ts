import { v } from "convex/values";
import { query } from "./_generated/server";
import { hashPortalId } from "./portalId";

export const getPublishedReports = query({
  args: { portalId: v.string() },
  handler: async (ctx, { portalId }) => {
    if (!/^[a-f0-9]{64}$/i.test(portalId)) return null;
    const portalIdHash = await hashPortalId(portalId.toLowerCase());
    const student = await ctx.db.query("students").withIndex("by_portal_id_hash", (q) => q.eq("portalIdHash", portalIdHash)).unique();
    if (!student) return null;
    const reports = await ctx.db.query("termReports")
      .withIndex("by_student_term", (q) => q.eq("studentId", student._id))
      .collect();
    const published = reports.filter((report) => report.status === "published");
    const result = await Promise.all(published.map(async (report) => {
      const [term, schoolClass, scores] = await Promise.all([
        ctx.db.get(report.termId),
        ctx.db.get(report.classId),
        ctx.db.query("scores").withIndex("by_student_term", (q) => q.eq("studentId", student._id).eq("termId", report.termId)).collect(),
      ]);
      const subjects = await Promise.all(scores.filter((score) => score.status === "approved").map(async (score) => ({
        ...score,
        subject: (await ctx.db.get(score.subjectId))?.name ?? "Unknown",
      })));
      return { ...report, termName: term?.name, sessionId: report.sessionId, className: schoolClass?.name, scores: subjects };
    }));
    return {
      student: {
        firstName: student.firstName,
        lastName: student.lastName,
      },
      reports: result,
    };
  },
});
