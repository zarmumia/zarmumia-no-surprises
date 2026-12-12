---
name: build-dashboard
description: "Third step of No Surprises. Use when the owner says 'build my dashboard', 'show me my page', 'update the page', 'what needs me today', 'save the dashboard as PDF', or right after connecting sources. Computes every number from the owner's no-surprises folder by the written rules, checks them, writes a private page (the page file) and a short morning summary (the summary file), then shows them to the owner."
---

# Building the page

You compute the numbers yourself, by the rules written in this step's references. The rules are exact, and the owner relies on them for money decisions, so the way you compute matters as much as the rules.

## How the numbers are computed

- **In code, not in your head.** Write a short program, in the code tool you have in this conversation, that reads the owner's `no-surprises` folder and applies the calculations reference rule by rule. Every number, date, total, match and item on the page comes from running that program. Never add up, estimate or copy numbers by reading the files in the conversation.
- **Checked against the worked example first.** Before you compute the owner's numbers, run the same program on the example in the worked-example reference and compare every result with the results written there. If anything differs, the program is wrong: fix it and run again. Only when everything matches, run it on the owner's folder.
- **Checked again before showing.** Run every check in the checks reference on the owner's results. Never show a page or a summary that failed a check.
- The program is a working tool for this run. Do not save it in the `no-surprises` folder, add nothing to the computer, and send nothing anywhere. If there is no code tool at all, tell the owner in one plain line that the page cannot be built in this place, and do not build it from mental arithmetic.

## Steps

1. Check that the config file in the no-surprises folder exists. If not, go back to the interview step.
2. Write the program and run it on the worked example. Compare every result. Fix until all match.
3. Run it on the owner's folder (today = the owner's date today). Note which records were skipped, which files could not be read, which sources are old or missing.
4. Run the checks in the checks reference.
5. Write the page file in the no-surprises folder exactly as the page reference describes (structure, order, wording, look), and the summary file in the no-surprises folder in the summary format there. Both come from the program's results.
6. Tell the owner about anything skipped, unreadable, old or missing, in one plain line each, with how to fix it (the connect-sources step). Never hide it. Say in one line that the checks passed.
7. Show the page:
   - Ask once: "Shall I save the page as a private page in your Claude account, so you can open it from anywhere? Only you will see it." After a yes, save it as a private page in the owner's Claude account (or a new version of the same page), write `"privatePage": true` and the page's id as `privatePageId` in the config file, and add where to open it as the last line of the summary.
   - If `privatePage` is already true, save a new version of the same private page without asking again.
   - If the owner says no, or a private page cannot be saved here, tell them where the page file is on their computer, to open it there.
8. Read the summary file in the no-surprises folder to the owner as is. It already holds the 3 things that matter most and the next step for each.

## What the owner sees on the page

- At the top: the 3 things that matter most today (money first), and "promised vs received": signed deals checked against the money that came into the bank.
- Beside them: the bank balance for the next 13 weeks, with what the forecast leaves out (overdue money, dates without an amount). Each week opens to show exactly which invoices, bills and charges make it up, with their source and date.
- Invoices the bank already shows as paid are not counted again as money coming in; they are listed under "owed to me" with the payment, to mark as paid.
- Further down: everything else by topic, then the details (who owes, what to pay, dates and renewals, inquiries, deals, team, repeating charges, stock, reviews, data quality and sources).
- Every number carries the date of its source; old data is marked.
- A **Save as PDF** button at the top saves the whole page, all details open, as a PDF.

## After

- Explain any item only from the page's numbers. When the owner asks how a number was reached, show the lines that make it up, from the program's results. No financial or tax advice.
- If the owner wants to act on an item, draft what they need (reminder, reply). They send it.
- If there is no daily refresh yet, offer it (the refresh step).
