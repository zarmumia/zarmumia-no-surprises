---
name: build-dashboard
description: "Third step of No Surprises. Use when the owner says 'build my dashboard', 'show me my page', 'update the page', 'what needs me today', 'save the dashboard as PDF', or right after connecting sources. Computes every number from the owner's no-surprises folder by the written rules, checks them, writes a private page (dashboard.html) and a short morning summary (summary.md), then shows them to the owner."
---

# Building the page

You compute the numbers yourself, by the rules written in this skill's references. The rules are exact, and the owner relies on them for money decisions, so the way you compute matters as much as the rules.

## How the numbers are computed

- **In code, not in your head.** Write a short program, in the code tool you have in this conversation, that reads the owner's `no-surprises` folder and applies `references/calculations.md` rule by rule. Every number, date, total, match and item on the page comes from running that program. Never add up, estimate or copy numbers by reading the files in the conversation.
- **Checked against the worked example first.** Before you compute the owner's numbers, run the same program on the example in `references/worked-example.md` and compare every result with the results written there. If anything differs, the program is wrong: fix it and run again. Only when everything matches, run it on the owner's folder.
- **Checked again before showing.** Run every check in `references/checks.md` on the owner's results. Never show a page or a summary that failed a check.
- The program is a working tool for this run. Do not save it in the `no-surprises` folder, do not install anything, and do not use the network. If there is no code tool at all, tell the owner in one plain line that the page cannot be built in this place, and do not build it from mental arithmetic.

## Steps

1. Check that `no-surprises/config.json` exists. If not, go back to the interview skill.
2. Write the program and run it on the worked example. Compare every result. Fix until all match.
3. Run it on the owner's folder (today = the owner's date today). Note which records were skipped, which files could not be read, which sources are old or missing.
4. Run the checks in `references/checks.md`.
5. Write `no-surprises/dashboard.html` exactly as `references/page.md` describes (structure, order, wording, look), and `no-surprises/summary.md` in the summary format there. Both come from the program's results.
6. Tell the owner about anything skipped, unreadable, old or missing, in one plain line each, with how to fix it (connect-sources skill). Never hide it. Say in one line that the checks passed.
7. Show the page:
   - If an artifacts tool is available, ask once: "Shall I save the page as a private page in your Claude account, so you can open it from anywhere? Only you will see it." Only after a yes, publish `no-surprises/dashboard.html` as a **private** artifact (or a new version of the same one), write `"privatePage": true` and `"privatePageId": "<the artifact's id>"` in `json` in config.json, and add where to open it as the last line of the summary.
   - If `privatePage` is already true, publish a new version of the artifact in `privatePageId` without asking again.
   - If the owner says no, or there is no artifacts tool, give the file's place on the computer and tell them to open it in the browser.
8. Read `no-surprises/summary.md` to the owner as is. It already holds the 3 things that matter most and the next step for each.

## What the owner sees on the page

- At the top: the 3 things that matter most today (money first), and "promised vs received": signed deals checked against the money that came into the bank.
- Beside them: the bank balance for the next 13 weeks, with what the forecast leaves out (overdue money, dates without an amount).
- Further down: everything else by topic, then the details (who owes, what to pay, dates and renewals, inquiries, deals, team, repeating charges, stock, reviews, data quality and sources).
- Every number carries the date of its source; old data is marked.
- A **Save as PDF** button at the top saves the whole page, all details open, as a PDF (through the browser's print dialog: choose "Save as PDF").

## After

- Explain any item only from the page's numbers. When the owner asks how a number was reached, show the lines that make it up, from the program's results. No financial or tax advice.
- If the owner wants to act on an item, draft what they need (reminder, reply). They send it.
- If there is no daily refresh yet, offer it (refresh skill).
