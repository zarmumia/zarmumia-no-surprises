# Accounting, invoicing and payments

Accounting tools give the best invoices data: who owes, who is owed, what was paid.

Use read and report tools only. Never create, send, void, approve or pay invoices or bills, and never reconcile or categorize anything.

## Xero, QuickBooks, Zoho Books (when a connector is available)

- Every invoice record gets `source: "accounting"` (or `"sheet"`/`"excel"` when it came from a file), so the page can show its date.
- Unpaid customer invoices → `invoices.json` with `direction: "receivable"`; unpaid bills → `direction: "payable"`. Include invoices paid in the last 60 days with `paid: true` and `paidDate` (they show what came in).
- Bank balances, if the tool shows them, → `balances.json` with the tool's as-of date.

## Stripe, PayPal, Square payments

- Payouts to the bank → `transactions.json` as `source: "clearing"`, positive.
- Fees → negative clearing transactions, `counterparty` the provider.

## Israeli invoicing tools (Green Invoice/Morning, iCount, Rivhit, others) and anything without a connector

Ask for an export of open documents (customer invoices not yet paid, with due dates) and of supplier bills, as Excel or CSV, and follow `excel.md`.

`sources.json`: `{source: "accounting", lastUpdated: <date of the data>, status: "ok"}`.
