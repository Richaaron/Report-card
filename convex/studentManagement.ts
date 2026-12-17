import { v } from "convex/values";
import { mutation, type MutationCtx } from "./_generated/server";
import { createPinSalt, hashParentPin } from "./pin";

async function requireAdministrator(ctx: MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity?.email) throw new Error("Authentication is required.");
  const user = await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", identity.email!)).unique();
  if (!user?.isActive || user.role !== "admin") throw new Error("Only an active administrator can manage student records.");
}

export const createStudent = mutation({
  args: {
    admissionNumber: v.string(),
    firstName: v.string(),
    lastName: v.string(),
    middleName: v.optional(v.string()),
    gender: v.union(v.literal("female"), v.literal("male")),
    currentClassId: v.id("classes"),
    sssTrack: v.optional(v.union(v.literal("science"), v.literal("humanities"), v.literal("business"))),
    parentPin: v.string(),
  },
  handler: async (ctx, args) => {
    await requireAdministrator(ctx);
    const admissionNumber = args.admissionNumber.trim();
    if (!admissionNumber || !args.firstName.trim() || !args.lastName.trim()) throw new Error("Admission number and student name are required.");
    if (!/^\d{4,12}$/.test(args.parentPin)) throw new Error("Parent access PIN must contain 4–12 digits.");
    const existing = await ctx.db.query("students").withIndex("by_admission", (q) => q.eq("admissionNumber", admissionNumber)).unique();
    if (existing) throw new Error("That admission number is already in use.");
    const schoolClass = await ctx.db.get(args.currentClassId);
    if (!schoolClass) throw new Error("Class not found.");
    if (schoolClass.section === "sss" && !args.sssTrack) throw new Error("Senior secondary students need a specialization track.");
    if (schoolClass.section !== "sss" && args.sssTrack) throw new Error("Specialization tracks are only used in senior secondary.");
    const salt = createPinSalt();
    const parentAccessPinHash = await hashParentPin(args.parentPin, salt);
    const { parentPin, ...studentFields } = args;
    return await ctx.db.insert("students", {
      ...studentFields,
      admissionNumber,
      firstName: args.firstName.trim(),
      lastName: args.lastName.trim(),
      parentAccessPinSalt: salt,
      parentAccessPinHash,
      status: "active",
    });
  },
});

export const resetParentPin = mutation({
  args: { studentId: v.id("students"), parentPin: v.string() },
  handler: async (ctx, { studentId, parentPin }) => {
    await requireAdministrator(ctx);
    if (!/^\d{4,12}$/.test(parentPin)) throw new Error("Parent access PIN must contain 4–12 digits.");
    const student = await ctx.db.get(studentId);
    if (!student) throw new Error("Student not found.");
    const salt = createPinSalt();
    await ctx.db.patch(studentId, {
      parentAccessPinSalt: salt,
      parentAccessPinHash: await hashParentPin(parentPin, salt),
    });
    return { updated: true };
  },
});
