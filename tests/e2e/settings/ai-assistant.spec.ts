import { test, expect, type Page } from "@playwright/test";
import { adminStatePath, bootstrapAdminAuth } from "../support/note-audit";
import {
  bootstrapStorageState,
  SEEDED_USER_PASSWORD,
  storageStatePathFor,
} from "../support/applications";

// The rules (the assistant is offered only with a provider key and the admin's
// switch on; the switch is saved on the settings row) are covered by
// app/lib/ai/availability.test.ts and prisma/ai-assistant-setting.test.ts.
// This shows the pieces are wired: the admin flips the switch in Settings,
// and the sidebar entry, the Help page's offer, the chat page and the chat
// route all follow. The switch is put back on at the end.
//
// The e2e server has a placeholder provider key (playwright/env.ts), so the
// switch is the only thing that hides the assistant here. No message is sent,
// so nothing reaches a provider.

const adminState = adminStatePath("ai-assistant");
const staffState = storageStatePathFor("ai-assistant-staff.state.json");

test.beforeAll(async ({ browser }) => {
  await bootstrapAdminAuth(browser, adminState);
  await bootstrapStorageState(browser, {
    email: "staff1@example.com",
    password: SEEDED_USER_PASSWORD,
    storageStatePath: staffState,
  });
});

const sidebarLink = (page: Page) =>
  page.getByRole("link", { name: "AI Assistant", exact: true });

test("an admin turns the assistant off and on, and staff stop and start seeing it", async ({
  browser,
}) => {
  const adminContext = await browser.newContext({ storageState: adminState });
  const staffContext = await browser.newContext({ storageState: staffState });
  const admin = await adminContext.newPage();
  const staff = await staffContext.newPage();

  const setSwitch = async (on: boolean) => {
    await admin.goto("/dashboard/settings/ai-assistant");
    const toggle = admin.getByRole("switch", { name: "AI assistant" });
    await expect(toggle).toBeVisible();
    if ((await toggle.isChecked()) === on) return;
    await toggle.click();
    await expect(
      admin
        .locator("[data-sonner-toast]")
        .filter({ hasText: on ? "AI assistant turned on." : "AI assistant turned off." }),
    ).toBeVisible();
    await expect(toggle).toBeChecked({ checked: on });
  };

  const searchHelpForNothing = async () => {
    await staff.goto("/dashboard/help");
    await staff.getByRole("searchbox", { name: "Search help" }).fill("parrot grooming");
    await expect(staff.getByRole("status")).toContainText("No guides match");
  };

  try {
    // On, as the seed leaves it: staff see the entry and the Help offer.
    await staff.goto("/dashboard");
    await expect(sidebarLink(staff)).toBeVisible();
    await searchHelpForNothing();
    await expect(staff.getByRole("link", { name: "Ask the assistant" })).toBeVisible();

    // A chat tab left open while the admin switches it off.
    await staff.goto("/dashboard/ai-chat");
    const composer = staff.getByRole("textbox", { name: "Message the shelter assistant" });
    await expect(composer).toBeVisible();

    await setSwitch(false);

    // Sending from that tab says why, in the app's own words. The transport
    // hands the chat the route's raw JSON body, so this is what shows the
    // message is read out of it rather than replaced by "Try again".
    await composer.fill("Which animals need attention today?");
    await staff.getByRole("button", { name: "Send" }).click();
    await expect(
      staff.getByText("The assistant is not available. Ask an administrator if you need it."),
    ).toBeVisible();
    await expect(staff.getByText("Something went wrong while answering.")).toHaveCount(0);

    // Off: the entry and the offer are gone, a typed address says why, and a
    // request made by hand to the chat route is refused.
    await staff.goto("/dashboard");
    await expect(sidebarLink(staff)).toHaveCount(0);
    await searchHelpForNothing();
    await expect(staff.getByRole("link", { name: "Ask the assistant" })).toHaveCount(0);

    await staff.goto("/dashboard/ai-chat");
    await expect(
      staff.getByText("The AI assistant is turned off for this shelter."),
    ).toBeVisible();
    await expect(
      staff.getByRole("textbox", { name: "Message the shelter assistant" }),
    ).toHaveCount(0);

    const refused = await staffContext.request.post("/api/ai-chat", {
      data: { messages: [] },
    });
    expect(refused.status()).toBe(403);
    expect(await refused.json()).toEqual({
      error: "The assistant is not available. Ask an administrator if you need it.",
    });
  } finally {
    await setSwitch(true);
  }

  // On again: back as it was.
  await staff.goto("/dashboard");
  await expect(sidebarLink(staff)).toBeVisible();
  await staff.goto("/dashboard/ai-chat");
  await expect(
    staff.getByRole("textbox", { name: "Message the shelter assistant" }),
  ).toBeVisible();

  await adminContext.close();
  await staffContext.close();
});

test("staff cannot reach the setting", async ({ browser }) => {
  const context = await browser.newContext({ storageState: staffState });
  const page = await context.newPage();
  await page.goto("/dashboard/settings/ai-assistant");
  await expect(page.getByText("Access Denied")).toBeVisible();
  await expect(page.getByRole("switch", { name: "AI assistant" })).toHaveCount(0);
  await context.close();
});
