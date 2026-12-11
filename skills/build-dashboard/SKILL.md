---
name: build-dashboard
description: Third step of No Surprises. Use when the owner says "build my dashboard", "show me my page", "update the page", "what needs me today", "download the dashboard as PDF", or right after connecting sources. Runs the plugin's engine on the owner's no-surprises folder, which writes a private page (dashboard.html) and a short morning summary (summary.md), then shows them to the owner.
---

# Building the page

The numbers are computed by the plugin's engine, never by hand in the conversation. The engine only reads the owner's `no-surprises` folder and writes two files into it. It does not use the network.

## Steps

1. Check that `no-surprises/config.json` exists. If not, go back to the interview skill.
2. Run the plugin's engine on the owner's folder, exactly as `references/run-engine.md` describes. Once the page is saved as a private page, run it again with the page's address, as that file says, so the summary ends with it.
   If the JavaScript runtime is missing, tell the owner in plain words that the page needs one free program, offer to walk them through installing it step by step (download the official installer for their computer, open it, accept the defaults, then ask Claude to build the page again), and stop; do not compute the numbers yourself instead.
3. The command prints one JSON line: `exceptions` (how many items), `stale` (old sources), `missing`, `invalid` (records skipped per file), `errors` (files that could not be read). Tell the owner about anything in `stale`, `invalid` or `errors` in one plain line each, with how to fix it (connect-sources skill). Never hide it.
4. Show the page:
   - If an artifacts tool is available, ask once: "Shall I save the page as a private page in your Claude account, so you can open it from anywhere? Only you will see it." Only after a yes, publish `no-surprises/dashboard.html` as a **private** artifact (or a new version of the same one), write `"privatePage": true` and `"privatePageId": "<the artifact's id>"` in `config.json`, and run step 2 again with the page's address, so the summary points to it. Never share it or make it public.
   - If `privatePage` is already true, publish a new version of the artifact in `privatePageId` without asking again.
   - If the owner says no, or there is no artifacts tool, give the file path and tell them to open it in the browser.
5. Read `no-surprises/summary.md` to the owner as is. It already holds the 3 things that matter most and the next step for each.

## What the owner sees on the page

- At the top: the 3 things that matter most today (money first), and "promised vs received": signed deals checked against the money that came into the bank.
- Beside them: the bank balance for the next 13 weeks, with what the forecast leaves out (overdue money, dates without an amount).
- Further down: everything else by topic, then the details (who owes, what to pay, next 30 days, inquiries, deals, team, repeating charges, stock, reviews, data quality and sources).
- Every number carries the date of its source; old data is marked.
- A **Download PDF** button at the top saves the whole page, all details open, as a PDF (through the browser's print dialog: choose "Save as PDF").

## After

- Explain any item only from the page's numbers. No financial or tax advice.
- If the owner wants to act on an item, draft what they need (reminder, reply). They send it.
- If there is no daily refresh yet, offer it (refresh skill).
