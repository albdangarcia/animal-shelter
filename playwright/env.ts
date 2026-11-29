import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import {
  checkoutId,
  resolveHarnessCoordinates,
} from "../app/lib/test-harness-coordinates";

const envFiles = [
  ".env",
  ".env.development",
  ".env.local",
  ".env.development.local",
];

for (const envFile of envFiles) {
  const envPath = path.join(process.cwd(), envFile);

  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath, override: true, quiet: true });
  }
}

// Test-only fallbacks, so a checkout without .env (a fresh git worktree) can
// run the suite. A real .env still wins. Written into process.env
// itself, not only into getPlaywrightEnv(): the seed and several specs read
// process.env.ADMIN_PASSWORD at module load, inside the worker.
process.env.BETTER_AUTH_SECRET ||=
  "e2e-test-only-secret-never-used-outside-tests";
process.env.ADMIN_PASSWORD ||= "e2e-admin-password";

// Per-checkout containers and ports: see app/lib/test-harness-coordinates.ts.
const coordinates = resolveHarnessCoordinates({
  root: process.cwd(),
  isLinkedWorktree:
    fs.statSync(path.join(process.cwd(), ".git"), { throwIfNoEntry: false })
      ?.isFile() ?? false,
  env: process.env,
});

export const HARNESS_SLOT = coordinates.slot;
export const HARNESS_SLOT_SOURCE = coordinates.slotSource;
// Unique to this checkout's path, unlike the slot (E2E_SLOT can repeat one)
// and the compose project name (bare for every main checkout).
export const HARNESS_CHECKOUT_ID = checkoutId(process.cwd());

export const E2E_APP_PORT = coordinates.e2e.appPort;
export const E2E_BASE_URL =
  process.env.PLAYWRIGHT_BASE_URL || `http://127.0.0.1:${E2E_APP_PORT}`;
export const E2E_POSTGRES_SERVICE_NAME = "postgres-e2e";
export const E2E_DOCKER_PROJECT_NAME = coordinates.e2e.projectName;
export const E2E_DOCKER_COMPOSE_FILE = path.join(
  process.cwd(),
  "docker-compose.playwright.yml",
);
export const E2E_POSTGRES_PORT = coordinates.e2e.postgresPort;
export const E2E_POSTGRES_USER = coordinates.postgres.user;
export const E2E_POSTGRES_PASSWORD = coordinates.postgres.password;
export const E2E_POSTGRES_DB = coordinates.postgres.database;

// The e2e dev server builds here instead of .next, so it can run beside
// `npm run dev` in the same checkout (Next allows one dev server per distDir).
// Not inside .next: `next build` empties that folder. next.config.ts reads it.
export const E2E_NEXT_DIST_DIR = ".next-e2e";

export const E2E_DATABASE_URL = coordinates.e2e.databaseUrl;

// The e2e server keeps medical documents' files on disk here, so a test run
// never writes to a real store, even when .env holds a token. Global setup
// empties it before seeding, as it resets the database.
export const E2E_MEDICAL_DOCUMENT_DIR = path.join(
  process.cwd(),
  ".medical-documents-e2e",
);

// Animal photos likewise: the e2e server uses the local photo store whatever
// .env says, so no test run uploads to or deletes from the public Blob store.
// Global setup empties it too.
export const E2E_ANIMAL_PHOTO_DIR = path.join(process.cwd(), ".animal-photos-e2e");

// `npm run test:db` has its own container, so it can run while e2e does and
// e2e's teardown (`down -v`) never removes its database. Same compose file.
export const TEST_DB_DOCKER_PROJECT_NAME = coordinates.testDb.projectName;
export const TEST_DB_POSTGRES_PORT = coordinates.testDb.postgresPort;
export const TEST_DB_DATABASE_URL = coordinates.testDb.databaseUrl;

/** One log line naming the container a run uses, for global setup and test:db. */
export const describeHarness = (
  projectName: string,
  databaseUrl: string,
  appUrl?: string,
) => {
  let database = databaseUrl;
  try {
    database = new URL(databaseUrl).host;
  } catch {
    // Keep the raw value when it is not a URL.
  }
  return [
    `slot ${HARNESS_SLOT} (${HARNESS_SLOT_SOURCE})`,
    `compose project ${projectName}`,
    `Postgres ${database}`,
    ...(appUrl ? [`app ${appUrl}`] : []),
  ].join(", ");
};

// better-auth validates `baseURL.allowedHosts` when the instance is built, and
// prisma/seed.ts builds one at module load — so an empty list is a hard crash
// during seeding, not a lazy failure. Locally this arrives from .env; a CI
// checkout has no .env, which is exactly how it slipped through. Pinned here so
// the harness never depends on a file it does not control.
export const E2E_ALLOWED_HOSTS = (() => {
  let host = `127.0.0.1:${E2E_APP_PORT}`;
  try {
    host = new URL(E2E_BASE_URL).host;
  } catch {
    // Keep the derived default when PLAYWRIGHT_BASE_URL is not a valid URL.
  }
  return [host, "127.0.0.1:*", "localhost:*"].join(",");
})();

export const getPlaywrightEnv = (): NodeJS.ProcessEnv => {
  return {
    ...process.env,
    DATABASE_URL: E2E_DATABASE_URL,
    DATABASE_URL_UNPOOLED: E2E_DATABASE_URL,
    PLAYWRIGHT_DATABASE_URL: E2E_DATABASE_URL,
    BETTER_AUTH_URL: E2E_BASE_URL,
    BETTER_AUTH_ALLOWED_HOSTS: E2E_ALLOWED_HOSTS,
    // No spec exercises OAuth, but better-auth builds its provider config at
    // init, so these have to be non-empty. Pinned unconditionally rather than
    // defaulted, so a developer with real credentials in .env runs the same
    // configuration CI does — and no real client id reaches a test run.
    GITHUB_CLIENT_ID: "e2e-placeholder-client-id",
    GITHUB_CLIENT_SECRET: "e2e-placeholder-client-secret",
    GOOGLE_CLIENT_ID: "e2e-placeholder-client-id",
    GOOGLE_CLIENT_SECRET: "e2e-placeholder-client-secret",
    // The assistant is offered only when a provider key is set (see
    // app/lib/ai/availability.ts). Pinned to a placeholder so CI, which has no
    // key, shows it. No spec sends a message to the provider: the one chat
    // request a spec makes is refused before it reaches Groq.
    GROQ_API_KEY: "e2e-placeholder-key",
    // Staff and admins can change task statuses through the assistant, which
    // signs those approvals with this secret. Without it the assistant is
    // hidden from them (see availability.ts), and CI has none.
    AI_TOOL_APPROVAL_SECRET: "e2e-placeholder-approval-secret",
    HOSTNAME: "127.0.0.1",
    PORT: E2E_APP_PORT,
    POSTGRES_HOST: "127.0.0.1",
    POSTGRES_PORT: E2E_POSTGRES_PORT,
    POSTGRES_USER: E2E_POSTGRES_USER,
    POSTGRES_PASSWORD: E2E_POSTGRES_PASSWORD,
    POSTGRES_DB: E2E_POSTGRES_DB,
    PLAYWRIGHT_POSTGRES_USER: E2E_POSTGRES_USER,
    PLAYWRIGHT_POSTGRES_PASSWORD: E2E_POSTGRES_PASSWORD,
    PLAYWRIGHT_POSTGRES_DB: E2E_POSTGRES_DB,
    PLAYWRIGHT_POSTGRES_PORT: E2E_POSTGRES_PORT,
    COMPOSE_PROJECT_NAME: E2E_DOCKER_PROJECT_NAME,
    PLAYWRIGHT_NEXT_DIST_DIR: E2E_NEXT_DIST_DIR,
    // Images skip /_next/image on the e2e server; next.config.ts says why.
    PLAYWRIGHT_UNOPTIMIZED_IMAGES: "1",
    ANIMAL_PHOTO_STORE: "local",
    ANIMAL_PHOTO_DIR: E2E_ANIMAL_PHOTO_DIR,
    BLOB_READ_WRITE_TOKEN: "",
    MEDICAL_DOCUMENT_STORE: "local",
    MEDICAL_DOCUMENT_DIR: E2E_MEDICAL_DOCUMENT_DIR,
    MEDICAL_DOCUMENTS_BLOB_READ_WRITE_TOKEN: "",
    NEXT_TELEMETRY_DISABLED: "1",
  };
};

