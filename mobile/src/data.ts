export type Student = {
  id: string;
  admissionNumber: string;
  firstName: string;
  lastName: string;
  className: string;
  gender: "Female" | "Male";
  average: number;
  status: "Active" | "Pending";
};

export const students: Student[] = [
  { id: "1", admissionNumber: "NGA/24/001", firstName: "Adaeze", lastName: "Okafor", className: "Primary 5 A", gender: "Female", average: 86.4, status: "Active" },
  { id: "2", admissionNumber: "NGA/24/002", firstName: "Chinedu", lastName: "Eze", className: "Primary 5 A", gender: "Male", average: 78.2, status: "Active" },
  { id: "3", admissionNumber: "NGA/24/003", firstName: "Fatima", lastName: "Abubakar", className: "Primary 5 A", gender: "Female", average: 91.6, status: "Active" },
  { id: "4", admissionNumber: "NGA/24/004", firstName: "Tunde", lastName: "Adebayo", className: "Primary 5 A", gender: "Male", average: 68.9, status: "Active" },
  { id: "5", admissionNumber: "NGA/24/005", firstName: "Ngozi", lastName: "Ibrahim", className: "Primary 5 A", gender: "Female", average: 82.3, status: "Pending" },
];

export const subjects: string[] = [
  "English Studies",
  "Mathematics",
  "Yoruba",
  "Basic Science & Technology",
  "Physical & Health Education (PHE)",
  "CRS",
  "Nigerian History",
  "Social & Citizenship Studies",
  "Cultural & Creative Arts (CCA)",
  "Basic Digital Literacy",
  "Pre-Vocational Studies",
];

export type SubjectScore = { ca1: number; ca2: number; exam: number };

const base: Record<string, SubjectScore> = {
  "1": { ca1: 17, ca2: 18, exam: 53 },
  "2": { ca1: 16, ca2: 15, exam: 44 },
  "3": { ca1: 19, ca2: 20, exam: 58 },
  "4": { ca1: 14, ca2: 14, exam: 40 },
  "5": { ca1: 18, ca2: 17, exam: 49 },
};

export const baseScores = base;

export const totalOf = (s: SubjectScore) => s.ca1 + s.ca2 + s.exam;

export const gradeFor = (total: number) =>
  total >= 80 ? "A" : total >= 70 ? "B" : total >= 60 ? "C" : total >= 50 ? "D" : total >= 40 ? "E" : "F";

export const remarkFor = (total: number) =>
  total >= 80 ? "Excellent" : total >= 70 ? "Very Good" : total >= 60 ? "Good" : total >= 50 ? "Pass" : "Needs support";

/** Deterministic pseudo-total for a student in a given subject (demo data). */
export function subjectTotal(studentId: string, subjectIndex: number): number {
  const s = base[studentId] ?? { ca1: 15, ca2: 15, exam: 45 };
  const seed = (Number(studentId) * 7 + subjectIndex * 13) % 19;
  return Math.max(28, Math.min(98, totalOf(s) - 8 + seed));
}

export function studentAverage(studentId: string): number {
  const totals = subjects.map((_, i) => subjectTotal(studentId, i));
  return totals.reduce((a, b) => a + b, 0) / totals.length;
}

export function classAverage(): number {
  const all = students.map((s) => studentAverage(s.id));
  return all.reduce((a, b) => a + b, 0) / all.length;
}

export function positions(): Record<string, number> {
  const ranked = [...students]
    .map((s) => ({ id: s.id, avg: studentAverage(s.id) }))
    .sort((a, b) => b.avg - a.avg);
  const out: Record<string, number> = {};
  ranked.forEach((r, i) => (out[r.id] = i + 1));
  return out;
}

export function initials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
