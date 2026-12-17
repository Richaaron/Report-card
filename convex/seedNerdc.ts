import { mutation } from "./_generated/server";
import { curriculumSubjects, type SchoolSection, type SssTrack } from "./nerdcValidation";

const sections: SchoolSection[] = [
  "pre_nursery",
  "nursery",
  "lower_basic",
  "middle_basic",
  "jss",
  "sss",
];
const sssTracks: SssTrack[] = ["science", "humanities", "business"];

function subjectGroup(name: string) {
  if (name === "Nigerian Language" || ["Hausa", "Igbo", "Yoruba", "Nigerian/Foreign Languages"].includes(name)) return "language";
  if (name === "Religious Studies" || ["CRS", "IS", "CRS/IS"].includes(name)) return "religion";
  if (name === "Arabic Language" || name === "French") return "optional_language";
  if (name === "Business Studies") return "business";
  if (name.includes("Trade") || name.includes("Installation") || name.includes("Farming") || name.includes("Production") || name.includes("Repairs") || name.includes("Cosmetology") || name.includes("Garment")) return "trade";
  if (name === "Nigerian History" || name === "Citizenship & Heritage Studies") return "history_citizenship";
  return "core";
}

function subjectCode(section: SchoolSection, name: string) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${section}-${slug}`;
}

export const seedNerdc = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Sign in as an administrator to seed the curriculum.");
    const user = await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", identity.email ?? "")).unique();
    if (!user || user.role !== "admin" || !user.isActive) throw new Error("Only an active administrator can seed the curriculum.");

    let created = 0;
    for (const section of sections) {
      const names = section === "sss"
        ? sssTracks.flatMap((track) => curriculumSubjects(section, track))
        : curriculumSubjects(section);
      for (const name of new Set(names)) {
        const code = subjectCode(section, name);
        const existing = await ctx.db.query("subjects").withIndex("by_code", (q) => q.eq("code", code)).unique();
        if (!existing) {
          await ctx.db.insert("subjects", {
            name,
            code,
            section,
            group: subjectGroup(name),
            isOptional: ["French", "Arabic Language"].includes(name),
          });
          created += 1;
        }
      }
    }
    return { created, message: created === 0 ? "NERDC subjects are already seeded." : `Added ${created} curriculum subjects.` };
  },
});
