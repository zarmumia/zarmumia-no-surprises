---
name: connect-sources
description: "Second step of No Surprises, and the reading part of every refresh. Use when the owner says 'connect my bank', 'here is my statement', 'connect my mail', 'connect my CRM', 'add my sheet', 'set up the employees' form', 'add reviews', 'refresh my data', or when the no-surprises step finds config but no data. For each source the owner chose, reads it (read-only), normalizes it into the folder's JSON files, and shows what arrived and what is still missing."
---

# Connecting sources

Bring each source the owner chose in the interview (the config file → `sources`) into the `no-surprises` folder, in the shape described in the no-surprises step's files reference.

## Order

Money first, then the rest: bank → card → clearing → accounting or invoice sheet → deals (CRM or sheet) → mail (inquiries, review alerts) → calendar (dates) → employees' form → store and stock → reviews → WhatsApp. One source at a time. After each, tell the owner in one line what arrived ("62 bank transactions from 1/10 to 30/11, balance ₪38,500 on 30/11") and move on.

## For each source

1. Open its reference file in this step's references and follow it:
   - bank and card statements: the bank-and-card-pdf reference
   - Gmail or Outlook mail: the gmail reference
   - Google Sheets: the google-sheets reference; Excel or CSV files: the excel reference
   - calendar: the calendar reference
   - CRM (monday, HubSpot, Zoho, any CRM through an export): the crm reference
   - store and point of sale (Shopify, Square, an export): the shopify-and-pos reference
   - accounting and payments (Xero, QuickBooks, Stripe, Israeli invoicing tools through export): the accounting reference
   - employees' weekly form: the employees-form reference
   - reviews: the reviews reference
   - WhatsApp: the whatsapp-export reference
   - acting on what the page finds with the Small Business plugin: the small-business-handoff reference
2. **Read only.** Use connectors' read and search tools. Never use tools that send, create, update, delete, pay, label or move anything, with the two exceptions the owner approves: creating the business sheet and the employees' form.
3. If the connector the source needs is not connected, say so plainly, name it, and offer the file route (export, upload, paste). Never ask for passwords, codes or tokens.
4. Normalize into the folder's files. Merge by `id`. For a bank or card statement, replace only that account's transactions inside the dates the statement covers, and keep older history (see the files reference, "Merge, don't wipe").
5. Update the sources file: `lastUpdated` = the date the data runs to (for mail, calendar, reviews, the employees' form and WhatsApp: the date you checked), `status` (`ok`, `missing`, `error`), and a short `note` when something is partial ("only November statement", "3 rows without a date skipped").
6. Check what you wrote: every record has the required fields, amounts are numbers with the right sign, dates are `YYYY-MM-DD`. For statements, compare to the statement's printed totals (see the bank-and-card-pdf reference).

## At the end

Show the owner a short table: each source, what arrived, up to which date, and what is missing with one line on how to add it. Then offer to build the page (the build-dashboard step).

## Never

- Never send a message, reply, review response or reminder. Draft only, when the owner asks.
- Never keep a copy of a statement PDF, a screenshot of an account or a full account number in the folder.
- Never guess a number to fill a gap. Missing stays missing, and the page says so.
- Never give financial or tax advice while explaining the numbers.
