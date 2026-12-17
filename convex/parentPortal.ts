import { v } from "convex/values";
import { query } from "./_generated/server";
import { hashParentPin } from "./pin";

export const getPublishedReports = query({
  args: { admissionNumber: v.string(), pin: v.string() },
  handler: async (ctx, { admissionNumber, pin }) => {
    if (pin.length < 4 || pin.length > 12) return null;
    const student = await ctx.db.query("students").withIndex("by_admission", (q) => q.eq("admissionNumber", admissionNumber.trim())).unique();
    if (!student || student.status !== "active" || student.parentAccessPinHash !== await hashParentPin(pin, student.parentAccessPinSalt)) return null;
    const reports = await ctx.db.query("termReports").withIndex("by_student_term").collect();
    const published = reports.filter((report) => report.studentId === student._id && report.status === "published");
    const result = await Promise.all(published.map(async (report) => {
      const [term, schoolClass, scores] = await Promise.all([
        ctx.db.get(report.termId),
        ctx.db.get(report.classId),
        ctx.db.query("scores").withIndex("by_student_term", (q) => q.eq("studentId", student._id).eq("termId", report.termId)).collect(),
      ]);
      const subjects = await Promise.all(scores.map(async (score) => ({
        ...score,
        subject: (await ctx.db.get(score.subjectId))?.name ?? "Unknown",
      })));
      return { ...report, termName: term?.name, sessionId: report.sessionId, className: schoolClass?.name, scores: subjects };
    }));
    return { student: { admissionNumber: student.admissionNumber, firstName: student.firstName, lastName: student.lastName }, reports: result };
  },
});
