# Checks before showing the page

Run all of these with the same program that computed the numbers, every time, before the owner sees the page or the summary. If a check fails, find the cause and fix the program or the data, then run everything again. Never show a page that failed a check. If you cannot fix it, show the page with a clear line at the top saying which number could not be checked and why.

## 1. The worked example matches

The program gives exactly the results in the worked-example reference: the forecast table, weeks of cash, the totals, the matches, the items and their order, and the top 3. One difference means the program is wrong.

## 2. The sums add up

- The forecast: for every week, closing = the previous closing (or cash, for week 1) + in − out. The last closing = cash + all in − all out.
- Every week's in and out equal the sum of the items placed in that week, and the lines shown under the week are exactly those items. Each item is in exactly one week.
- The owed total equals the sum of its buckets, and the sum of the invoices listed.
- The to-pay total equals the sum of the lines listed under it.
- Expected income equals the sum of the deal-by-deal lines shown under "how it is worked out".
- The "not including overdue debts" amount equals late invoices plus not-paid signed deals.
- The items add up: on the page, the top 3 plus "N more things" equals all items (sources included); in the summary, the top 3 plus "and N more" equals all items except sources.

## 3. Nothing is counted twice

- No transaction appears twice after removing duplicates and card totals. Report how many duplicates were removed.
- A deadline that is the same payment as a bill is counted once, as the bill.
- A repeating charge covered by a bill or deadline on that date is not added again.
- Each incoming payment matches one signed deal at most, and one invoice at most.
- An invoice the bank shows as paid is not counted as money coming in, is not owed and is not late. The money is counted once, in the bank balance.
- A paid deal is not in expected income and is not "not paid".
- A late invoice is not counted as money coming in the forecast.

## 4. Every number has a source and a date

- Every figure at the top, every panel and every item shows its as-of date, or says plainly that it has none.
- Data older than its limit is marked old on the page and in the summary. An all clear from old data is not shown.
- Every connected source appears in the sources table with its date and state. Skipped records and unreadable files are named.
- Nothing missing is hidden: a topic that is not connected says so, with one line on how to connect it.

## 5. Privacy

- No full account, card or ID number appears anywhere on the page or in the summary (the last 4 digits at most).
- No statement, screenshot or raw mail text is kept in the folder.
- The page sends no data anywhere. Its only outside request is the Heebo font.

Tell the owner in one line that the checks passed, or what did not pass.
