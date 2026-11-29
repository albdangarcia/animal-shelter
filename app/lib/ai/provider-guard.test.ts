import { test } from "node:test";
import assert from "node:assert/strict";
import {
  AiProviderConfigError,
  assertAiProviderAllowed,
  isAiProviderAllowed,
  parseAiProviderTier,
} from "./provider-guard";

const LOCAL_URL = "postgresql://postgres:pw@127.0.0.1:5432/postgres";
const NEON_URL =
  "postgresql://user:pw@ep-x-pooler.us-east-2.aws.neon.tech/db?sslmode=require";

test("parseAiProviderTier: unset / blank defaults to free", () => {
  assert.equal(parseAiProviderTier(undefined), "free");
  assert.equal(parseAiProviderTier(""), "free");
  assert.equal(parseAiProviderTier("  "), "free");
});

test("parseAiProviderTier: accepts free/paid case- and space-insensitively", () => {
  assert.equal(parseAiProviderTier("free"), "free");
  assert.equal(parseAiProviderTier("PAID"), "paid");
  assert.equal(parseAiProviderTier(" paid "), "paid");
});

test("parseAiProviderTier: accepts free-synthetic case- and space-insensitively", () => {
  assert.equal(parseAiProviderTier("free-synthetic"), "free-synthetic");
  assert.equal(parseAiProviderTier("FREE-SYNTHETIC"), "free-synthetic");
  assert.equal(parseAiProviderTier(" free-synthetic "), "free-synthetic");
});

test("parseAiProviderTier: rejects anything else", () => {
  assert.throws(() => parseAiProviderTier("paidd"), AiProviderConfigError);
  assert.throws(() => parseAiProviderTier("trial"), AiProviderConfigError);
  assert.throws(() => parseAiProviderTier("free-syntetic"), AiProviderConfigError);
  assert.throws(() => parseAiProviderTier("free_synthetic"), AiProviderConfigError);
});

test("assertAiProviderAllowed: free tier is fine against a local database", () => {
  assert.doesNotThrow(() =>
    assertAiProviderAllowed({ tier: "free", databaseUrl: LOCAL_URL }),
  );
});

test("assertAiProviderAllowed: free tier against a networked database throws", () => {
  assert.throws(
    () => assertAiProviderAllowed({ tier: "free", databaseUrl: NEON_URL }),
    AiProviderConfigError,
  );
});

test("assertAiProviderAllowed: paid tier allows any database", () => {
  assert.doesNotThrow(() =>
    assertAiProviderAllowed({ tier: "paid", databaseUrl: NEON_URL }),
  );
});

test("assertAiProviderAllowed: free-synthetic allows a networked database", () => {
  assert.doesNotThrow(() =>
    assertAiProviderAllowed({ tier: "free-synthetic", databaseUrl: NEON_URL }),
  );
});

test("assertAiProviderAllowed: free-synthetic allows a local database too", () => {
  assert.doesNotThrow(() =>
    assertAiProviderAllowed({ tier: "free-synthetic", databaseUrl: LOCAL_URL }),
  );
});

test("isAiProviderAllowed: says what assertAiProviderAllowed would, without throwing", () => {
  assert.equal(isAiProviderAllowed({ rawTier: undefined, databaseUrl: LOCAL_URL }), true);
  assert.equal(isAiProviderAllowed({ rawTier: undefined, databaseUrl: NEON_URL }), false);
  assert.equal(isAiProviderAllowed({ rawTier: "free", databaseUrl: NEON_URL }), false);
  assert.equal(isAiProviderAllowed({ rawTier: "paid", databaseUrl: NEON_URL }), true);
  assert.equal(isAiProviderAllowed({ rawTier: "free-synthetic", databaseUrl: NEON_URL }), true);
});

test("isAiProviderAllowed: an unrecognized tier is not allowed, even on a local database", () => {
  assert.equal(isAiProviderAllowed({ rawTier: "pad", databaseUrl: LOCAL_URL }), false);
});
