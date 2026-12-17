export type SchoolSection =
  | "pre_nursery"
  | "nursery"
  | "lower_basic"
  | "middle_basic"
  | "jss"
  | "sss";

export type SssTrack = "science" | "humanities" | "business";

export const TRADE_SUBJECTS = [
  "Solar PV Installation & Maintenance",
  "Fashion Design & Garment Making",
  "Livestock Farming",
  "Beauty & Cosmetology",
  "Computer Hardware & GSM Repairs",
  "Horticulture & Crop Production",
] as const;

const earlyYears = [
  "Literacy (Letter Work)",
  "Numeracy",
  "Pre-Science",
  "Health Habits",
  "Social Habits",
  "Cultural & Creative Arts",
  "Physical & Motor Development",
  "Religious/Moral Values",
];
const lowerCore = [
  "English Studies",
  "Mathematics",
  "Nigerian Language",
  "Basic Science",
  "Physical & Health Education (PHE)",
  "Religious Studies",
  "Nigerian History",
  "Social & Citizenship Studies",
  "Cultural & Creative Arts (CCA)",
];
const middleCore = [
  "English Studies",
  "Mathematics",
  "Nigerian Language",
  "Basic Science & Technology",
  "Physical & Health Education (PHE)",
  "Religious Studies",
  "Nigerian History",
  "Social & Citizenship Studies",
  "Cultural & Creative Arts (CCA)",
  "Basic Digital Literacy",
  "Pre-Vocational Studies",
];
const jssCore = [
  "English Studies",
  "Mathematics",
  "Nigerian Language",
  "Intermediate Science",
  "Physical & Health Education (PHE)",
  "Digital Technologies",
  "Religious Studies",
  "Nigerian History",
  "Social & Citizenship Studies",
  "Cultural & Creative Arts (CCA)",
  "Business Studies",
];
const languageChoices = ["Hausa", "Igbo", "Yoruba"];
const religionChoices = ["CRS", "IS"];
const sssCommon = [
  "English Language",
  "General Mathematics",
  "Digital Technologies",
  "Citizenship & Heritage Studies",
];
const trackElectives: Record<SssTrack, string[]> = {
  science: ["Biology", "Chemistry", "Physics", "Agriculture", "Further Mathematics", "Geography", "Technical Drawing", "Health/Physical Education"],
  humanities: ["Literature in English", "Government", "Nigerian History", "CRS/IS", "Nigerian/Foreign Languages", "Visual Arts", "Music", "Home Management"],
  business: ["Accounting", "Commerce", "Economics", "Marketing"],
};

export type CurriculumResult = { valid: true } | { valid: false; errors: string[] };

export function curriculumSubjects(section: SchoolSection, sssTrack?: SssTrack) {
  switch (section) {
    case "pre_nursery":
    case "nursery":
      return earlyYears;
    case "lower_basic":
      return [...lowerCore.filter((name) => name !== "Nigerian Language" && name !== "Religious Studies"), ...languageChoices, ...religionChoices, "Arabic Language"];
    case "middle_basic":
      return [...middleCore.filter((name) => name !== "Nigerian Language" && name !== "Religious Studies"), ...languageChoices, ...religionChoices, "French", "Arabic Language"];
    case "jss":
      return [...jssCore.filter((name) => name !== "Nigerian Language" && name !== "Religious Studies"), ...languageChoices, ...religionChoices, ...TRADE_SUBJECTS, "French", "Arabic Language"];
    case "sss":
      return [...sssCommon, ...TRADE_SUBJECTS, ...(sssTrack ? trackElectives[sssTrack] : [])];
  }
}

export function validateEnrollment(
  section: SchoolSection,
  selected: string[],
  sssTrack?: SssTrack,
): CurriculumResult {
  const errors: string[] = [];
  const unique = new Set(selected);
  if (unique.size !== selected.length) errors.push("A subject can only be registered once.");
  if (selected.some((subject) => !curriculumSubjects(section, sssTrack).includes(subject))) {
    errors.push("One or more selected subjects are not available for this curriculum or track.");
  }
  if (section === "pre_nursery" || section === "nursery") {
    const missing = earlyYears.filter((subject) => !unique.has(subject));
    if (missing.length) errors.push(`Required learning areas missing: ${missing.join(", ")}.`);
  }
  if (section === "lower_basic" || section === "middle_basic" || section === "jss") {
    const core = section === "lower_basic" ? lowerCore : section === "middle_basic" ? middleCore : jssCore;
    const missing = core.filter((subject) => subject !== "Nigerian Language" && subject !== "Religious Studies" && !unique.has(subject));
    if (missing.length) errors.push(`Compulsory subjects missing: ${missing.join(", ")}.`);
    const min = section === "lower_basic" ? 9 : section === "middle_basic" ? 11 : 12;
    const max = section === "lower_basic" ? 10 : section === "middle_basic" ? 13 : 14;
    if (selected.length < min || selected.length > max) errors.push(`Select between ${min} and ${max} subjects.`);
    if (selected.filter((subject) => languageChoices.includes(subject)).length !== 1) {
      errors.push("Select exactly one Nigerian language: Hausa, Igbo, or Yoruba.");
    }
    if (selected.filter((subject) => religionChoices.includes(subject)).length !== 1) {
      errors.push("Select exactly one religious studies option: CRS or IS.");
    }
    if (section === "jss" && selected.filter((subject) => TRADE_SUBJECTS.includes(subject as (typeof TRADE_SUBJECTS)[number])).length !== 1) {
      errors.push("Select exactly one compulsory trade subject.");
    }
  }
  if (section === "sss") {
    if (!sssTrack) errors.push("Select a senior secondary specialization track.");
    const missing = sssCommon.filter((subject) => !unique.has(subject));
    if (missing.length) errors.push(`Compulsory subjects missing: ${missing.join(", ")}.`);
    if (selected.filter((subject) => TRADE_SUBJECTS.includes(subject as (typeof TRADE_SUBJECTS)[number])).length !== 1) {
      errors.push("Select exactly one compulsory trade subject.");
    }
    const electives = sssTrack ? trackElectives[sssTrack] : [];
    const electiveCount = selected.filter((subject) => electives.includes(subject)).length;
    if (electiveCount < 3 || electiveCount > 4) errors.push("Select 3 or 4 electives from the chosen track.");
    if (selected.length < 8 || selected.length > 9) errors.push("SSS registration must contain 8 or 9 subjects in total.");
  }
  return errors.length ? { valid: false, errors } : { valid: true };
}
