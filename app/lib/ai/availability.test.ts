import { test } from "node:test";
import assert from "node:assert/strict";
import { aiAssistantStatus as statusOf, hasAiProviderKey } from "./availability";

// Everything fine, unless a case says otherwise: a role that needs no secret,
// with none set, is fine.
const aiAssistantStatus = (
  input: Pick<Parameters<typeof statusOf>[0], "enabled" | "keyConfigured" | "providerAllowed"> &
    Partial<Parameters<typeof statusOf>[0]>,
) =>
  statusOf({
    roleNeedsApprovalSecret: false,
    approvalSecretConfigured: false,
    ...input,
  });

test("the assistant is available only with a key and the admin's switch on", () => {
  assert.equal(
    aiAssistantStatus({ enabled: true, keyConfigured: true, providerAllowed: true }),
    "available",
  );
  assert.equal(
    aiAssistantStatus({ enabled: false, keyConfigured: true, providerAllowed: true }),
    "off",
  );
});

test("with no key it is hidden whatever the switch says, and that is reported first", () => {
  assert.equal(
    aiAssistantStatus({ enabled: true, keyConfigured: false, providerAllowed: true }),
    "no-key",
  );
  assert.equal(
    aiAssistantStatus({ enabled: false, keyConfigured: false, providerAllowed: true }),
    "no-key",
  );
});

test("an unset, empty or blank GROQ_API_KEY is not a key", () => {
  assert.equal(hasAiProviderKey({}), false);
  assert.equal(hasAiProviderKey({ GROQ_API_KEY: "" }), false);
  assert.equal(hasAiProviderKey({ GROQ_API_KEY: "   " }), false);
  assert.equal(hasAiProviderKey({ GROQ_API_KEY: "gsk_example" }), true);
});

test("a key and the switch on are not enough when the free-tier guard refuses", () => {
  assert.equal(
    aiAssistantStatus({ enabled: true, keyConfigured: true, providerAllowed: false }),
    "provider-blocked",
  );
});

test("the guard is reported after the switch and the key", () => {
  // An admin who switched it off, or has no key, sees that reason first.
  assert.equal(
    aiAssistantStatus({ enabled: false, keyConfigured: true, providerAllowed: false }),
    "off",
  );
  assert.equal(
    aiAssistantStatus({ enabled: true, keyConfigured: false, providerAllowed: false }),
    "no-key",
  );
});

const allFine = { enabled: true, keyConfigured: true, providerAllowed: true };

test("staff and admins, whose chat can change data, do not get the assistant while the approval secret is unset", () => {
  assert.equal(
    aiAssistantStatus({ ...allFine, roleNeedsApprovalSecret: true, approvalSecretConfigured: false }),
    "approval-secret-missing",
  );
  assert.equal(
    aiAssistantStatus({ ...allFine, roleNeedsApprovalSecret: true, approvalSecretConfigured: true }),
    "available",
  );
});

test("a volunteer, whose chat is read-only, keeps the assistant with no approval secret", () => {
  assert.equal(
    aiAssistantStatus({ ...allFine, roleNeedsApprovalSecret: false, approvalSecretConfigured: false }),
    "available",
  );
});

test("the approval secret is reported last: the key, the switch and the guard come first", () => {
  const needsSecret = { roleNeedsApprovalSecret: true, approvalSecretConfigured: false };
  assert.equal(aiAssistantStatus({ ...allFine, ...needsSecret, keyConfigured: false }), "no-key");
  assert.equal(aiAssistantStatus({ ...allFine, ...needsSecret, enabled: false }), "off");
  assert.equal(
    aiAssistantStatus({ ...allFine, ...needsSecret, providerAllowed: false }),
    "provider-blocked",
  );
});
