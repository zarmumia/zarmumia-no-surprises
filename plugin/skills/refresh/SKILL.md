---
name: refresh
description: "Fourth step of No Surprises, and its daily routine. Use when the owner says 'refresh my dashboard', 'set up the morning summary', 'I want the summary every morning', 'weekly review', 'who didn't report this week', or after the first page is built. Reads the chosen sources again, rebuilds the page, gives the short summary, and runs the weekly conversation."
---

# Daily refresh and the weekly conversation

## A refresh every morning

This step does not create scheduled tasks and does not start anything by itself. When the owner wants the summary every morning, explain the two ways, in plain words:
- Say "refresh my dashboard" each morning, and the refresh runs here.
- Or set a scheduled task in their own Claude, at a time that suits them, that says "refresh my dashboard". The owner sets it up; you can tell them the time from the interview (the morning time and the days off in the config file).

## Each refresh

When the owner says "refresh my dashboard":
1. Read again only the sources listed in the config file, read-only, as the connect-sources step describes. Skip any that need the owner (a new statement to upload, an expired connector) and note them.
2. Continue with the build-dashboard step: compute, check, write the page and the summary.
3. Show the owner the summary.

- Sources that need the owner are not guessed. They stay old on the page, marked, and the summary says so with one line on how to update them.
- Bank and card statements: ask for the new one about once a week, or when the page marks them old.
- If nothing changed since the last run, say so in one line.

## The weekly conversation (once a week, on the weekly day in the config file)

About 10 minutes, one question at a time:
1. What changed this week that the data doesn't show? (a deal that moved, a payment promised by phone, a new fixed cost) Update the folder's files with what the owner confirms: mark changed records `updatedBy: "owner"` and keep their `source`; new invoices or deadlines get `source: "owner"` (see the files reference).
2. Deals that look stuck: still alive? next step? Never move a deal in the CRM; tell the owner what to update there.
3. Employees' reports: who answered, who didn't. If someone didn't, offer a short reminder **draft** for the owner to send.
4. Anything on the page that looks wrong? Fix the data, not the result.

End with the rebuilt page and the summary.

## Never

- Never send the summary, a reminder or anything else to anyone. The owner reads it here.
- Never create a scheduled task. Never add sources or create forms without the owner's yes.
- No financial or tax advice in the summary or the conversation.
