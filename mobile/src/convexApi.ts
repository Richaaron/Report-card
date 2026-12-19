import { anyApi } from "convex/server";

export type StaffRole = "admin" | "subject_teacher" | "form_teacher" | "parent";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
  teacherRoles?: ("form_teacher" | "subject_teacher")[];
  isActive: boolean;
};

export type SchoolSettings = {
  schoolName: string;
  motto?: string;
  address: string;
  ca1Max: number;
  ca2Max: number;
  examMax: number;
} | null;

export type SetupUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  teacherRoles?: string[];
  isActive: boolean;
};

export type SetupClass = { _id: string; name: string; arm: string; section: string };
export type SetupSubject = { _id: string; name: string; code?: string; section: string };
export type SetupSession = { _id: string; name: string; isCurrent: boolean };
export type SetupStudent = { id: string; name: string; admissionNumber: string };

export type AdminSetupData = {
  users: SetupUser[];
  classes: SetupClass[];
  subjects: SetupSubject[];
  sessions: SetupSession[];
  students: SetupStudent[];
};

export type PortalScore = {
  _id: string;
  subject: string;
  total?: number;
  grade?: string;
  eccdeMilestone?: string;
};

export type PortalReport = {
  _id: string;
  termName?: string;
  className?: string;
  termAverage?: number;
  classPosition?: number;
  scores: PortalScore[];
};

export type PortalResult = {
  student: { firstName: string; lastName: string };
  reports: PortalReport[];
} | null;

/**
 * Typed facade over the Convex deployment. `anyApi` resolves `module:function`
 * names at call time, so the mobile app reaches only the functions the backend
 * exposes and avoids importing the root app's generated `convex/_generated/api`
 * across the app boundary.
 */
export const api = anyApi;
