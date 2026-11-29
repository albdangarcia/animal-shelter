import { test } from "node:test";
import assert from "node:assert/strict";
import { AiProviderConfigError } from "./provider-guard";

// The free-tier guard must not run when the provider module is imported: the
// production build imports the chat route, and a hosted database with
// AI_PROVIDER_TIER unset used to fail the whole build there. It runs when the
// model is asked for.

const HOSTED = "postgresql://u:p@ep-example.us-east-1.aws.neon.tech/neondb";

const withEnv = async (
  env: Record<string, string | undefined>,
  body: () => Promise<void>,
) => {
  const saved = Object.fromEntries(
    Object.keys(env).map((key) => [key, process.env[key]]),
  );
  for (const [key, value] of Object.entries(env)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  try {
    await body();
  } finally {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
};

test("importing the provider does not run the free-tier guard", async () => {
  await withEnv(
    { DATABASE_URL: HOSTED, PLAYWRIGHT_DATABASE_URL: undefined, AI_PROVIDER_TIER: undefined },
    async () => {
      const provider = await import("./provider");
      assert.equal(typeof provider.getModel, "function");
    },
  );
});

test("asking for the model on a free tier against a hosted database is refused", async () => {
  await withEnv(
    { DATABASE_URL: HOSTED, PLAYWRIGHT_DATABASE_URL: undefined, AI_PROVIDER_TIER: undefined },
    async () => {
      const { getModel } = await import("./provider");
      assert.throws(() => getModel(), AiProviderConfigError);
    },
  );
});

test("a paid tier gets the model against a hosted database", async () => {
  await withEnv(
    {
      DATABASE_URL: HOSTED,
      PLAYWRIGHT_DATABASE_URL: undefined,
      AI_PROVIDER_TIER: "paid",
      GROQ_API_KEY: "gsk_example",
    },
    async () => {
      const { getModel } = await import("./provider");
      assert.ok(getModel());
    },
  );
});
