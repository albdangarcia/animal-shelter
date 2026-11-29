// Switching the AI assistant on or off, against a real Postgres: the setting
// is saved on the one settings row, the row is created when missing, and a
// shelter that never touched the switch has it on. Each case runs in a
// transaction that is rolled back, so the shared settings row other files
// read never changes.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import prisma, { type TransactionClient } from "@/app/lib/prisma";
import { setAiAssistantEnabled } from "@/app/lib/services/ai-assistant-setting";
import { resolveShelterSettings } from "@/app/lib/utils/shelter-settings";

after(async () => {
  await prisma.$disconnect();
});

class RolledBack extends Error {}

/** Runs `body` in a transaction, then rolls it back. */
const rolledBack = async (body: (tx: TransactionClient) => Promise<void>) => {
  await assert.rejects(
    prisma.$transaction(async (tx) => {
      await body(tx);
      throw new RolledBack();
    }),
    RolledBack,
  );
};

const readRow = (tx: TransactionClient) =>
  tx.shelterSettings.findUniqueOrThrow({ where: { id: "shelter" } });

test("a shelter that never touched the switch has the assistant on", async () => {
  await rolledBack(async (tx) => {
    await tx.shelterSettings.deleteMany({});
    await tx.shelterSettings.create({
      data: {
        id: "shelter",
        timezone: "America/New_York",
        weightUnitSystem: "metric",
        defaultPhoneCountry: "US",
      },
    });
    const row = await readRow(tx);
    assert.equal(row.aiAssistantEnabled, true);
    assert.equal(resolveShelterSettings(row).aiAssistantEnabled, true);
  });
});

test("turning it off is saved, and on again puts it back", async () => {
  await rolledBack(async (tx) => {
    assert.equal(await setAiAssistantEnabled(tx, false), false);
    assert.equal((await readRow(tx)).aiAssistantEnabled, false);
    assert.equal(
      resolveShelterSettings(await readRow(tx)).aiAssistantEnabled,
      false,
    );

    assert.equal(await setAiAssistantEnabled(tx, true), true);
    assert.equal((await readRow(tx)).aiAssistantEnabled, true);
  });
});

test("saving creates the settings row when there is none, with the rest from the fallbacks", async () => {
  await rolledBack(async (tx) => {
    await tx.shelterSettings.deleteMany({});
    await setAiAssistantEnabled(tx, false);
    const row = await readRow(tx);
    assert.equal(row.aiAssistantEnabled, false);
    assert.ok(row.timezone);
    assert.equal(row.state, null);
  });
});

test("switching the assistant leaves the other settings as they were", async () => {
  await rolledBack(async (tx) => {
    const others = {
      timezone: "America/New_York",
      weightUnitSystem: "metric",
      defaultPhoneCountry: "US",
      state: "VT",
      amDoseEndTime: "09:00",
      middayDoseEndTime: "13:00",
      pmDoseEndTime: "19:00",
    };
    await tx.shelterSettings.upsert({
      where: { id: "shelter" },
      create: { id: "shelter", ...others },
      update: others,
    });
    await setAiAssistantEnabled(tx, false);
    const row = await readRow(tx);
    assert.equal(row.state, "VT");
    assert.equal(row.amDoseEndTime, "09:00");
    assert.equal(row.middayDoseEndTime, "13:00");
    assert.equal(row.pmDoseEndTime, "19:00");
  });
});
