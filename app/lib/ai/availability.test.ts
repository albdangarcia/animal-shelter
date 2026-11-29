import { test } from "node:test";
import assert from "node:assert/strict";
import { aiAssistantStatus, hasAiProviderKey } from "./availability";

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
