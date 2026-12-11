# The owner's folder: no-surprises

The steps write these files. The build-dashboard step reads them, computes the numbers by its written rules, and writes the page file and the summary file. Nothing here is sent anywhere.

| File | What it holds |
|---|---|
| config | One object, the settings. See the config fields below. |
| balances | `{accountLabel, balance, asOf}`: the balance printed on the latest statement or shown by the accounting tool. |
| transactions | `{id, date, amount (+in, −out), currency, source: "bank", "card" or "clearing", counterparty, description, accountLabel, cardTotal?, cardLabel?}`. `cardTotal: true` marks the bank line that is a card's monthly total; `cardLabel` names which card. |
| invoices | `{id, direction: "receivable" or "payable", party, amount, issued, due, paid: true or false, paidDate?, source}` |
| deals | `{id, name, stage, owner, source, created_at, first_contact_at?, stage_since, signed_at?, expected_fee?, expected_payment_date?}` (dates may be full timestamps). `expected_fee` is the amount the client will actually pay, **VAT included**, so it can be matched to the money that comes in. If the CRM holds the amount before VAT, add VAT when writing it and tell the owner. |
| inquiries | `{id, from, channel, received_at (timestamp), answered_at?, summary}` |
| deadlines | `{id, title, kind: "tax", "license", "insurance", "contract", "report" or "other", due, autoRenews?, amount?, source, done?}`. A missed deadline stays on the page for 30 days and asks "Done?". When the owner says it was done, set `done: true`. |
| employees | `{employee, week, closed: [], stuck: [], needsOwner: []}`. The week is written as the year, a capital W and the week number, like 2026-W50. |
| inventory | `{sku, name, onHand, sold28d, reorderPoint?}` |
| reviews | `{id, platform, rating, text, date, replied: true or false, reviewRef?}` |
| sources | `{source, lastUpdated: "YYYY-MM-DD" or null, status: "ok", "stale", "missing" or "error", note?}`, one per source. |
| page | The private page, written by the build-dashboard step. |
| summary | The short morning summary, written by the build-dashboard step. |

Each data file is a JSON file named after it, the page is an HTML file, and the summary and the references are Markdown files.

Every data file is a list. A file that does not exist means "not connected yet" and the page says so. An empty list means "connected, nothing there". Write dates as `YYYY-MM-DD`. Amounts are numbers, not strings (`-1234.5`, not `"₪1,234.50-"`). Records that do not match are skipped and listed on the page under data quality, so check before writing.

Never write full account numbers, ID numbers, card numbers or passwords into any file. Customer names are fine where the owner needs them (who owes money, who is waiting for an answer).

## The config fields

| Field | Meaning |
|---|---|
| `language` | `"he"` or `"en"` |
| `currency` | ISO code, for example `"ILS"`, `"USD"` |
| `businessName` | shown at the top of the page |
| `stages` | list of `{name, label, stuckDays?, probability?}` in order. `name` is the stage key used in the deals file; `stuckDays` = days in that stage before it counts as stuck; `probability` = chance a deal in that stage pays (0–1) |
| `employees` | list of employee names expected to send the weekly report |
| `thresholds` | optional: `runwayWeeksWarn` (4), `inquiryHours` (24), `overdueDays` (30), `deadlineDays` (14), `payablesDays` (7), `graceDays` (7), `newRecurringDays` (60) |
| `responseWindowDays` | optional, default 7: the deals created in this many days are used for the response rate (answered within the inquiry hours setting) |
| `staleDays` | optional, per source key: days before data counts as old. Defaults: bank, card, clearing and transactions 10; sheet, google-sheets and excel 14; others 7 |
| `sourceLabels` | optional, per source key: the owner's own name for it ("Leumi", "Isracard") |
| `sources` | list of source keys the owner chose in the interview, for example `["bank","card","gmail","calendar","sheet"]` |
| `requiredDealFields` | optional, default `["owner","source","expected_fee"]` |
| `privatePage` | true once the owner agreed to keep the page as a private page in their Claude account |
| `privatePageId` | the id of that private page, so every refresh saves a new version of the same page |
| `morningTime`, `daysOff`, `weeklyDay` | the owner's morning time, the days off, and the day of the weekly conversation |
| `sheetId`, `sheetMapping`, `fileMappings` | the business sheet, and how its columns or exported files map to these files |

## Rules for writing

- **Replace, don't append blindly.** When a source is read again, replace that source's records (match by `source` and `id`) so nothing is counted twice. The calculation also removes transactions with the same date, amount and counterparty, so the same charge from the bank statement and the card statement counts once.
- **`lastUpdated` is the date of the data, not of the reading.** A statement that ends on 30 November is `lastUpdated: "2026-11-30"` even if read today. The exception is sources that are a stream of events, where quiet days are normal: mail, calendar, reviews, the employees' form and WhatsApp. For those, `lastUpdated` is the date they were last checked.
- **Merge, don't wipe.** Records are merged by `id`. A new bank or card statement replaces only the transactions of the same `accountLabel` inside the dates that statement covers; older history stays, because repeating charges are found from it.
- **`source` keeps its meaning.** In the deals file it is the lead source; in other files it names where the record came from. Records the owner gives in the conversation get `updatedBy: "owner"`; new invoices or deadlines from the owner get `source: "owner"`, with an `owner` row in the sources file dated the day of the conversation.
- **Ids** must be stable between readings: use the source's own id or reference number; otherwise the source, the date, the amount and a running number, joined by dashes.
- **Statements:** after writing, compare the sum of the month's transactions with the statement's own printed totals. If they differ, say so to the owner and write a note in the sources file.
