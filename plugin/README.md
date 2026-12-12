# No Surprises by Zarmumia

For business owners: every morning, one private page shows what needs you before it becomes a surprise: a cash gap ahead, an unpaid invoice, a deadline, a stuck deal. Built from your bank, sheets and mail. Never sends or changes anything.

A private daily dashboard for small business owners, built as a Claude plugin.

Every morning it answers one question: **what needs me today?** Money comes first. Claude interviews the owner once. Then it gathers the data already spread across bank and card statements, mail, sheets, the calendar, the CRM, the store, the team and reviews, and turns it into one private page plus a short morning summary. Every item on the page comes with a next step.

## What the owner gets

- **The 3 things that matter most today**, at the top of the page and in the morning summary. Money comes first.
- **Promised vs received:** each signed deal and each open invoice checked against the money that actually came into the bank, so money that already arrived is never counted twice.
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
- **Save as PDF** from a button on the page.
- Hebrew (right to left) and English. Works on a phone.

No CRM or accounting tool is needed. A bank statement is enough to start, and each source the owner adds makes the page sharper.

## How it works

| Step | Skill | What happens |
|---|---|---|
| 1 | `interview` | About 30–45 minutes, one question at a time: the business, money in and out, deal stages, who does what, key dates, inquiries, stock, reviews, and when to get the summary. |
| 2 | `connect-sources` | Reads each source the owner chose, read-only, and writes it into the owner's folder in a fixed format. |
| 3 | `build-dashboard` | Computes every number by the written rules, checks it against a worked example, and writes the page and the summary. |
| 4 | `refresh` | Rebuilds the page with fresh data whenever the owner says "refresh my dashboard" (the owner can schedule that in their own Claude), plus a 10-minute weekly conversation. |

`no-surprises` is the entry point: it checks what is already set up and takes the owner to the next step.

Every rule behind the numbers is written out in the build-dashboard step, with a worked example. Claude computes the numbers in code it writes during the run, not in its head, and checks them against the worked example before showing the page. The plugin itself holds no program.

## What it needs

- Claude with this plugin installed, and its ability to run code turned on (Cowork and Claude Code have it). Nothing else is needed.
- Any of these, as connectors or as exported files:
  - bank and card statements (PDF, Excel or CSV);
  - Gmail or Outlook;
  - Google Sheets or Excel;
  - Google or Outlook calendar;
  - a CRM (monday, HubSpot, Zoho and others, or an Excel export);
  - Shopify, Square or a point-of-sale export;
  - an accounting tool or its export;
  - reviews;
  - a WhatsApp chat the owner exports.

## The owner's folder

All data lives in one folder, `no-surprises`, in the owner's working folder. It holds the config file, normalized JSON files (balances, transactions, invoices, deals, inquiries, deadlines, employees, inventory, reviews, sources), and the generated page file and summary file. The full contract is in the files reference.

## Privacy

- **Your data stays with you.** Everything the plugin gathers is kept in your own folder (no-surprises) and in your own Claude account. There is no server.
- **Zarmumia receives nothing.** No data, no usage numbers, nothing. The numbers are calculated by Claude in your own conversation; nothing is sent to Zarmumia.
- **It reads and drafts. It never sends.** The plugin never changes, deletes, pays, moves, sends or approves anything in your bank, card, accounting tool, CRM, store, mail or calendar. Reminders, replies and notes are drafts, and you send them yourself. Outside your folder it creates only these, and only after a clear yes from you: a Google Sheet for a business that has none, the employees' weekly form with its answers sheet, and the private page.
- **The page is private.** It is saved as a file on your computer, or as a private page in your Claude account. It is never shared or made public.
- **Statements are not kept.** Only the transactions the numbers need are kept. Statement files, screenshots and full account numbers are not copied. Account labels show the last 4 digits at most.
- **No passwords.** The plugin never asks for passwords, codes or tokens. Access goes through the connectors you connect, or through files you provide.
- **Not financial or tax advice.** The page shows numbers and what needs attention. Decisions about money and tax are yours, with your accountant.
- **Deleting the folder deletes everything.** Delete the no-surprises folder and all the data the plugin kept is gone. Anything created after your yes lives where it was created, and you delete it there: the private page in your Claude account, and the sheet or form in your Google Drive. A scheduled refresh you set up in your own Claude is yours to remove there.
- **One outside request, by the page.** When you open the page, it loads the Heebo font from Google Fonts. None of your business data goes with that request. Without a connection, the page uses the system font.

## Limits

- It shows numbers, dates and gaps. **It does not give financial or tax advice.**
- The forecast covers only what it knows. Overdue money and dates without an amount are left out, and the page says so.
- Reviews arrive through the alert mails that platforms send to the business. Whether a platform sends them depends on the platform and on the owner's settings. When there are no such mails, the owner can paste reviews in or use another plugin.
- Without a connector, a source is only as fresh as the last file the owner uploaded. The page marks old sources.
- If the Small Business plugin is installed, some of its skills can help act on what the page finds. They are offered by name and run only when the owner asks.

## License

See the license file.

---

Built by Zarmumia.
