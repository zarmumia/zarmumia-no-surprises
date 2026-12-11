# CRM (optional)

A CRM is never required. Without one, deals come from a sheet, or from the owner telling Claude in the weekly conversation.

## With a connector (monday, HubSpot, Zoho CRM, others)

Use only read and search tools. Never create, update, move or delete items, deals or contacts.

1. Find the board or pipeline the owner uses for deals.
2. Map its stages to `stages` in the config file (by name; ask the owner for any that don't match, and add them to `stages` in the config file if they are real stages).
3. For each deal: `id` (the CRM's id), `name`, `stage`, `owner` (the person responsible), `source` (lead source), `created_at`, `first_contact_at`, `stage_since` (when it entered the current stage; if the CRM has no history, use the last update and tell the owner stuck days are approximate), `signed_at`, `expected_fee` (VAT included: if the CRM holds the amount before VAT, add VAT and tell the owner), `expected_payment_date`.
4. Write the deals file.

## Without a connector

Ask for an Excel or CSV export of the deals board or pipeline and follow the excel reference. Most CRMs (monday, HubSpot, Zoho, Pipedrive, Salesforce, Fireberry, and any CRM that can export to Excel) can export a view to Excel.

## Missing fields

Deals missing `owner`, `source` or `expected_fee` still count. The page shows how many are missing and at whom ("3 deals without an amount: Dana 2, Avi 1") so the owner can fix them in the CRM. Never fill them in yourself.
