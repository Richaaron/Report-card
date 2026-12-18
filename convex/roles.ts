export type StaffRole = "admin" | "subject_teacher" | "form_teacher" | "parent";
export type TeacherRole = "subject_teacher" | "form_teacher";

export function hasStaffRole(user: { role: StaffRole; teacherRoles?: TeacherRole[] }, role: StaffRole) {
  if (user.role === role) return true;
  if (role === "admin" || role === "parent") return false;
  return user.teacherRoles?.includes(role) === true;
}
