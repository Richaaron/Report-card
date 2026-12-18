import type { MutationCtx, QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { hasStaffRole } from "./roles";

const PRIMARY_SECTIONS: readonly Doc<"classes">["section"][] = ["pre_nursery", "nursery", "lower_basic", "middle_basic"];

export function isPrimarySection(section: Doc<"classes">["section"]) {
  return PRIMARY_SECTIONS.includes(section);
}

/**
 * Administrators may score any class/subject. A subject teacher may only score the
 * classes and subjects they are assigned to: secondary teaching requires a matching
 * teacher assignment, while nursery/primary all-subject teaching requires the teacher
 * to be the class form teacher with a subject-teacher role.
 */
export async function canEnterSubjectScores(
  ctx: QueryCtx | MutationCtx,
  user: Doc<"users">,
  schoolClass: Doc<"classes">,
  subject: Doc<"subjects">,
  sessionId: Id<"sessions">,
) {
  if (hasStaffRole(user, "admin")) return true;
  if (!hasStaffRole(user, "subject_teacher")) return false;
  if (subject.section !== schoolClass.section) return false;
  if (isPrimarySection(schoolClass.section)) return schoolClass.formTeacherId === user._id;
  const assignments = await ctx.db
    .query("teacherAssignments")
    .withIndex("by_teacher_session", (q) => q.eq("teacherId", user._id).eq("sessionId", sessionId))
    .collect();
  return assignments.some((assignment) => assignment.classId === schoolClass._id && assignment.subjectId === subject._id);
}
