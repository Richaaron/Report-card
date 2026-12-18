import test from "node:test";
import assert from "node:assert/strict";
import { hasStaffRole } from "../convex/roles.ts";
import { generatePortalId, hashPortalId } from "../convex/portalId.ts";

test("teacher role checks support dual roles without granting unrelated capabilities", () => {
  const dualTeacher = { role: "subject_teacher" as const, teacherRoles: ["form_teacher", "subject_teacher"] as ("form_teacher" | "subject_teacher")[] };
  assert.equal(hasStaffRole(dualTeacher, "form_teacher"), true);
  assert.equal(hasStaffRole(dualTeacher, "subject_teacher"), true);
  assert.equal(hasStaffRole(dualTeacher, "admin"), false);
  assert.equal(hasStaffRole({ role: "form_teacher" }, "form_teacher"), true);
  assert.equal(hasStaffRole({ role: "form_teacher" }, "subject_teacher"), false);
});

test("student portal IDs are high entropy and only their hash is suitable for storage", async () => {
  const first = generatePortalId();
  const second = generatePortalId();
  assert.match(first, /^[a-f0-9]{64}$/);
  assert.notEqual(first, second);
  const firstHash = await hashPortalId(first);
  assert.match(firstHash, /^[a-f0-9]{64}$/);
  assert.notEqual(firstHash, first);
  assert.equal(await hashPortalId(first), firstHash);
  assert.notEqual(await hashPortalId(second), firstHash);
});
