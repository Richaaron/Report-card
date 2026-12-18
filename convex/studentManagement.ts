import { v } from "convex/values";
import { mutation } from "./_generated/server";
import { requireStaffRole } from "./authUsers";
import { generatePortalId, hashPortalId } from "./portalId";

export const createStudent = mutation({
  args: {
    admissionNumber: v.string(),
    firstName: v.string(),
    lastName: v.string(),
    middleName: v.optional(v.string()),
    gender: v.union(v.literal("female"), v.literal("male")),
    currentClassId: v.id("classes"),
    sssTrack: v.optional(v.union(v.literal("science"), v.literal("humanities"), v.literal("business"))),
  },
  handler: async (ctx, args) => {
    await requireStaffRole(ctx, ["admin"]);
    const admissionNumber = args.admissionNumber.trim();
    if (!admissionNumber || !args.firstName.trim() || !args.lastName.trim()) throw new Error("Admission number and student name are required.");
    const existing = await ctx.db.query("students").withIndex("by_admission", (q) => q.eq("admissionNumber", admissionNumber)).unique();
    if (existing) throw new Error("That admission number is already in use.");
    const schoolClass = await ctx.db.get(args.currentClassId);
    if (!schoolClass) throw new Error("Class not found.");
    if (schoolClass.section === "sss" && !args.sssTrack) throw new Error("Senior secondary students need a specialization track.");
    if (schoolClass.section !== "sss" && args.sssTrack) throw new Error("Specialization tracks are only used in senior secondary.");
    const portalId = generatePortalId();
    const studentId = await ctx.db.insert("students", {
      ...args,
      admissionNumber,
      firstName: args.firstName.trim(),
      lastName: args.lastName.trim(),
      portalIdHash: await hashPortalId(portalId),
      status: "active",
    });
    return { studentId, portalId };
  },
});

export const resetStudentPortalId = mutation({
  args: { studentId: v.id("students") },
  handler: async (ctx, { studentId }) => {
    await requireStaffRole(ctx, ["admin"]);
    const student = await ctx.db.get(studentId);
    if (!student) throw new Error("Student not found.");
    const portalId = generatePortalId();
    await ctx.db.patch(studentId, { portalIdHash: await hashPortalId(portalId) });
    return { portalId };
  },
});
