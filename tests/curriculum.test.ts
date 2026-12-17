import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_SSS_GRADES, calculateTotal, getGrade, rankScores } from "../convex/grading.ts";
import { validateEnrollment } from "../convex/nerdcValidation.ts";

test("lower basic requires one Nigerian language and one religious studies option", () => {
  const valid = [
    "English Studies", "Mathematics", "Yoruba", "Basic Science",
    "Physical & Health Education (PHE)", "CRS", "Nigerian History",
    "Social & Citizenship Studies", "Cultural & Creative Arts (CCA)",
  ];
  assert.deepEqual(validateEnrollment("lower_basic", valid), { valid: true });
  assert.equal(validateEnrollment("lower_basic", valid.filter((subject) => subject !== "Yoruba")).valid, false);
  assert.equal(validateEnrollment("lower_basic", [...valid, "Hausa"]).valid, false);
});

test("JSS enforces the compulsory trade subject and subject cap", () => {
  const valid = [
    "English Studies", "Mathematics", "Hausa", "Intermediate Science",
    "Physical & Health Education (PHE)", "Digital Technologies", "IS",
    "Nigerian History", "Social & Citizenship Studies",
    "Cultural & Creative Arts (CCA)", "Business Studies", "Horticulture & Crop Production",
  ];
  assert.deepEqual(validateEnrollment("jss", valid), { valid: true });
  assert.equal(validateEnrollment("jss", valid.filter((subject) => subject !== "Horticulture & Crop Production")).valid, false);
  assert.equal(validateEnrollment("jss", [...valid, "French", "Arabic Language", "Geography"]).valid, false);
});

test("SSS requires the selected specialization's electives and one trade", () => {
  const valid = [
    "English Language", "General Mathematics", "Digital Technologies",
    "Citizenship & Heritage Studies", "Solar PV Installation & Maintenance",
    "Biology", "Chemistry", "Physics",
  ];
  assert.deepEqual(validateEnrollment("sss", valid, "science"), { valid: true });
  assert.equal(validateEnrollment("sss", valid, "business").valid, false);
  assert.equal(validateEnrollment("sss", valid.slice(0, 4), "science").valid, false);
});

test("score weighting validates component maximums and maps WAEC scores", () => {
  assert.equal(calculateTotal(18, 19, 57, { ca1Max: 20, ca2Max: 20, examMax: 60 }), 94);
  assert.throws(() => calculateTotal(21, 19, 57, { ca1Max: 20, ca2Max: 20, examMax: 60 }));
  assert.equal(getGrade(75, DEFAULT_SSS_GRADES).grade, "A1");
  assert.equal(getGrade(39, DEFAULT_SSS_GRADES).grade, "F9");
});

test("rankings use competition ranking for tied scores", () => {
  const ranked = rankScores([{ total: 92 }, { total: 80 }, { total: 80 }, { total: 50 }]);
  assert.deepEqual(ranked.map((row) => row.position), [1, 2, 2, 4]);
});
