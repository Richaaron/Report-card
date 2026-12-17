export type GradeBand = { min: number; grade: string; remark: string };

export const DEFAULT_BASIC_GRADES: GradeBand[] = [
  { min: 80, grade: "A", remark: "Excellent" },
  { min: 70, grade: "B", remark: "Very Good" },
  { min: 60, grade: "C", remark: "Good" },
  { min: 50, grade: "D", remark: "Pass" },
  { min: 40, grade: "E", remark: "Fair" },
  { min: 0, grade: "F", remark: "Needs Improvement" },
];

export const DEFAULT_SSS_GRADES: GradeBand[] = [
  { min: 75, grade: "A1", remark: "Excellent" },
  { min: 70, grade: "B2", remark: "Very Good" },
  { min: 65, grade: "B3", remark: "Good" },
  { min: 60, grade: "C4", remark: "Credit" },
  { min: 55, grade: "C5", remark: "Credit" },
  { min: 50, grade: "C6", remark: "Credit" },
  { min: 45, grade: "D7", remark: "Pass" },
  { min: 40, grade: "E8", remark: "Pass" },
  { min: 0, grade: "F9", remark: "Fail" },
];

export function calculateTotal(ca1: number, ca2: number, exam: number, weights: { ca1Max: number; ca2Max: number; examMax: number }) {
  const values = [ca1, ca2, exam];
  const limits = [weights.ca1Max, weights.ca2Max, weights.examMax];
  values.forEach((value, index) => {
    if (!Number.isFinite(value) || value < 0 || value > limits[index]) {
      throw new Error(`Score must be between 0 and ${limits[index]}.`);
    }
  });
  return Math.round((ca1 + ca2 + exam) * 100) / 100;
}

export function getGrade(total: number, scale: GradeBand[] = DEFAULT_BASIC_GRADES) {
  const grade = [...scale].sort((a, b) => b.min - a.min).find((band) => total >= band.min);
  if (!grade) throw new Error("The grading scale does not cover this score.");
  return grade;
}

export function getClassStatistics(totals: number[]) {
  if (totals.length === 0) return { highest: 0, lowest: 0, average: 0 };
  return {
    highest: Math.max(...totals),
    lowest: Math.min(...totals),
    average: Math.round((totals.reduce((sum, score) => sum + score, 0) / totals.length) * 100) / 100,
  };
}

export function rankScores<T extends { total?: number }>(rows: T[]) {
  const ranked = [...rows].sort((a, b) => (b.total ?? -1) - (a.total ?? -1));
  let prior: number | undefined;
  let position = 0;
  return ranked.map((row, index) => {
    if (row.total !== prior) position = index + 1;
    prior = row.total;
    return { ...row, position };
  });
}
