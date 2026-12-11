# Google Sheets

Many businesses keep invoices, income, expenses or deals in a sheet.

Use the Google Sheets connector's **read** tools (get spreadsheet, get values). Write to a sheet only if it is the business sheet this plugin created with the owner's approval, and only into its own tabs (the weekly answers).

## Reading

1. Ask which sheet it is (its name, or where to open it) and which tab holds what.
2. Read the header row. Map columns to the folder's fields; show the owner the mapping in one short table and ask them to confirm before writing ("'סכום' → amount, 'תאריך פירעון' → due, 'שולם?' → paid").
3. Read the rows. Convert dates to `YYYY-MM-DD`, amounts to numbers (see the bank-and-card-pdf reference for formats), yes-or-no columns to `true` or `false`.
4. Rows missing a required field: skip them and count them; report "4 rows skipped: no due date" in the source note, and tell the owner which rows.
5. Save the mapping in the config file under `sheetMapping`, so the next refresh needs no questions.

## Freshness

`lastUpdated` is the latest date found in the data (or the sheet's last edit date if the connector provides it). A sheet untouched for 14 days shows as old on the page.

## The business sheet (only for a business without one)

Created only after the owner says yes in the interview. Tabs: `Invoices` (direction, party, amount, issued, due, paid, paid date), `Deals` (name, stage, owner, source, created, stage since, signed, expected fee incl. VAT, expected payment date), `Weekly answers` (filled from the employees' form). Share it with nobody; tell the owner it is theirs to share.
