# The calculations

Every number on the page comes from these rules, applied to the files in the owner's `no-surprises` folder (their shapes are in the no-surprises step, the files reference). The rules are exact. Do not round, guess or "improve" them.

**How to compute:** write a short program in the code tool you have (the one that runs code in this conversation or on the owner's computer) that reads the folder's files and applies these rules. Never compute the numbers in your head or by reading the files and adding them up in the conversation. Before you show anything, run the same program on the worked example (the worked-example reference) and compare every result with the results written there. Fix the program until they all match. Then run it on the owner's folder, and run the checks in the checks reference. The program is a working tool for this run only: it stays in the conversation, never in the `no-surprises` folder, and nothing is added to the computer.

If no code tool is available, say so to the owner in one plain line, and do not build the page from mental arithmetic.

## 1. General rules

- **Today** is the owner's date today, as a calendar date (year, month, day).
- **Dates** are calendar dates. "Days between A and B" is the number of whole days from A to B (B minus A). "Within N days" means the difference is N or less.
- **Weeks start on Monday.** The week of a date is the Monday on or before it.
- **Adding months** keeps the day of the month. When the target month is shorter, use its last day (31 January plus 1 month is 28 or 29 February).
- **Names are compared** in lower case, with extra spaces removed. For "the same business", also remove quotes, Hebrew geresh and gershayim, dots and commas; then the names match when one name contains the other name's first word anywhere in it (as part of a word too), and that first word has at least 3 letters.
- **Amounts "within X%"**: the difference between the two absolute amounts is at most X% of the base amount. The base is: the series' last charge (building repeating series), the deadline's amount (a deadline vs a bill), the repeating charge's amount (a bill or deadline covering it), the deal's expected fee (a payment vs a deal).
- **Times.** A value with only a date counts as midnight UTC of that date. Hours are counted from "now", which is the current time (for a fixed test date, that date at 12:00 UTC).
- **Money is shown rounded to whole units**, but calculations keep the agorot (two decimals).
- **Every number has an as-of date**: the oldest date among the sources that feed it. Nothing may look fresher than it is.

## 2. Which records count

A record counts only if its required fields are there and valid. A record that fails is skipped and reported (see the checks reference), never guessed. A file that cannot be read at all, or is not a list, is reported as unreadable. Dates must be real calendar dates written as year-month-day.

Required fields, by file:
- balances: account label, balance (a number), as-of date.
- transactions: id, date, amount (a number), currency, source (bank, card or clearing). Optional fields, when present, must be valid too.
- invoices: id, direction (owed to the business, or the business pays), party, amount, issued date, due date, paid (yes or no). The paid date, when present, is a date.
- deals: id, name, stage, created (a date or a date and time), in stage since (the same). Signed and first contact, when present, are a date or a date and time; expected payment is a date; expected fee is a number.
- inquiries: id, from, channel, received.
- deadlines: id, title, kind (tax, license, insurance, contract, report or other), date. Amount, when present, is a number; renews by itself and done are yes or no.
- employees: employee, week (year-W-week number), and the three lists closed, stuck, needs the owner.
- inventory: sku, name, on hand and sold in 28 days (numbers). Reorder point, when present, is a number.
- reviews: id, platform, rating (a number), date, replied (yes or no).
- sources: source, last update (a date, or empty), state (ok, stale, missing or error).

**Transactions** (bank, card and clearing lines):
1. Keep only lines with a valid date that is today or earlier.
2. **Remove duplicates.** Two lines are the same transaction when they have the same date, the same amount and the same payee name, AND at least one of these is true: they come from different sources (bank and card), they come from different accounts, one of them has no description, or their descriptions are the same. Keep the first. Two lines of one statement with the same date, amount and payee but different descriptions (two salaries) are both real.
3. **Card totals.** A bank line marked as a card's monthly total repeats the card's own lines. Drop it when there are card lines (source card, not totals) for that card, dated 0 to 35 days before the total. The total names its card in its card label; a card line names it in its account label. When the total names no card, any card's lines count. A total for a period without card lines stays. "Duplicates removed" counts only step 2, not dropped totals.

## 3. Cash in the bank

- **Cash** = the sum of all balances.
- **As of** = the oldest date among: the balances' dates, the bank source's date, the balances source's date.
- No balance at all: cash is "not connected", and there is no forecast.

## 4. Repeating charges

From the counted transactions (section 2), money out only:
1. Group by payee name (compared as in section 1). Skip lines with no payee.
2. Inside each payee, sort by date and split into series by amount: each charge joins the first series whose last charge is within 5% of it; otherwise it starts a new series.
3. For each series, take the gaps in days between consecutive charges. If the middle gap (the median; with an even count, the higher of the two middle ones) is under 20 days, it is frequent buying, not a repeating charge. Skip it.
4. Going back from the newest pair of consecutive charges whose amounts are within 5% of each other: a gap of 25 to 35 days means **monthly**, a gap of 360 to 370 days means **yearly**. The first pair that fits decides. No pair fits: not repeating.
5. A series that stopped is not repeating: skip it when the last charge is more than 45 days before today (monthly) or more than 400 days (yearly).
6. The charge's amount is the last charge's amount. Its next date is the last charge plus 1 month (or 12 months).

Later dates of a repeating charge are always stepped from its **last charge** (last plus 1 month, plus 2 months, and so on), so the day of the month does not drift.

## 5. What goes out (bills and money deadlines)

**A deadline is the same payment as a bill** when the bill is money the business pays (paid or not), the amounts are within 1%, and the bill's due date or paid date is within 7 days of the deadline's date.

**Outgoing items:**
- Every unpaid bill the business pays, with a valid due date, however late. Late ones are marked overdue.
- Every deadline that has an amount and a valid date, is not marked done, is not more than 30 days late, and is not the same payment as a bill. Late ones are marked overdue.

**A bill or deadline covers a repeating charge on a date** when either: the amounts are within 5%, the dates within 7 days, and the names are the same business (section 1); or the amounts are within 1% and the dates within 1 day. A covered occurrence is not counted again.

## 6. The 13-week forecast

1. Week 1 starts on the Monday of today's week. There are 13 weeks; the last day is 90 days after that Monday.
2. **In:** each open invoice (an unpaid invoice owed to the business that the bank does not show as paid, section 9) whose due date is from today to the last day goes into the week of its due date. Late invoices are not counted as coming in (they show in "owed to the business" and in the note under the chart).
3. **Out:** each outgoing item (section 5) due up to the last day goes into the week of its date. Overdue items go into week 1.
4. **Out:** each repeating charge (section 4), on each of its dates from today to the last day, unless an outgoing item covers it on that date.
5. **Balance:** start from cash (section 3). For each week in order: balance = previous balance + in − out. That is the week's closing balance.
6. **Each week keeps its lines:** every invoice, bill, deadline and repeating charge placed in it, with what it is (the party or payee), its date, its amount, its kind, and its source with that source's date. The page shows them under the week, so the owner can see exactly what makes up each week's in and out.

**Weeks of cash** (as of the cash date) = the number of the first week, counting the first week as 0, whose closing balance is zero or below. If none, the cash lasts more than 13 weeks. Without a balance there is no forecast and no weeks number.

**The forecast is complete** only when there are transactions and also bills or deadlines. Otherwise the page says what it is missing.

**What the forecast leaves out**, always said under the chart:
- **Late money:** open invoices already past due, plus signed deals that were not paid (section 9). Say the total: "not including overdue debts: X. If it comes in, the balance will be higher."
- **Dates without an amount:** deadlines (done ones included) from today to 91 days ahead that have no amount, each with its title and date and "no amount yet".
- **Old or missing spend data:** if there are no transactions, say there is no spend data yet; if there are transactions but no bills or deadlines, say it includes only repeating charges.
- **Unreadable files** among balances, transactions, invoices and deadlines: name them.

**The lowest point** is the lowest closing balance and its week. If it is not below week 1's closing, say instead that the balance does not drop below week 1's closing.

## 7. Owed to the business (aging)

For each open invoice (section 9) with a valid due date: days late = today minus the due date. Buckets: not late (0 or less), 1 to 30, 31 to 60, 61 to 90, more than 90. Invoices the bank shows as paid are not owed (section 9). **Owed total** = the sum of all buckets. List the invoices from the most days late.

## 8. To pay in the next 30 days

All outgoing items (section 5) due up to today plus 30 days (overdue included), plus repeating charges on their dates from today to today plus 30 days that are not covered. Soonest first. **To pay total** = the sum of their absolute amounts.

## 9. Promised vs received, and invoices paid in the bank

Money in = counted transactions (section 2) with a positive amount. Signed deals = deals with a valid signing date and an expected fee above zero, oldest signing first.

For each signed deal:
1. A payment fits when it was not used by another deal, its date is on or after the signing date, and its amount is within 2% of the expected fee.
2. Prefer a fitting payment whose payer is the same business as the deal (section 1). If there is none, take the first fitting payment by date, and mark the match **probable** (shown as "probably paid, the amount matches; payer: …").
3. A matched deal is **paid**. Use each payment for one deal only.
4. Not matched: the expected date is the deal's expected payment date, or signing plus 30 days when there is none. If today is more than 7 days after the expected date, the deal is **not paid** (days late = today minus the expected date). Otherwise it is **not due yet**.

**Invoices the bank shows as paid.** An invoice is often paid before the sheet or the accounting tool says so. Without this step the same money would be counted twice: once in the bank balance, and again as money coming in. So each unpaid invoice owed to the business, oldest due date first, is checked against the money in:
1. A payment fits when it was not used by another invoice, its date is on or after the invoice's issued date (any date, when there is no issued date), and its amount is within 2% of the invoice's amount.
2. Prefer a fitting payment whose payer is the same business as the invoice's party (section 1). If there is none, take the first fitting payment by date, and mark the match **probable** (shown as "probably paid, the amount matches; payer: …").
3. A matched invoice is **paid in the bank**: it is not an open invoice, so it is not counted as money coming in, not owed and not late. The page lists it with the payment's date, amount and payer, and the next step: mark it as paid in its source. As of the money-in date.
4. Every other unpaid invoice owed to the business is an **open invoice**.
5. Invoices and deals are matched separately: one payment can be both a deal's payment and the payment of that deal's invoice, because it is the same money. Inside invoices, each payment is used for one invoice only.

## 10. Deals

Stages, their labels, stuck limits (days) and probabilities come from the config file.
- **Funnel:** how many deals are in each configured stage. Deals in a stage that is not configured are counted and reported in data quality.
- **Stuck:** a deal whose days in its stage (today minus the date it entered the stage) are more than that stage's limit. Order: most days over the limit first.
- **Expected income** = the sum over deals of expected fee × the stage's probability (0 when the stage has none), **leaving out deals already paid** (section 9). Round to a whole number. The page shows how each deal adds up.
- **Answered in time:** of the deals created in the last 7 days (setting `responseWindowDays`), the share whose first contact came within 24 hours of creation (setting `inquiryHours` under `thresholds`). No deals in the window: no number.
- **Signed this week:** deals signed in the last 7 days.
- **Complete records:** the share of deals with owner, source and expected fee all filled in (setting `requiredDealFields`), and, for each missing field, how many and at whom.

## 11. Dates and renewals

Deadlines not marked done, from 30 days ago up to 30 days ahead, soonest first. Before today they are marked missed. A deadline that renews by itself gets a "decide by" date: 14 days before its date.

## 12. Inquiries, team, stock, reviews

- **Inquiries waiting:** no answer yet, and whole hours since received are 24 or more (setting `inquiryHours` under `thresholds`). Longest waiting first. More than 72 hours is urgent.
- **Team, the report week:** the newest week that has a report and is no later than this week and no earlier than the week of 14 days ago; if none, this week. From that week's reports: what is stuck, what needs the owner, and which employees in `employees` in the config file sent no report.
- **Stock running out:** on hand below the reorder point, or, with no reorder point, below a week of sales (sold in 28 days divided by 4). **Not selling:** not running out, on hand above zero, nothing sold in 28 days.
- **Reviews:** waiting for a reply = not replied, newest first. Average = the ratings of the last 90 days, one decimal.

## 13. Sources and how old they are

For each source in the sources file: age = today minus its last update. Limits in days: bank, card, clearing and transactions 10; sheet, Google Sheets and Excel 14; anything else 7 (the owner can change them with `staleDays`). Older than the limit: **old**. No date: **no data**. A source marked error stays an error. Skipped records and unreadable files are added as error sources, with a note.

**Area dates.** Each area's as-of date is the oldest of the sources that feed it, and it is marked old when that source is old:
- invoices and bills: accounting, sheet, Google Sheets, Excel, invoices, mail;
- dates and renewals: calendar, deadlines;
- inquiries: mail, Outlook, WhatsApp, inquiries;
- deals: CRM, sheet, Google Sheets, Excel, deals;
- team: employees; stock: store, inventory; reviews: reviews.

**Money in** (for promised vs received) is as of the oldest of bank, transactions and clearing, or the cash date when none of them has a date.

## 14. What needs the owner (the items)

Settings, with their defaults: weeks-of-cash warning 4, inquiry hours 24, late invoice 30 days, deadline window 14 days, payments window 7 days, new repeating charge 60 days. Each item has a topic, an urgency (urgent or soon), a title, a detail, a next step and an as-of date. Wording for both languages is in the page reference.

**Money** (only one of the first three):
- Cash below zero: **already below zero** (urgent).
- Otherwise weeks of cash under the warning: **cash lasts about N weeks** (urgent), with the week it goes below zero.
- Otherwise a week with a closing below zero: **goes below zero in the week of …** (urgent), with that week's closing.
- Otherwise, when the forecast is complete, all clear: "cash stays above zero for the next 13 weeks".
- **Signed, money not in** (urgent): each not-paid deal from section 9, when both deals and transactions are connected. As of the money-in date.
- **Late invoice** (soon): each open invoice more than 30 days late. As of its source's date.
- **To pay** (soon; urgent when overdue): each bill or money deadline due within 7 days (overdue included). Repeating charges are expected and never become an item, but they do stop the "no payments" all clear.
- **New repeating charge** (soon): a repeating charge whose payee first appeared in the last 60 days, when the transactions go back at least 30 days before that first charge.

**Dates:** deadlines from the dates list (section 11, so missed ones up to 30 days back) whose date is within 14 days, except one that is a bill (section 5) or that already shows as a payment due within 7 days.
- Missed: **was due …, done?** (urgent), with how many days ago, and the amount when there is one. The next step says that if it was done, the owner tells Claude and it is marked done.
- 3 days or less: urgent; otherwise soon.
- **Renews by itself** (soon): its decide-by date is within 7 days or already passed, and its own date is more than 14 days away.

**Inquiries:** each waiting inquiry (urgent after 72 hours, otherwise soon). **Deals:** each stuck deal (soon). **Team:** each "needs you" line, and one item naming everyone who did not report (soon). **Stock:** each item running out (soon). The new repeating charge item is also soon, and its as-of date is the date of the source of its last charge. **Reviews:** one item when any wait, urgent when one of them has 2 stars or less; its detail counts those with 3 stars or less.

**Sources:** each source that is old, has no data, or has an error, as an item of its own (soon). Sources never enter the top 3.

**All clear lines.** Each line has a topic and an as-of date, and is written only when its condition holds:
- cash: the forecast is complete and there is no cash item (date: cash). Topic cash.
- signed deals: deals and transactions are connected and no deal is not paid (date: money in). Topic signed deals.
- late invoices: invoices are connected and no open invoice is more than 30 days late (date: invoices area). Topic late invoices.
- payments: invoices or deadlines are connected and nothing is due within 7 days, repeating charges included (date: invoices area). Topic payments.
- dates: deadlines are connected, no deadline in the dates list is within 14 days (missed ones, bills and payments included), and no renewal item (date: dates area). Topic dates.
- inquiries, deals, team, stock, reviews: the file is connected and the area has no item (date: that area's date). For team: nobody needs the owner and nobody is missing.
- sources: there are sources and none is old, missing or an error.

The item topics are: cash (below zero, weeks of cash, below-zero week), signed deals, late invoices, payments (to pay), repeating charges, dates (date, missed date, renewal), inquiries, deals, team, stock, reviews, sources. An all clear line is hidden when an item has the same topic, and when its as-of date is the last update of a source that is old.

**Order of the list:** by area (money, dates, inquiries, deals, team, stock, reviews, sources), urgent before soon inside each area, keeping the order above.

**The top 3:** from all items except sources, urgent first, then by area in the same order, keeping the list's order for ties. The other items are "and N more", grouped by area.
