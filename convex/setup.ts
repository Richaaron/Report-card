import { v } from "convex/values";
import { mutation, type MutationCtx } from "./_generated/server";

const section = v.union(v.literal("pre_nursery"), v.literal("nursery"), v.literal("lower_basic"), v.literal("middle_basic"), v.literal("jss"), v.literal("sss"));
const role = v.union(v.literal("admin"), v.literal("subject_teacher"), v.literal("form_teacher"), v.literal("parent"));
const grade = v.array(v.object({ min: v.number(), grade: v.string(), remark: v.string() }));

async function requireAdministrator(ctx: MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity?.email) throw new Error("Authentication is required.");
  const user = await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", identity.email!)).unique();
  if (!user?.isActive || user.role !== "admin") throw new Error("Only an active administrator can change school setup.");
}

export const saveSchoolSettings = mutation({
  args: {
    schoolName: v.string(),
    motto: v.optional(v.string()),
    address: v.string(),
    logoStorageId: v.optional(v.id("_storage")),
    principalSignatureStorageId: v.optional(v.id("_storage")),
    ca1Max: v.number(),
    ca2Max: v.number(),
    examMax: v.number(),
    basicGradingScale: grade,
    sssGradingScale: grade,
  },
  handler: async (ctx, args) => {
    await requireAdministrator(ctx);
    if (!args.schoolName.trim() || !args.address.trim()) throw new Error("School name and address are required.");
    if ([args.ca1Max, args.ca2Max, args.examMax].some((value) => value < 0) || args.ca1Max + args.ca2Max + args.examMax !== 100) {
      throw new Error("CA 1, CA 2 and exam weightings must be non-negative and total 100.");
    }
    for (const scale of [args.basicGradingScale, args.sssGradingScale]) {
      if (!scale.length || !scale.some((band) => band.min === 0) || scale.some((band) => band.min < 0 || band.min > 100)) {
        throw new Error("Each grading scale must cover scores from 0 to 100.");
      }
    }
    const existing = await ctx.db.query("schoolSettings").first();
    if (existing) await ctx.db.patch(existing._id, args);
    else await ctx.db.insert("schoolSettings", args);
    return { saved: true };
  },
});

export const createSession = mutation({
  args: { name: v.string() },
  handler: async (ctx, { name }) => {
    await requireAdministrator(ctx);
    if (!/^\d{4}\/\d{4}$/.test(name)) throw new Error("Use a session name in the format 2025/2026.");
    if (await ctx.db.query("sessions").withIndex("by_name", (q) => q.eq("name", name)).unique()) throw new Error("That session already exists.");
    const currentSessions = await ctx.db.query("sessions").withIndex("by_current", (q) => q.eq("isCurrent", true)).collect();
    for (const session of currentSessions) await ctx.db.patch(session._id, { isCurrent: false });
    const currentTerms = await ctx.db.query("terms").withIndex("by_current", (q) => q.eq("isCurrent", true)).collect();
    for (const term of currentTerms) await ctx.db.patch(term._id, { isCurrent: false });
    const sessionId = await ctx.db.insert("sessions", { name, isCurrent: true });
    const termNames = ["1st Term", "2nd Term", "3rd Term"] as const;
    for (const termName of termNames) {
      await ctx.db.insert("terms", {
        sessionId,
        name: termName,
        isCurrent: termName === "1st Term",
        isPublished: false,
        daysOpened: 60,
      });
    }
    return { sessionId };
  },
});

export const createClass = mutation({
  args: {
    name: v.string(),
    arm: v.string(),
    section,
    levelOrder: v.number(),
    sssTrack: v.optional(v.union(v.literal("science"), v.literal("humanities"), v.literal("business"))),
    formTeacherId: v.optional(v.id("users")),
  },
  handler: async (ctx, args) => {
    await requireAdministrator(ctx);
    if (!args.name.trim() || !args.arm.trim() || !Number.isInteger(args.levelOrder) || args.levelOrder < 1 || args.levelOrder > 14) {
      throw new Error("Class name, arm, and level order from 1 to 14 are required.");
    }
    const levelRange = {
      pre_nursery: [1, 1],
      nursery: [2, 2],
      lower_basic: [3, 5],
      middle_basic: [6, 8],
      jss: [9, 11],
      sss: [12, 14],
    } as const;
    const [minimum, maximum] = levelRange[args.section];
    if (args.levelOrder < minimum || args.levelOrder > maximum) throw new Error("Class level order does not match its curriculum section.");
    if (args.section === "sss" && !args.sssTrack) throw new Error("Senior secondary classes need a specialization track.");
    const existing = await ctx.db.query("classes").withIndex("by_section_level", (q) => q.eq("section", args.section).eq("levelOrder", args.levelOrder)).collect();
    if (existing.some((schoolClass) => schoolClass.arm === args.arm)) throw new Error("That class and arm already exist.");
    return await ctx.db.insert("classes", args);
  },
});

export const createUser = mutation({
  args: { name: v.string(), email: v.string(), role, isActive: v.boolean() },
  handler: async (ctx, args) => {
    await requireAdministrator(ctx);
    const email = args.email.trim().toLowerCase();
    if (!args.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a name and a valid email address.");
    if (await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", email)).unique()) throw new Error("A staff account with that email already exists.");
    return await ctx.db.insert("users", { ...args, name: args.name.trim(), email });
  },
});

export const assignTeacher = mutation({
  args: {
    teacherId: v.id("users"),
    classId: v.id("classes"),
    subjectId: v.id("subjects"),
    sessionId: v.id("sessions"),
  },
  handler: async (ctx, args) => {
    await requireAdministrator(ctx);
    const [teacher, schoolClass, subject, session] = await Promise.all([
      ctx.db.get(args.teacherId), ctx.db.get(args.classId), ctx.db.get(args.subjectId), ctx.db.get(args.sessionId),
    ]);
    if (!teacher || teacher.role !== "subject_teacher" || !teacher.isActive) throw new Error("Choose an active subject teacher.");
    if (!schoolClass || !subject || !session) throw new Error("Class, subject, or session not found.");
    if (schoolClass.section !== subject.section) throw new Error("Subject must match the class section.");
    const assignments = await ctx.db.query("teacherAssignments").withIndex("by_class_session", (q) => q.eq("classId", args.classId).eq("sessionId", args.sessionId)).collect();
    if (assignments.some((assignment) => assignment.teacherId === args.teacherId && assignment.subjectId === args.subjectId)) {
      throw new Error("That teacher assignment already exists.");
    }
    return await ctx.db.insert("teacherAssignments", args);
  },
});

export const createStorageUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdministrator(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});
