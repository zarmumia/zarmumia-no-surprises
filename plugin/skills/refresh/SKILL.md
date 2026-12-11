---
name: refresh
description: Fourth step of No Surprises, and its daily routine. Use when the owner says "refresh my dashboard", "set up the morning summary", "send me the summary every morning", "weekly review", "who didn't report this week", or after the first page is built. Sets up a daily refresh the owner approves (read the chosen sources again, rebuild the page, give the short summary), and runs the weekly conversation.
---

# Daily refresh and the weekly conversation

## Setting up the daily refresh (only after the owner approves)

1. Ask the owner when they want the summary (default: weekdays at the morning time from the interview, `morningTime` in config.json) and confirm the days. Skip `daysOff` in config.json (for example, no runs on Saturday).
2. Explain in one line what it will do each time: read the chosen sources again (read-only), rebuild the page, and give the summary. Nothing is sent to anyone.
3. Only after a clear yes, create the scheduled task with the tool for scheduled tasks if one is available. Its prompt:

   > No Surprises daily refresh. Use the connect-sources skill to refresh only the sources in no-surprises/config.json (read-only; skip any that need the owner, and note them). Then use the build-dashboard skill. Then show the owner summary.md. Never send, reply, post, pay or change anything outside the no-surprises folder.

4. If no scheduling tool is available, tell the owner to say "refresh my dashboard" each morning; it runs the same steps.

## Each refresh

- Sources that need the owner (a new statement to upload, an expired connector) are not guessed. They stay old on the page, marked, and the summary says so with one line on how to update them.
- Bank and card statements: ask for the new one about once a week, or when the page marks them old.
- If nothing changed since the last run, say so in one line.

## The weekly conversation (once a week, on `weeklyDay` in config.json)

About 10 minutes, one question at a time:
1. What changed this week that the data doesn't show? (a deal that moved, a payment promised by phone, a new fixed cost) Update the folder's files with what the owner confirms: mark changed records `updatedBy: "owner"` and keep their `source`; new invoices or deadlines get `source: "owner"` (see `files.md`).
2. Deals that look stuck: still alive? next step? Never move a deal in the CRM; tell the owner what to update there.
3. Employees' reports: who answered, who didn't. If someone didn't, offer a short reminder **draft** for the owner to send.
4. Anything on the page that looks wrong? Fix the data, not the result.

End with the rebuilt page and the summary.

## Never

- Never send the summary, a reminder or anything else to anyone. The owner reads it here.
- Never change the schedule, add sources or create forms without the owner's yes.
- No financial or tax advice in the summary or the conversation.
