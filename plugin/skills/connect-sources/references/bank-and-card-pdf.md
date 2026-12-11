# Bank and card statements (PDF, Excel, CSV, photo)

Most small businesses can give a statement even without any connector. This is the default money source.

## Getting it

Ask the owner to save, from the bank or card site or app, the statement for the **last 3 months** (8 weeks minimum: the weekly outflow average uses 56 days) and upload it here, or save it in the working folder. Excel or CSV is easier to read than PDF; PDF and a clear photo also work. Ask for one per account and card.

## Reading it

- Hebrew statements: dates are the day, month and year with slashes between them, or day, month and two-digit year with dots between them; amounts look like `1,234.50`, `-1,234.50`, `1,234.50-` (minus at the end), `(1,234.50)`, often with `₪` or `ש"ח`. Separate debit and credit columns (חובה/זכות) are common: debit is money out (negative), credit is money in (positive). Card statements list charges as positive numbers: they are money **out**, so write them negative.
- Text from PDFs can come out right-to-left or with invisible direction marks. Read row by row; if a row is unclear, ask the owner rather than guess.
- Installment payments (תשלומים) on a card: write only the installment charged in this statement, with the description noting "installment 3 of 12".
- Foreign currency charges: use the amount charged in the account currency.

## Writing

- the transactions file: one record per row: `{id, date, amount, currency, source: "bank"|"card"|"clearing", counterparty, description, accountLabel}`. `counterparty` is the clean name ("Wix", "Rent", "Cohen Ltd"), `description` the statement text. Keep each row's own description: two real payments with the same date, amount and payee (two salaries) count as two only when their descriptions differ. `accountLabel` uses the owner's label and the last 4 digits at most ("Leumi 1234", "Visa 4417").
- The card's monthly total also appears in the bank statement as one line ("ישראכרט", "ויזה כאל", "מקס", "אמריקן אקספרס"). Write it with `cardTotal: true` and `cardLabel` = that card's `accountLabel` ("Isracard 1111"). When the card's own lines for the period the total pays for (the 35 days before it) are also in the transactions file, the calculation leaves the total out, so money out is not counted twice. Periods without card detail keep the total.
- the balances file: the closing balance printed on the latest bank statement, with its date as `asOf`.
- the sources file: `{source: "bank", lastUpdated: <last date the statement covers>, status: "ok"}`; the same for `card`.

## Checking (required)

Compare with the statement's **own printed totals**, not by sampling a few rows:
- Bank: opening balance + sum of transactions = closing balance.
- Card: sum of this statement's charges = the total to be debited.
If it doesn't match, find the missing or doubled rows. If it still doesn't match, tell the owner the difference and write it in the source's `note`. Never adjust a number to make it match.

## After

Delete nothing of the owner's, but do not copy the statement file into the no-surprises folder. Tell the owner: "I kept only the transactions; your statement file stays where you put it."
