import { v } from "convex/values";
import { mutation } from "./_generated/server";
import { validateEnrollment } from "./nerdcValidation";

export const registerStudentSubjects = mutation({
  args: {
    studentId: v.id("students"),
    sessionId: v.id("sessions"),
    subjectIds: v.array(v.id("subjects")),
  },
  handler: async (ctx, { studentId, sessionId, subjectIds }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity?.email) throw new Error("Authentication is required.");
    const user = await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", identity.email!)).unique();
    if (!user?.isActive || !["admin", "form_teacher"].includes(user.role)) throw new Error("You do not have permission to register subjects.");
    const student = await ctx.db.get(studentId);
    if (!student || student.status !== "active") throw new Error("Active student not found.");
    const schoolClass = await ctx.db.get(student.currentClassId);
    if (!schoolClass) throw new Error("Student class not found.");
    const subjects = await Promise.all(subjectIds.map((id) => ctx.db.get(id)));
    if (subjects.some((subject) => !subject)) throw new Error("One or more selected subjects do not exist.");
    const enrollment = validateEnrollment(
      schoolClass.section,
      subjects.flatMap((subject) => subject ? [subject.name] : []),
      student.sssTrack,
    );
    if (!enrollment.valid) throw new Error(enrollment.errors.join(" "));
    if (subjects.some((subject) => subject?.section !== schoolClass.section)) throw new Error("All subjects must match the student's class section.");
    const existing = await ctx.db.query("studentSubjects").withIndex("by_student_session", (q) => q.eq("studentId", studentId).eq("sessionId", sessionId)).collect();
    const scores = await ctx.db.query("scores").withIndex("by_student_term").collect();
    if (scores.some((score) => score.studentId === studentId && score.sessionId === sessionId)) {
      throw new Error("Subject registration is locked after score entry begins.");
    }
    for (const row of existing) await ctx.db.delete(row._id);
    for (const subjectId of subjectIds) await ctx.db.insert("studentSubjects", { studentId, subjectId, sessionId });
    return { registered: subjectIds.length };
  },
});
