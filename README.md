# No Surprises by Zarmumia

Know what needs you every morning, before it becomes a surprise. Your bank, sheets and mail, plus your CRM if you have one, on one private page. Money first. Read-only.

A private daily dashboard for small business owners, built as a Claude plugin.

Every morning it answers one question: **what needs me today?** Money comes first. Claude interviews the owner once. Then it gathers the data already spread across bank and card statements, mail, sheets, the calendar, the CRM, the store, the team and reviews, and turns it into one private page plus a short morning summary. Every item on the page comes with a next step.

## What the owner gets

- **The 3 things that matter most today**, at the top of the page and in the morning summary. Money comes first.
- **Promised vs received:** each signed deal checked against the money that actually came into the bank.
- **The bank balance for the next 13 weeks.** It includes what the business owes (bills, VAT, insurance) and repeating charges, and says plainly what it leaves out: overdue money, and dates that have no amount yet.
- Below that, everything else by topic:
  - who owes the business, and what the business owes;
  - dates in the next 30 days;
  - inquiries waiting for an answer;
  - deals stuck at a stage, with the person responsible;
  - the team's weekly reports;
  - repeating charges;
  - stock running out;
  - reviews waiting for a reply;
  - data quality.
- **Every number shows its source and date.** Old or broken sources are marked, never hidden.
- **Download as PDF** from a button on the page.
- Hebrew (right to left) and English. Works on a phone.

No CRM or accounting tool is needed. A bank statement is enough to start, and each source the owner adds makes the page sharper.

## How it works

| Step | Skill | What happens |
|---|---|---|
| 1 | `interview` | About 30–45 minutes, one question at a time: the business, money in and out, deal stages, who does what, key dates, inquiries, stock, reviews, and when to get the summary. |
| 2 | `connect-sources` | Reads each source the owner chose, read-only, and writes it into the owner's folder in a fixed format. |
| 3 | `build-dashboard` | Runs the plugin's engine, which computes every number and writes the page and the summary. |
| 4 | `refresh` | A daily refresh the owner approves, plus a 10-minute weekly conversation. |

`no-surprises` is the entry point: it checks what is already set up and takes the owner to the next step.

The numbers come from a small engine (the engine folder: it runs on the free JavaScript runtime, version 18 or later, with no dependencies and its own tests). Claude does not calculate them in the conversation. The engine reads only the owner's folder, writes only the page and the summary, and never uses the network.

## What it needs

- Claude with this plugin installed. Usually there is nothing else to install: Cowork and Claude's code environment already include the JavaScript runtime the engine needs. If it is missing on your computer, Claude stops, tells you, and walks you through installing it, step by step. It is free, takes a few minutes, and is done once.
- Any of these, as connectors or as exported files:
  - bank and card statements (PDF, Excel or CSV);
  - Gmail or Outlook;
  - Google Sheets or Excel;
  - Google or Outlook calendar;
  - a CRM (monday.com, HubSpot, Zoho and others, or an Excel export);
  - Shopify, Square or a point-of-sale export;
  - an accounting tool or its export;
  - reviews;
  - a WhatsApp chat the owner exports.

## The owner's folder

All data lives in one folder, `no-surprises`, in the owner's working folder. It holds `config.json`, normalized JSON files (balances, transactions, invoices, deals, inquiries, deadlines, employees, inventory, reviews, sources), and the generated `dashboard.html` and `summary.md`. The full contract is in `skills/no-surprises/references/files.md`.

## Privacy

- **Your data stays with you.** Everything the plugin gathers is kept in your own folder (no-surprises) and in your own Claude account. There is no server.
- **Zarmumia receives nothing.** No data, no usage numbers, nothing. The engine that computes the numbers runs on your computer and makes no network requests at all.
- **It reads and drafts. It never sends.** The plugin never changes, deletes, pays, moves, sends or approves anything in your bank, card, accounting tool, CRM, store, mail or calendar. Reminders, replies and notes are drafts, and you send them yourself. Outside your folder it creates only these, and only after a clear yes from you: a Google Sheet for a business that has none, the employees' weekly form with its answers sheet, the daily scheduled refresh, and the private page.
- **The page is private.** It is saved as a file on your computer, or as a private page in your Claude account. It is never shared or made public.
- **Statements are not kept.** Only the transactions the numbers need are kept. Statement files, screenshots and full account numbers are not copied. Account labels show the last 4 digits at most.
- **No passwords.** The plugin never asks for passwords, codes or tokens. Access goes through the connectors you connect, or through files you provide.
- **Not financial or tax advice.** The page shows numbers and what needs attention. Decisions about money and tax are yours, with your accountant.
- **Deleting the folder deletes everything.** Delete the no-surprises folder and all the data the plugin kept is gone. Anything created after your yes lives where it was created, and you delete it there: the private page in your Claude account, the scheduled refresh, and the sheet or form in your Google Drive.
- **One outside request, by the page.** When you open the page, it loads the Heebo font from Google Fonts. None of your business data goes with that request. Without a connection, the page uses the system font.

## Limits

- It shows numbers, dates and gaps. **It does not give financial or tax advice.**
- The forecast covers only what it knows. Overdue money and dates without an amount are left out, and the page says so.
- Reviews arrive through the alert mails that platforms send to the business. Whether a platform sends them depends on the platform and on the owner's settings. When there are no such mails, the owner can paste reviews in or use another plugin.
- Without a connector, a source is only as fresh as the last file the owner uploaded. The page marks old sources.
- If the Small Business plugin is installed, some of its skills can help act on what the page finds. They are offered by name and run only when the owner asks.

## License

See `LICENSE`.

---

Built by Zarmumia.
