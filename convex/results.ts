import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { hasStaffRole, requireStaffRole } from "./authUsers";
import { calculateTotal, DEFAULT_BASIC_GRADES, DEFAULT_SSS_GRADES, getClassStatistics, getGrade, rankScores } from "./grading";
import { validateEnrollment } from "./nerdcValidation";
import { canEnterSubjectScores } from "./scoreAccess";

const traitValues = v.object({
  punctuality: v.number(), neatness: v.number(), honesty: v.number(), politeness: v.number(), selfControl: v.number(), attentiveness: v.number(),
});
const psychomotorValues = v.object({
  handwriting: v.number(), sports: v.number(), verbalFluency: v.number(), musicalSkills: v.number(), handlingTools: v.number(),
});

export const getScoreEntryRows = query({
  args: {
    classId: v.id("classes"),
    subjectId: v.id("subjects"),
    termId: v.id("terms"),
  },
  handler: async (ctx, { classId, subjectId, termId }) => {
    const user = await requireStaffRole(ctx, ["admin", "subject_teacher"]);
    const [schoolClass, subject, term, students] = await Promise.all([
      ctx.db.get(classId),
      ctx.db.get(subjectId),
      ctx.db.get(termId),
      ctx.db.query("students").withIndex("by_status_class", (q) => q.eq("status", "active").eq("currentClassId", classId)).collect(),
    ]);
    if (!schoolClass || !subject || !term || subject.section !== schoolClass.section) throw new Error("Class, subject, or term is invalid.");
    if (!(await canEnterSubjectScores(ctx, user, schoolClass, subject, term.sessionId))) throw new Error("You are not assigned to this class and subject.");
    const [registrations, scores] = await Promise.all([
      Promise.all(students.map((student) => ctx.db.query("studentSubjects").withIndex("by_student_session", (q) => q.eq("studentId", student._id).eq("sessionId", term.sessionId)).collect())),
      ctx.db.query("scores").withIndex("by_class_term_subject", (q) => q.eq("classId", classId).eq("termId", termId).eq("subjectId", subjectId)).collect(),
    ]);
    return {
      students: students.filter((_, index) => registrations[index].some((row) => row.subjectId === subjectId)).map((student) => {
        const score = scores.find((row) => row.studentId === student._id);
        return {
          id: student._id,
          name: `${student.firstName} ${student.lastName}`,
          admissionNumber: student.admissionNumber,
          ca1: score?.ca1 ?? 0,
          ca2: score?.ca2 ?? 0,
          exam: score?.exam ?? 0,
          milestone: score?.eccdeMilestone,
          status: score?.status ?? "draft",
        };
      }),
      className: schoolClass.name,
      classArm: schoolClass.arm,
      subjectName: subject.name,
      section: schoolClass.section,
      sessionId: term.sessionId,
    };
  },
});

export const saveScore = mutation({
  args: {
    studentId: v.id("students"),
    subjectId: v.id("subjects"),
    classId: v.id("classes"),
    termId: v.id("terms"),
    sessionId: v.id("sessions"),
    ca1: v.number(),
    ca2: v.number(),
    exam: v.number(),
  },
  handler: async (ctx, args) => {
    const user = await requireStaffRole(ctx, ["admin", "subject_teacher"]);
    const [student, subject, schoolClass, term, settings, registration] = await Promise.all([
      ctx.db.get(args.studentId),
      ctx.db.get(args.subjectId),
      ctx.db.get(args.classId),
      ctx.db.get(args.termId),
      ctx.db.query("schoolSettings").first(),
      ctx.db.query("studentSubjects").withIndex("by_student_session", (q) => q.eq("studentId", args.studentId).eq("sessionId", args.sessionId)).collect(),
    ]);
    if (!student || student.status !== "active" || student.currentClassId !== args.classId) throw new Error("Student is not active in the selected class.");
    if (!subject || !schoolClass || !term || term.sessionId !== args.sessionId) throw new Error("The selected class, subject, term, or session is invalid.");
    if (!(await canEnterSubjectScores(ctx, user, schoolClass, subject, args.sessionId))) throw new Error("You are not assigned to this class and subject.");
    if (!registration.some((row) => row.subjectId === args.subjectId)) throw new Error("The student is not registered for this subject in the session.");
    if (term.isPublished) throw new Error("Published term results are locked.");
    const weights = settings ?? { ca1Max: 20, ca2Max: 20, examMax: 60, basicGradingScale: DEFAULT_BASIC_GRADES, sssGradingScale: DEFAULT_SSS_GRADES };
    const total = calculateTotal(args.ca1, args.ca2, args.exam, weights);
    const scale = schoolClass.section === "sss" ? weights.sssGradingScale : weights.basicGradingScale;
    const grade = getGrade(total, scale);
    const scoresForStudent = await ctx.db.query("scores").withIndex("by_student_term", (q) => q.eq("studentId", args.studentId).eq("termId", args.termId)).collect();
    const existing = scoresForStudent.find((score) => score.subjectId === args.subjectId);
    const values = {
      ...args,
      total,
      grade: grade.grade,
      remark: grade.remark,
      status: "draft" as const,
    };
    if (existing && existing.status !== "draft") throw new Error("Only draft scores can be changed.");
    const scoreId = existing ? existing._id : await ctx.db.insert("scores", values);
    if (existing) await ctx.db.patch(existing._id, values);

    const classScores = await ctx.db.query("scores").withIndex("by_class_term_subject", (q) => q.eq("classId", args.classId).eq("termId", args.termId).eq("subjectId", args.subjectId)).collect();
    const ranked = rankScores(classScores);
    const stats = getClassStatistics(classScores.flatMap((score) => score.total === undefined ? [] : [score.total]));
    for (const row of ranked) {
      await ctx.db.patch(row._id, {
        subjectPosition: row.position,
        classHighest: stats.highest,
        classLowest: stats.lowest,
        classAverage: stats.average,
      });
    }
    return { scoreId, total, grade: grade.grade, remark: grade.remark, ...stats };
  },
});

export const saveMilestone = mutation({
  args: {
    studentId: v.id("students"),
    subjectId: v.id("subjects"),
    classId: v.id("classes"),
    termId: v.id("terms"),
    sessionId: v.id("sessions"),
    eccdeMilestone: v.union(v.literal("Emerging"), v.literal("Developing"), v.literal("Achieved")),
  },
  handler: async (ctx, args) => {
    const user = await requireStaffRole(ctx, ["admin", "subject_teacher"]);
    const [student, subject, schoolClass, term, registration] = await Promise.all([
      ctx.db.get(args.studentId),
      ctx.db.get(args.subjectId),
      ctx.db.get(args.classId),
      ctx.db.get(args.termId),
      ctx.db.query("studentSubjects").withIndex("by_student_session", (q) => q.eq("studentId", args.studentId).eq("sessionId", args.sessionId)).collect(),
    ]);
    if (!student || student.status !== "active" || student.currentClassId !== args.classId || !schoolClass) throw new Error("Student is not active in this class.");
    if (!subject || !term || term.sessionId !== args.sessionId || term.isPublished) throw new Error("Subject or term is invalid or locked.");
    if (!(await canEnterSubjectScores(ctx, user, schoolClass, subject, args.sessionId))) throw new Error("You are not assigned to this class and subject.");
    if (schoolClass.section !== "pre_nursery" && schoolClass.section !== "nursery") throw new Error("Milestone ratings are only for Pre-Nursery and Nursery.");
    if (!registration.some((row) => row.subjectId === args.subjectId)) throw new Error("Student is not registered for this learning area.");
    const existingRows = await ctx.db.query("scores").withIndex("by_student_term", (q) => q.eq("studentId", args.studentId).eq("termId", args.termId)).collect();
    const existing = existingRows.find((row) => row.subjectId === args.subjectId);
    if (existing && existing.status !== "draft") throw new Error("Only draft assessments can be changed.");
    const fields = { ...args, status: "draft" as const };
    const scoreId = existing ? existing._id : await ctx.db.insert("scores", fields);
    if (existing) await ctx.db.patch(existing._id, fields);
    return { scoreId, milestone: args.eccdeMilestone };
  },
});

export const submitSubjectResults = mutation({
  args: { classId: v.id("classes"), subjectId: v.id("subjects"), termId: v.id("terms") },
  handler: async (ctx, { classId, subjectId, termId }) => {
    const user = await requireStaffRole(ctx, ["admin", "subject_teacher"]);
    const term = await ctx.db.get(termId);
    const schoolClass = await ctx.db.get(classId);
    const subject = await ctx.db.get(subjectId);
    if (!term || !schoolClass || !subject || term.isPublished) throw new Error("Term or class is unavailable or already published.");
    if (!(await canEnterSubjectScores(ctx, user, schoolClass, subject, term.sessionId))) throw new Error("You are not assigned to this class and subject.");
    const rows = await ctx.db.query("scores").withIndex("by_class_term_subject", (q) => q.eq("classId", classId).eq("termId", termId).eq("subjectId", subjectId)).collect();
    const students = await ctx.db.query("students").withIndex("by_status_class", (q) => q.eq("status", "active").eq("currentClassId", classId)).collect();
    const registrations = await Promise.all(students.map((student) =>
      ctx.db.query("studentSubjects").withIndex("by_student_session", (q) => q.eq("studentId", student._id).eq("sessionId", term.sessionId)).collect(),
    ));
    const expectedStudentIds = students.filter((_, index) => registrations[index].some((row) => row.subjectId === subjectId)).map((student) => student._id);
    const isEarlyYears = schoolClass.section === "pre_nursery" || schoolClass.section === "nursery";
    if (
      expectedStudentIds.length === 0 ||
      rows.length !== expectedStudentIds.length ||
      expectedStudentIds.some((studentId) => !rows.some((row) => row.studentId === studentId)) ||
      rows.some((row) => isEarlyYears ? row.eccdeMilestone === undefined : row.total === undefined)
    ) {
      throw new Error("Enter a complete assessment for every student registered in this subject before submitting.");
    }
    for (const row of rows) if (row.status === "draft") await ctx.db.patch(row._id, { status: "submitted" });
    return { submitted: rows.length };
  },
});

export const approveClassResults = mutation({
  args: { classId: v.id("classes"), termId: v.id("terms") },
  handler: async (ctx, { classId, termId }) => {
    await requireStaffRole(ctx, ["admin"]);
    const rows = await ctx.db.query("scores").withIndex("by_term_status", (q) => q.eq("termId", termId).eq("status", "submitted")).collect();
    const selected = rows.filter((row) => row.classId === classId);
    if (!selected.length) throw new Error("There are no submitted scores to approve.");
    for (const row of selected) await ctx.db.patch(row._id, { status: "approved" });
    return { approved: selected.length };
  },
});

export const approveTermReports = mutation({
  args: { classId: v.id("classes"), termId: v.id("terms"), principalComment: v.optional(v.string()) },
  handler: async (ctx, { classId, termId, principalComment }) => {
    await requireStaffRole(ctx, ["admin"]);
    const term = await ctx.db.get(termId);
    if (!term || term.isPublished) throw new Error("Term is unavailable or already published.");
    const reports = await ctx.db.query("termReports").withIndex("by_class_term", (q) => q.eq("classId", classId).eq("termId", termId)).collect();
    if (!reports.length || reports.some((report) => report.status !== "submitted")) throw new Error("Complete and submit every class report before approval.");
    for (const report of reports) {
      await ctx.db.patch(report._id, { status: "approved", principalComment });
    }
    return { approved: reports.length };
  },
});

export const publishTerm = mutation({
  args: { termId: v.id("terms") },
  handler: async (ctx, { termId }) => {
    await requireStaffRole(ctx, ["admin"]);
    const term = await ctx.db.get(termId);
    if (!term) throw new Error("Term not found.");
    const scores = await ctx.db.query("scores").withIndex("by_term_status", (q) => q.eq("termId", termId).eq("status", "submitted")).collect();
    if (scores.length) throw new Error("Approve all submitted scores before publishing.");
    const pending = await ctx.db.query("scores").withIndex("by_student_term").collect();
    if (pending.some((row) => row.termId === termId && row.status !== "approved")) throw new Error("Resolve all draft scores before publishing.");
    const reports = await ctx.db.query("termReports").withIndex("by_session_term", (q) => q.eq("sessionId", term.sessionId).eq("termId", termId)).collect();
    const activeStudents = await ctx.db.query("students").withIndex("by_status_class").collect();
    const currentStudents = activeStudents.filter((student) => student.status === "active");
    if (!reports.length || reports.some((report) => report.status !== "approved")) throw new Error("Approve all term reports before publishing.");
    if (currentStudents.some((student) => !reports.some((report) => report.studentId === student._id))) {
      throw new Error("Every active student must have an approved term report before publishing.");
    }
    for (const report of reports) await ctx.db.patch(report._id, { status: "published" });
    await ctx.db.patch(termId, { isPublished: true });
    return { published: true };
  },
});

export const saveTermReport = mutation({
  args: {
    studentId: v.id("students"),
    classId: v.id("classes"),
    termId: v.id("terms"),
    sessionId: v.id("sessions"),
    daysPresent: v.number(),
    daysAbsent: v.number(),
    affective: traitValues,
    psychomotor: psychomotorValues,
    formTeacherComment: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireStaffRole(ctx, ["admin"]);
    const [student, schoolClass, term] = await Promise.all([ctx.db.get(args.studentId), ctx.db.get(args.classId), ctx.db.get(args.termId)]);
    if (!student || student.currentClassId !== args.classId || !schoolClass || !term || term.sessionId !== args.sessionId) {
      throw new Error("Student, class, term, and session do not match.");
    }
    if (term.isPublished) throw new Error("Published term reports are locked.");
    if (args.daysPresent < 0 || args.daysAbsent < 0 || args.daysPresent + args.daysAbsent > term.daysOpened) {
      throw new Error("Attendance must be non-negative and cannot exceed days opened.");
    }
    const allRatings = [...Object.values(args.affective), ...Object.values(args.psychomotor)];
    if (allRatings.some((value) => !Number.isInteger(value) || value < 1 || value > 5)) throw new Error("Trait ratings must be whole numbers from 1 to 5.");
    const scores = await ctx.db.query("scores").withIndex("by_student_term", (q) => q.eq("studentId", args.studentId).eq("termId", args.termId)).collect();
    if (scores.some((row) => row.status !== "approved")) throw new Error("Scores must be approved before completing the report.");
    const registrations = await ctx.db.query("studentSubjects").withIndex("by_student_session", (q) => q.eq("studentId", args.studentId).eq("sessionId", args.sessionId)).collect();
    if (scores.length !== registrations.length || registrations.some((registration) => !scores.some((score) => score.subjectId === registration.subjectId))) {
      throw new Error("Enter and approve scores for every subject registered by the student.");
    }
    const totalScoreObtained = scores.reduce((sum, score) => sum + (score.total ?? 0), 0);
    const termAverage = scores.length ? Math.round((totalScoreObtained / scores.length) * 100) / 100 : 0;
    const reports = await ctx.db.query("termReports").withIndex("by_class_term", (q) => q.eq("classId", args.classId).eq("termId", args.termId)).collect();
    const totalStudentsInClass = await ctx.db.query("students").withIndex("by_status_class", (q) => q.eq("status", "active").eq("currentClassId", args.classId)).collect().then((rows) => rows.length);
    const reportFields = {
      ...args,
      totalScoreObtained,
      termAverage,
      totalStudentsInClass,
      status: "submitted" as const,
    };
    const existing = reports.find((report) => report.studentId === args.studentId);
    const reportId = existing ? existing._id : await ctx.db.insert("termReports", reportFields);
    if (existing) await ctx.db.patch(existing._id, reportFields);
    const updatedReports = await ctx.db.query("termReports").withIndex("by_class_term", (q) => q.eq("classId", args.classId).eq("termId", args.termId)).collect();
    const ranked = [...updatedReports].sort((a, b) => b.termAverage - a.termAverage);
    let position = 0;
    for (let index = 0; index < ranked.length; index += 1) {
      if (ranked[index - 1]?.termAverage !== ranked[index].termAverage) position = index + 1;
      await ctx.db.patch(ranked[index]._id, { classPosition: position });
    }
    return { reportId, termAverage };
  },
});

export const classBroadsheet = query({
  args: { classId: v.id("classes"), termId: v.id("terms") },
  handler: async (ctx, { classId, termId }) => {
    const user = await requireStaffRole(ctx, ["admin", "form_teacher", "subject_teacher"]);
    const [schoolClass, term, students, subjects, scores, reports] = await Promise.all([
      ctx.db.get(classId),
      ctx.db.get(termId),
      ctx.db.query("students").withIndex("by_status_class", (q) => q.eq("status", "active").eq("currentClassId", classId)).collect(),
      ctx.db.query("subjects").collect(),
      ctx.db.query("scores").withIndex("by_term_status", (q) => q.eq("termId", termId)).collect(),
      ctx.db.query("termReports").withIndex("by_class_term", (q) => q.eq("classId", classId).eq("termId", termId)).collect(),
    ]);
    if (!schoolClass || !term) throw new Error("Class or term not found.");
    if (!hasStaffRole(user, "admin")) {
      const isFormTeacher = hasStaffRole(user, "form_teacher") && schoolClass.formTeacherId === user._id;
      const assignments = hasStaffRole(user, "subject_teacher")
        ? await ctx.db.query("teacherAssignments").withIndex("by_teacher_session", (q) => q.eq("teacherId", user._id).eq("sessionId", term.sessionId)).collect()
        : [];
      const isAssignedSubjectTeacher = assignments.some((assignment) => assignment.classId === classId);
      if (!isFormTeacher && !isAssignedSubjectTeacher) throw new Error("You are not assigned to this class.");
    }
    const classScores = scores.filter((score) => score.classId === classId);
    const subjectById = new Map(subjects.map((subject) => [subject._id, subject]));
    return {
      students: students.map((student) => ({
        _id: student._id,
        admissionNumber: student.admissionNumber,
        firstName: student.firstName,
        lastName: student.lastName,
        middleName: student.middleName,
        gender: student.gender,
        currentClassId: student.currentClassId,
        scores: classScores.filter((score) => score.studentId === student._id).map((score) => ({ ...score, subject: subjectById.get(score.subjectId)?.name ?? "Unknown" })),
        report: reports.find((report) => report.studentId === student._id),
      })),
      subjects: subjects.filter((subject) => subject.section === schoolClass.section),
    };
  },
});

export const getAdminReportOptions = query({
  args: {},
  handler: async (ctx) => {
    await requireStaffRole(ctx, ["admin"]);
    const [students, terms, sessions, settings] = await Promise.all([
      ctx.db.query("students").collect(),
      ctx.db.query("terms").collect(),
      ctx.db.query("sessions").collect(),
      ctx.db.query("schoolSettings").first(),
    ]);
    return {
      students: students.map(({ _id, firstName, lastName, admissionNumber }) => ({ id: _id, firstName, lastName, admissionNumber })),
      terms: terms.filter((term) => term.isPublished),
      sessions,
      settings: settings ? {
        schoolName: settings.schoolName,
        address: settings.address,
        motto: settings.motto,
        logoUrl: settings.logoStorageId ? await ctx.storage.getUrl(settings.logoStorageId) : null,
        principalSignatureUrl: settings.principalSignatureStorageId ? await ctx.storage.getUrl(settings.principalSignatureStorageId) : null,
      } : null,
    };
  },
});

export const getAdminReportCard = query({
  args: { studentId: v.id("students"), termId: v.id("terms") },
  handler: async (ctx, { studentId, termId }) => {
    await requireStaffRole(ctx, ["admin"]);
    const [student, term, report] = await Promise.all([
      ctx.db.get(studentId),
      ctx.db.get(termId),
      ctx.db.query("termReports").withIndex("by_student_term", (q) => q.eq("studentId", studentId).eq("termId", termId)).unique(),
    ]);
    if (!student || !term || !term.isPublished || !report || report.status !== "published") return null;
    const [schoolClass, session, settings, scores] = await Promise.all([
      ctx.db.get(report.classId),
      ctx.db.get(term.sessionId),
      ctx.db.query("schoolSettings").first(),
      ctx.db.query("scores").withIndex("by_student_term", (q) => q.eq("studentId", studentId).eq("termId", termId)).collect(),
    ]);
    const subjectScores = await Promise.all(scores.filter((score) => score.status === "approved").map(async (score) => ({
      ...score,
      subject: (await ctx.db.get(score.subjectId))?.name ?? "Unknown",
    })));
    return {
      student: {
        firstName: student.firstName,
        lastName: student.lastName,
        admissionNumber: student.admissionNumber,
        gender: student.gender,
      },
      schoolClass: schoolClass ? { name: schoolClass.name, arm: schoolClass.arm } : null,
      term: { name: term.name, session: session?.name ?? "" },
      report,
      scores: subjectScores,
      settings: settings ? {
        schoolName: settings.schoolName,
        address: settings.address,
        motto: settings.motto,
        logoUrl: settings.logoStorageId ? await ctx.storage.getUrl(settings.logoStorageId) : null,
        principalSignatureUrl: settings.principalSignatureStorageId ? await ctx.storage.getUrl(settings.principalSignatureStorageId) : null,
      } : null,
    };
  },
});

export const promoteClass = mutation({
  args: { classId: v.id("classes"), termId: v.id("terms"), passAverage: v.number() },
  handler: async (ctx, { classId, termId, passAverage }) => {
    await requireStaffRole(ctx, ["admin"]);
    if (passAverage < 0 || passAverage > 100) throw new Error("Promotion threshold must be between 0 and 100.");
    const term = await ctx.db.get(termId);
    const schoolClass = await ctx.db.get(classId);
    if (!term || term.name !== "3rd Term" || !term.isPublished || !schoolClass) throw new Error("Promotion is only available after the published 3rd Term.");
    const sessionTerms = await ctx.db.query("terms").withIndex("by_session", (q) => q.eq("sessionId", term.sessionId)).collect();
    if (sessionTerms.length !== 3 || sessionTerms.some((row) => !row.isPublished)) throw new Error("Publish all three terms before promotion.");
    const students = await ctx.db.query("students").withIndex("by_status_class", (q) => q.eq("status", "active").eq("currentClassId", classId)).collect();
    const reportsByStudent = await Promise.all(students.map(async (student) => ({
      student,
      reports: await Promise.all(sessionTerms.map((sessionTerm) => ctx.db.query("termReports").withIndex("by_student_term", (q) => q.eq("studentId", student._id).eq("termId", sessionTerm._id)).unique())),
    })));
    if (reportsByStudent.some(({ reports }) => reports.some((report) => !report || report.status !== "published"))) {
      throw new Error("Every student needs a published report for all three terms.");
    }
    const averages = reportsByStudent.map(({ reports }) => reports.reduce((sum, report) => sum + (report?.termAverage ?? 0), 0) / 3);
    const ordered = [...averages].sort((a, b) => b - a);
    let moved = 0;
    for (let index = 0; index < reportsByStudent.length; index += 1) {
      const { student, reports } = reportsByStudent[index];
      const annualCumulativeAverage = Math.round(averages[index] * 100) / 100;
      const annualPosition = ordered.findIndex((average) => average === averages[index]) + 1;
      const promotionStatus = annualCumulativeAverage >= passAverage
        ? (schoolClass.section === "sss" && schoolClass.levelOrder === 14 ? "graduated" as const : "promoted" as const)
        : "retained" as const;
      const reportAverages = reports.map((report) => report!.termAverage);
      const finalReport = reports[2]!;
      await ctx.db.patch(finalReport._id, {
        firstTermAverage: reportAverages[0],
        secondTermAverage: reportAverages[1],
        thirdTermAverage: reportAverages[2],
        annualCumulativeAverage,
        annualPosition,
        promotionStatus,
      });
      if (promotionStatus === "promoted") {
        const allClasses = await ctx.db.query("classes").collect();
        const nextClass = allClasses.filter((candidate) => candidate.levelOrder === schoolClass.levelOrder + 1);
        const destination = nextClass.find((candidate) => candidate.arm === schoolClass.arm && candidate.sssTrack === schoolClass.sssTrack);
        if (!destination) throw new Error(`Create the next-level class for ${schoolClass.name} ${schoolClass.arm} before promotion.`);
        await ctx.db.patch(student._id, { currentClassId: destination._id });
        moved += 1;
      } else if (promotionStatus === "graduated") {
        await ctx.db.patch(student._id, { status: "graduated" });
      }
    }
    return { processed: students.length, moved };
  },
});

export const validateStudentSubjects = query({
  args: { studentId: v.id("students"), sessionId: v.id("sessions") },
  handler: async (ctx, { studentId, sessionId }) => {
    const user = await requireStaffRole(ctx, ["admin", "form_teacher"]);
    const [student, registrations] = await Promise.all([
      ctx.db.get(studentId),
      ctx.db.query("studentSubjects").withIndex("by_student_session", (q) => q.eq("studentId", studentId).eq("sessionId", sessionId)).collect(),
    ]);
    if (!student) throw new Error("Student not found.");
    const schoolClass = await ctx.db.get(student.currentClassId);
    if (!schoolClass) throw new Error("Student class not found.");
    if (!hasStaffRole(user, "admin") && schoolClass.formTeacherId !== user._id) throw new Error("You are not the form teacher for this class.");
    const subjects = await Promise.all(registrations.map((row) => ctx.db.get(row.subjectId)));
    return validateEnrollment(schoolClass.section, subjects.flatMap((subject) => subject ? [subject.name] : []), student.sssTrack);
  },
});
