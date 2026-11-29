---
title: Turn the AI assistant on or off
summary: Switch the AI assistant on or off for everyone at the shelter, and see why it is hidden when no AI provider key is set.
permissions: [AI_ASSISTANT_MANAGE]
aliases: [disable ai, enable ai, ai off, ai switch, opt out of ai, hide the assistant, ai chat setting, turn off chatbot]
related: [review-and-undo-the-assistants-changes]
verified: 2026-11-29
---

## When to use this

Use this when the shelter does not want staff to use the AI assistant, for
example because animal and person records should not be sent to an outside AI
provider. It is on until you turn it off, and you can turn it back on at any
time.

The switch is for the whole shelter. It is not a personal setting.

## Steps

1. In the sidebar, open **Settings**, then the **AI Assistant** card.
2. Use the **AI assistant** switch. It saves as soon as you flip it.

You should see "AI assistant turned off." or "AI assistant turned on."

## What changes when it is off

- **AI Assistant** is gone from the sidebar for everyone.
- The **Ask the assistant** button no longer appears when a Help search finds
  nothing.
- Anyone who opens the old assistant address sees "The AI assistant is turned
  off for this shelter." instead of the chat.
- Changes the assistant already made stay in **AI Activity**, where they can
  still be reviewed and undone.

## If the assistant is hidden and the switch is on

The assistant also needs three things from the server. Without any of them it
is hidden, whatever the switch says, and this page says which. The first two
hide it for everyone. The third hides it only from staff and admins:

- **An AI provider key.** The page shows "No AI provider key is set on the
  server". The key is set in the server's environment (`GROQ_API_KEY`), not in
  the app.
- **A provider tier the database allows.** A free provider tier keeps what it
  is sent, so it is refused when the shelter's database is not a local test
  database. The page shows "The free AI provider tier is not allowed with this
  database". Whoever runs the server sets `AI_PROVIDER_TIER` (`paid` for a paid
  key).
- **An approval secret for staff and admins.** Their assistant can change a
  task's status once they approve it, and the secret protects that approval.
  Without it, **AI Assistant** is hidden from staff and admins only, and the
  page shows "AI_TOOL_APPROVAL_SECRET is not set on the server". Volunteers
  are not affected. Whoever runs the server sets `AI_TOOL_APPROVAL_SECRET`.

Ask whoever runs the server.

## If something goes wrong

- **"Database Error: Failed to save the AI assistant setting."** Nothing was
  saved and the switch goes back to where it was. Try again. If it keeps
  happening, tell whoever runs the server.
- **Access Denied.** Only an admin can turn the assistant on or off.
