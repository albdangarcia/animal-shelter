import { test } from "node:test";
import assert from "node:assert/strict";
import { Role } from "@/prisma/generated/enums";
import { can } from "./can";
import { AppPermissions } from "./permissions";

test("a role holds a permission listed for it", () => {
  assert.equal(can(Role.STAFF, AppPermissions.ANIMAL_TASK_MANAGE), true);
});

test("a role does not hold a permission absent from its list", () => {
  assert.equal(can(Role.VOLUNTEER, AppPermissions.ANIMAL_TASK_MANAGE), false);
});

test("USER holds none of the operational permissions", () => {
  const operational = [
    AppPermissions.ANIMAL_INFO_READ,
    AppPermissions.ANIMAL_TASK_READ,
    AppPermissions.ANIMAL_TASK_MANAGE,
    AppPermissions.ANIMAL_INFO_MANAGE,
    AppPermissions.ANIMAL_VITALS_MANAGE,
    AppPermissions.REPORTS_READ,
    AppPermissions.AI_CHAT_USE,
  ];

  for (const permission of operational) {
    assert.equal(can(Role.USER, permission), false);
  }
});

test("inheritance holds — a USER permission is present for every higher role", () => {
  for (const role of [Role.VOLUNTEER, Role.STAFF, Role.ADMIN]) {
    assert.equal(can(role, AppPermissions.MY_PROFILE_UPDATE), true);
  }
});

test("ADMIN holds every permission in AppPermissions", () => {
  for (const permission of Object.values(AppPermissions)) {
    assert.equal(can(Role.ADMIN, permission), true);
  }
});

// Separating an account from the record it is linked to is not part of
// keeping the record, and nothing in the app puts the link back, so holding
// PERSONS_MANAGE is deliberately not enough for it.
test("PERSON_ACCOUNT_UNLINK stops at ADMIN", () => {
  assert.equal(can(Role.STAFF, AppPermissions.PERSON_ACCOUNT_UNLINK), false);
  assert.equal(can(Role.STAFF, AppPermissions.PERSONS_MANAGE), true);
  assert.equal(can(Role.ADMIN, AppPermissions.PERSON_ACCOUNT_UNLINK), true);
});

// Reversing an outcome un-archives the animal, which recording one never
// does, so holding OUTCOMES_MANAGE is deliberately not enough for it.
test("OUTCOMES_REVERSE stops at ADMIN", () => {
  assert.equal(can(Role.STAFF, AppPermissions.OUTCOMES_REVERSE), false);
  assert.equal(can(Role.STAFF, AppPermissions.OUTCOMES_MANAGE), true);
  assert.equal(can(Role.ADMIN, AppPermissions.OUTCOMES_REVERSE), true);
});

// Volunteers read the intake and outcome records, as they read the rest of
// the animal's history; recording or correcting either is staff work.
test("INTAKE_READ and OUTCOMES_READ start at VOLUNTEER, their MANAGE at STAFF", () => {
  for (const permission of [
    AppPermissions.INTAKE_READ,
    AppPermissions.OUTCOMES_READ,
  ]) {
    assert.equal(can(Role.USER, permission), false);
    assert.equal(can(Role.VOLUNTEER, permission), true);
  }
  for (const permission of [
    AppPermissions.INTAKE_MANAGE,
    AppPermissions.OUTCOMES_MANAGE,
  ]) {
    assert.equal(can(Role.VOLUNTEER, permission), false);
    assert.equal(can(Role.STAFF, permission), true);
  }
});

// Volunteers read the medical record, as they read the rest of the animal's
// history; recording or correcting care is staff work.
test("MEDICAL_READ starts at VOLUNTEER", () => {
  assert.equal(can(Role.USER, AppPermissions.MEDICAL_READ), false);
  assert.equal(can(Role.VOLUNTEER, AppPermissions.MEDICAL_READ), true);
});

test("MEDICAL_MANAGE starts at STAFF", () => {
  assert.equal(can(Role.VOLUNTEER, AppPermissions.MEDICAL_MANAGE), false);
  assert.equal(can(Role.STAFF, AppPermissions.MEDICAL_MANAGE), true);
});

// Giving care that is already scheduled is still giving care, not an
// observation, so it isn't part of the volunteer exception below.
test("MEDICAL_ADMINISTER starts at STAFF", () => {
  assert.equal(can(Role.VOLUNTEER, AppPermissions.MEDICAL_ADMINISTER), false);
  assert.equal(can(Role.STAFF, AppPermissions.MEDICAL_ADMINISTER), true);
});

// Screens gated on MEDICAL_MANAGE also offer recording scheduled care, which
// is gated on MEDICAL_ADMINISTER, so a manager must always hold both.
test("every role holding MEDICAL_MANAGE also holds MEDICAL_ADMINISTER", () => {
  for (const role of Object.values(Role)) {
    if (can(role, AppPermissions.MEDICAL_MANAGE)) {
      assert.equal(can(role, AppPermissions.MEDICAL_ADMINISTER), true, role);
    }
  }
});

// The catalog is shelter-wide configuration: retiring an item hides it from
// every new entry, so recording care is deliberately not enough for it.
test("MEDICAL_SETTINGS_MANAGE stops at ADMIN", () => {
  assert.equal(can(Role.STAFF, AppPermissions.MEDICAL_SETTINGS_MANAGE), false);
  assert.equal(can(Role.ADMIN, AppPermissions.MEDICAL_SETTINGS_MANAGE), true);
});

// The shelter's state decides how every transfer is counted, so it is
// configuration, as the dose times are.
test("SHELTER_DETAILS_MANAGE stops at ADMIN", () => {
  assert.equal(can(Role.STAFF, AppPermissions.SHELTER_DETAILS_MANAGE), false);
  assert.equal(can(Role.ADMIN, AppPermissions.SHELTER_DETAILS_MANAGE), true);
});

// A foster of any role cares for the animal in their own placement, so every
// role holds it; the placement, checked on every use, is what limits it. It
// gives no staff-wide medical permission.
test("MY_FOSTER_ANIMALS_CARE is held by every role", () => {
  for (const role of Object.values(Role)) {
    assert.equal(can(role, AppPermissions.MY_FOSTER_ANIMALS_CARE), true, role);
  }
  assert.equal(can(Role.USER, AppPermissions.MEDICAL_READ), false);
  assert.equal(can(Role.USER, AppPermissions.MEDICAL_ADMINISTER), false);
});

test("the documented volunteer exception: VOLUNTEER holds ANIMAL_VITALS_MANAGE", () => {
  assert.equal(can(Role.VOLUNTEER, AppPermissions.ANIMAL_VITALS_MANAGE), true);
  // ...and it is genuinely an exception: no other MANAGE permission leaks to it.
  assert.equal(can(Role.VOLUNTEER, AppPermissions.ANIMAL_INFO_MANAGE), false);
  assert.equal(can(Role.VOLUNTEER, AppPermissions.ANIMAL_NOTE_MANAGE), false);
  assert.equal(can(Role.VOLUNTEER, AppPermissions.MEDICAL_MANAGE), false);
  assert.equal(can(Role.VOLUNTEER, AppPermissions.MEDICAL_ADMINISTER), false);
});

test("an unknown role string returns false rather than throwing", () => {
  assert.equal(can("SUPERUSER", AppPermissions.ANIMAL_INFO_READ), false);
  assert.equal(can("", AppPermissions.ANIMAL_INFO_READ), false);
});

test("null and undefined return false rather than throwing", () => {
  assert.equal(can(null, AppPermissions.ANIMAL_INFO_READ), false);
  assert.equal(can(undefined, AppPermissions.ANIMAL_INFO_READ), false);
});

test("AI_CHAT_USE is held by VOLUNTEER and above, but not USER", () => {
  assert.equal(can(Role.USER, AppPermissions.AI_CHAT_USE), false);
  for (const role of [Role.VOLUNTEER, Role.STAFF, Role.ADMIN]) {
    assert.equal(can(role, AppPermissions.AI_CHAT_USE), true);
  }
});

test("AI_ACTIVITY_READ is held by STAFF and ADMIN only", () => {
  assert.equal(can(Role.STAFF, AppPermissions.AI_ACTIVITY_READ), true);
  assert.equal(can(Role.ADMIN, AppPermissions.AI_ACTIVITY_READ), true);
  // Not volunteers — they hold no write tools, so nothing of theirs is logged.
  assert.equal(can(Role.VOLUNTEER, AppPermissions.AI_ACTIVITY_READ), false);
  assert.equal(can(Role.USER, AppPermissions.AI_ACTIVITY_READ), false);
});

test("AI_ASSISTANT_MANAGE, the shelter-wide switch, is held by ADMIN only", () => {
  assert.equal(can(Role.ADMIN, AppPermissions.AI_ASSISTANT_MANAGE), true);
  for (const role of [Role.STAFF, Role.VOLUNTEER, Role.USER]) {
    assert.equal(can(role, AppPermissions.AI_ASSISTANT_MANAGE), false);
  }
});
