# The owner's folder: `no-surprises/`

Skills write these files. The build-dashboard skill reads them, computes the numbers by its written rules, and writes `dashboard.html` and `summary.md`. Nothing here is sent anywhere.

Every data file is a JSON list. A file that does not exist means "not connected yet" and the page says so. An empty list means "connected, nothing there". Write dates as `YYYY-MM-DD`. Amounts are numbers, not strings (`-1234.5`, not `"₪1,234.50-"`). Records that do not match are skipped and listed on the page under data quality, so check before writing.

Never write full account numbers, ID numbers, card numbers or passwords into any file. Customer names are fine where the owner needs them (who owes money, who is waiting for an answer).

## config.json (object)

| Field | Meaning |
|---|---|
| `language` | `"he"` or `"en"` |
| `currency` | ISO code, for example `"ILS"`, `"USD"` |
| `businessName` | shown at the top of the page |
| `stages` | list of `{name, label, stuckDays?, probability?}` in order. `name` is the stage key used in `deals.json`; `stuckDays` = days in that stage before it counts as stuck; `probability` = chance a deal in that stage pays (0–1) |
| `employees` | list of employee names expected to send the weekly report |
| `thresholds` | optional: `runwayWeeksWarn` (4), `inquiryHours` (24), `overdueDays` (30), `deadlineDays` (14), `payablesDays` (7), `graceDays` (7), `newRecurringDays` (60) |
| `responseWindowDays` | optional, default 7: the deals created in this many days are used for the response rate (answered within `inquiryHours` under `thresholds`) |
| `staleDays` | optional, per source key: days before data counts as old. Defaults: bank/card/clearing/transactions 10, sheet/google-sheets/excel 14, others 7 |
| `sourceLabels` | optional, per source key: the owner's own name for it ("Leumi", "Isracard") |
| `sources` | list of source keys the owner chose in the interview, for example `["bank","card","gmail","calendar","sheet"]` |
| `requiredDealFields` | optional, default `["owner","source","expected_fee"]` |
| `privatePage` | true once the owner agreed to keep the page as a private artifact |
| `privatePageId` | the id of that artifact, so every refresh publishes a new version of the same page |
| `morningTime`, `daysOff`, `weeklyDay` | when the daily refresh runs, which days it skips, and the day of the weekly conversation |
| `sheetId`, `sheetMapping`, `fileMappings` | the business sheet, and how its columns or exported files map to these files |

## Data files

| File | Each record |
|---|---|
| `balances.json` | `{accountLabel, balance, asOf}`: the balance printed on the latest statement or shown by the accounting tool |
| `transactions.json` | `{id, date, amount (+in, −out), currency, source: "bank"\|"card"\|"clearing", counterparty, description, accountLabel, cardTotal?, cardLabel?}`. `cardTotal: true` marks the bank line that is a card's monthly total; `cardLabel` names which card |
| `invoices.json` | `{id, direction: "receivable"\|"payable", party, amount, issued, due, paid: true\|false, paidDate?, source}` |
| `deals.json` | `{id, name, stage, owner, source, created_at, first_contact_at?, stage_since, signed_at?, expected_fee?, expected_payment_date?}` (dates may be full timestamps). `expected_fee` is the amount the client will actually pay, **VAT included**, so it can be matched to the money that comes in. If the CRM holds the amount before VAT, add VAT when writing it and tell the owner. |
| `inquiries.json` | `{id, from, channel, received_at (timestamp), answered_at?, summary}` |
| `deadlines.json` | `{id, title, kind: "tax"\|"license"\|"insurance"\|"contract"\|"report"\|"other", due, autoRenews?, amount?, source, done?}`. A missed deadline stays on the page for 30 days and asks "Done?". When the owner says it was done, set `done: true`. |
| `employees.json` | `{employee, week: "year-W-week, like 2026-W50", closed: [], stuck: [], needsOwner: []}` |
| `inventory.json` | `{sku, name, onHand, sold28d, reorderPoint?}` |
| `reviews.json` | `{id, platform, rating, text, date, replied: true\|false, reviewRef?}` |
| `sources.json` | `{source, lastUpdated: "YYYY-MM-DD"\|null, status: "ok"\|"stale"\|"missing"\|"error", note?}`, one per source |

## Rules for writing

- **Replace, don't append blindly.** When a source is read again, replace that source's records (match by `source` / `id`) so nothing is counted twice. The calculation also removes transactions with the same date, amount and counterparty, so the same charge from the bank statement and the card statement counts once.
- **`lastUpdated` is the date of the data, not of the reading.** A statement that ends on 30/11 is `lastUpdated: "2026-11-30"` even if read today. The exception is sources that are a stream of events, where quiet days are normal: mail, calendar, reviews, the employees' form and WhatsApp. For those, `lastUpdated` is the date they were last checked.
- **Merge, don't wipe.** Records are merged by `id`. A new bank or card statement replaces only the transactions of the same `accountLabel` inside the dates that statement covers; older history stays, because repeating charges are found from it.
- **`source` keeps its meaning.** In `deals.json` it is the lead source; in other files it names where the record came from. Records the owner gives in the conversation get `updatedBy: "owner"`; new invoices or deadlines from the owner get `source: "owner"`, with an `owner` row in `sources.json` dated the day of the conversation.
- **Ids** must be stable between readings: use the source's own id or reference number; otherwise `<source>-<date>-<amount>-<n>`.
- **Statements:** after writing, compare the sum of the month's transactions with the statement's own printed totals. If they differ, say so to the owner and write a note in `sources.json`.
