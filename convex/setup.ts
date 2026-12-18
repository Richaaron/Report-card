import { v } from "convex/values";
import { components } from "./_generated/api";
import { mutation, query } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { hasStaffRole, requireStaffRole } from "./authUsers";
import { isPrimarySection } from "./scoreAccess";
import { DEFAULT_ADMIN_EMAIL, DEFAULT_ADMIN_NAME, DEFAULT_ADMIN_PASSWORD } from "./defaultAdmin";

const section = v.union(v.literal("pre_nursery"), v.literal("nursery"), v.literal("lower_basic"), v.literal("middle_basic"), v.literal("jss"), v.literal("sss"));
const teacherRole = v.union(v.literal("form_teacher"), v.literal("subject_teacher"));
const grade = v.array(v.object({ min: v.number(), grade: v.string(), remark: v.string() }));

export const ensureDefaultAdmin = mutation({
  args: {},
  handler: async (ctx) => {
    const admins = await ctx.db.query("users").withIndex("by_role", (q) => q.eq("role", "admin")).collect();
    if (admins.length) return { email: admins[0].email, created: false };
    const existing = await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", DEFAULT_ADMIN_EMAIL)).unique();
    if (existing) throw new Error("The default administrator email is already in use.");
    const userId = await ctx.db.insert("users", {
      name: DEFAULT_ADMIN_NAME,
      email: DEFAULT_ADMIN_EMAIL,
      role: "admin",
      isActive: true,
    });
    const usernameResult = await ctx.runMutation(components.authUsername.public.setUsername, { userId, username: DEFAULT_ADMIN_EMAIL });
    if (!usernameResult.success) throw new Error("Could not provision the default administrator email.");
    const passwordResult = await ctx.runMutation(components.authPassword.public._internal_dangerous_setPassword, {
      userId,
      password: DEFAULT_ADMIN_PASSWORD,
      minimumLength: 10,
    });
    if (!passwordResult.success) throw new Error("Could not set the default administrator password.");
    return { email: DEFAULT_ADMIN_EMAIL, created: true };
  },
});

export const getSchoolSettings = query({
  args: {},
  handler: async (ctx) => {
    await requireStaffRole(ctx, ["admin"]);
    const settings = await ctx.db.query("schoolSettings").first();
    if (!settings) return null;
    const [logoUrl, signatureUrl] = await Promise.all([
      settings.logoStorageId ? ctx.storage.getUrl(settings.logoStorageId) : null,
      settings.principalSignatureStorageId ? ctx.storage.getUrl(settings.principalSignatureStorageId) : null,
    ]);
    return { ...settings, logoUrl, signatureUrl };
  },
});

export const getAdminSetupData = query({
  args: {},
  handler: async (ctx) => {
    await requireStaffRole(ctx, ["admin"]);
    const [users, classes, subjects, sessions, students] = await Promise.all([
      ctx.db.query("users").collect(),
      ctx.db.query("classes").collect(),
      ctx.db.query("subjects").collect(),
      ctx.db.query("sessions").collect(),
      ctx.db.query("students").collect(),
    ]);
    return {
      users: users.filter((user) => user.role !== "parent").map(({ _id, name, email, role, teacherRoles, isActive }) => ({
        id: _id, name, email, role, teacherRoles, isActive,
      })),
      classes,
      subjects,
      sessions,
      students: students.map(({ _id, firstName, lastName, admissionNumber }) => ({ id: _id, name: `${firstName} ${lastName}`, admissionNumber })),
    };
  },
});

export const getScoreEntryOptions = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireStaffRole(ctx, ["admin", "subject_teacher"]);
    const [classes, subjects, sessions, terms, settings] = await Promise.all([
      ctx.db.query("classes").collect(),
      ctx.db.query("subjects").collect(),
      ctx.db.query("sessions").collect(),
      ctx.db.query("terms").collect(),
      ctx.db.query("schoolSettings").first(),
    ]);
    if (hasStaffRole(user, "admin")) return { classes, subjects, sessions, terms, settings, classSubjects: null };
    const assignments = await ctx.db.query("teacherAssignments").withIndex("by_teacher_session", (q) => q.eq("teacherId", user._id)).collect();
    const classSubjects: Record<string, Id<"subjects">[]> = {};
    const allowedClasses = classes.filter((schoolClass) => {
      const allowed = isPrimarySection(schoolClass.section)
        ? (schoolClass.formTeacherId === user._id ? subjects.filter((subject) => subject.section === schoolClass.section) : [])
        : subjects.filter((subject) => assignments.some((assignment) => assignment.classId === schoolClass._id && assignment.subjectId === subject._id));
      if (!allowed.length) return false;
      classSubjects[schoolClass._id] = allowed.map((subject) => subject._id);
      return true;
    });
    const allowedSubjectIds = new Set(Object.values(classSubjects).flat());
    return { classes: allowedClasses, subjects: subjects.filter((subject) => allowedSubjectIds.has(subject._id)), sessions, terms, settings, classSubjects };
  },
});

export const getBroadsheetOptions = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireStaffRole(ctx, ["admin", "form_teacher", "subject_teacher"]);
    const [allClasses, terms, sessions] = await Promise.all([
      ctx.db.query("classes").collect(),
      ctx.db.query("terms").collect(),
      ctx.db.query("sessions").collect(),
    ]);
    if (hasStaffRole(user, "admin")) return { classes: allClasses, terms, sessions };
    const classIds = new Set<string>();
    if (hasStaffRole(user, "form_teacher")) {
      for (const schoolClass of allClasses) if (schoolClass.formTeacherId === user._id) classIds.add(schoolClass._id);
    }
    if (hasStaffRole(user, "subject_teacher")) {
      const assignments = await ctx.db.query("teacherAssignments").withIndex("by_teacher_session", (q) => q.eq("teacherId", user._id)).collect();
      for (const assignment of assignments) classIds.add(assignment.classId);
    }
    return { classes: allClasses.filter((schoolClass) => classIds.has(schoolClass._id)), terms, sessions };
  },
});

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
    await requireStaffRole(ctx, ["admin"]);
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
    await requireStaffRole(ctx, ["admin"]);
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
    await requireStaffRole(ctx, ["admin"]);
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
    if (args.formTeacherId) {
      const formTeacher = await ctx.db.get(args.formTeacherId);
      if (!formTeacher || !formTeacher.isActive || !hasStaffRole(formTeacher, "form_teacher")) {
        throw new Error("Choose an active form teacher.");
      }
    }
    const existing = await ctx.db.query("classes").withIndex("by_section_level", (q) => q.eq("section", args.section).eq("levelOrder", args.levelOrder)).collect();
    if (existing.some((schoolClass) => schoolClass.arm === args.arm)) throw new Error("That class and arm already exist.");
    return await ctx.db.insert("classes", args);
  },
});

export const createUser = mutation({
  args: { name: v.string(), email: v.string(), teacherRoles: v.array(teacherRole) },
  handler: async (ctx, args) => {
    await requireStaffRole(ctx, ["admin"]);
    const email = args.email.trim().toLowerCase();
    const teacherRoles = [...new Set(args.teacherRoles)];
    if (!args.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a name and a valid email address.");
    if (!teacherRoles.length) throw new Error("Select at least one teacher role.");
    if (await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", email)).unique()) throw new Error("A staff account with that email already exists.");
    const namePart = email.split("@")[0].replace(/[^a-z0-9._-]/gi, "").slice(0, 20) || "teacher";
    const suffix = Array.from(crypto.getRandomValues(new Uint8Array(5)), (byte) => byte.toString(16).padStart(2, "0")).join("");
    const username = `${namePart}-${suffix}`;
    const password = `T-${crypto.randomUUID()}-aA7!`;
    const newTeacherId = await ctx.db.insert("users", {
      name: args.name.trim(),
      email,
      role: teacherRoles.includes("subject_teacher") ? "subject_teacher" : "form_teacher",
      teacherRoles,
      isActive: true,
    });
    const usernameResult = await ctx.runMutation(components.authUsername.public.setUsername, {
      userId: newTeacherId,
      username,
    });
    if (!usernameResult.success) throw new Error("Could not provision a unique staff username.");
    const passwordResult = await ctx.runMutation(components.authPassword.public._internal_dangerous_setPassword, {
      userId: newTeacherId,
      password,
      minimumLength: 10,
    });
    if (!passwordResult.success) throw new Error("Could not create the initial staff password.");
    return { userId: newTeacherId, username, password };
  },
});

export const assignTeacher = mutation({
  args: {
    teacherId: v.id("users"),
    classId: v.id("classes"),
    subjectId: v.optional(v.id("subjects")),
    sessionId: v.id("sessions"),
  },
  handler: async (ctx, args) => {
    await requireStaffRole(ctx, ["admin"]);
    const [teacher, schoolClass, session] = await Promise.all([
      ctx.db.get(args.teacherId), ctx.db.get(args.classId), ctx.db.get(args.sessionId),
    ]);
    if (!teacher || !hasStaffRole(teacher, "subject_teacher") || !teacher.isActive) throw new Error("Choose an active subject teacher.");
    if (!schoolClass || !session) throw new Error("Class or session not found.");
    const isPrimaryClass = schoolClass.section === "pre_nursery"
      || schoolClass.section === "nursery"
      || schoolClass.section === "lower_basic"
      || schoolClass.section === "middle_basic";
    if (isPrimaryClass) {
      if (schoolClass.formTeacherId !== args.teacherId || !hasStaffRole(teacher, "form_teacher")) {
        throw new Error("Nursery and primary all-subject teaching is available to the assigned form teacher with a subject-teacher role.");
      }
      return { assignedAllSubjects: true };
    }
    if (!args.subjectId) throw new Error("Secondary teaching assignments must select a subject.");
    const subject = await ctx.db.get(args.subjectId);
    if (!subject) throw new Error("Subject not found.");
    if (schoolClass.section !== subject.section) throw new Error("Subject must match the class section.");
    const assignments = await ctx.db.query("teacherAssignments").withIndex("by_class_session", (q) => q.eq("classId", args.classId).eq("sessionId", args.sessionId)).collect();
    if (assignments.some((assignment) => assignment.teacherId === args.teacherId && assignment.subjectId === args.subjectId)) {
      throw new Error("That teacher assignment already exists.");
    }
    return await ctx.db.insert("teacherAssignments", { ...args, subjectId: args.subjectId });
  },
});

export const createStorageUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireStaffRole(ctx, ["admin"]);
    return await ctx.storage.generateUploadUrl();
  },
});
