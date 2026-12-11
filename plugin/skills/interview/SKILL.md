---
name: interview
description: "First step of No Surprises. Use when the owner says 'set up no surprises', 'start the interview', 'get to know my business', 'change my stages', 'add an employee', 'update my deadlines', or when the no-surprises step finds no config yet. Asks the owner, one question at a time, how money comes in and goes out, how a deal moves, who does what, which dates matter and where the data lives, then writes the config file and the deadlines file."
---

# The interview

Interview the owner and write the config file in the no-surprises folder (and the deadlines file from the dates they give). Everything else is built on these answers. Read the no-surprises step's files reference first.

## How to run it

- First ask which language they want: Hebrew or English (or another; the page supports Hebrew and English, other languages fall back to English).
- Say: "About 30 to 45 minutes. One question at a time. Short answers are fine. We can stop and continue later; I save as we go."
- **One question per message.** Wait for the answer. When an answer is vague, ask one follow-up with an example.
- Never invent an answer. If the owner doesn't know, write a sensible default, tell them which one, and mark it in the config file under `"notes"`.
- Save the config file after each section, so stopping halfway loses nothing.
- Never ask for passwords, full account numbers, ID numbers or card numbers. The last 4 digits are enough to tell accounts apart.

## The questions

**1. The business**
- What does the business do, in one sentence? What should the page call it?
- Which currency do you work in?

**2. Money in and out** (the most important section)
- Which bank accounts does the business use? (bank name and the last 4 digits; how do you see them today: app, site, monthly statement?)
- Which cards? (issuer, last 4 digits)
- Do you get money through clearing (credit card clearing, PayPal, Stripe, Bit, a store)? Which?
- Do you use an accounting or invoicing tool? (Green Invoice (Morning), iCount, Rivhit, Hashavshevet, QuickBooks, Xero, other, none)
- Is there a sheet where you track invoices, income or expenses? Where?
- What are the fixed monthly costs you know by heart? (rent, salaries, loans, subscriptions). These help check what the statements show. Write any with a date and amount into the deadlines file (kind `other`) only if they are not in the statements; repeating charges in the statements are found automatically.

**3. How a deal moves** (skip if the business has no deals or cases, for example a shop)
- From the first inquiry to the money in the bank, what are the steps? Write them as stages, in order. Offer an example that fits the business (inquiry → quote → signed → in work → paid).
- For each stage: after how many days without movement is it "stuck"?
- For each stage after signing: out of 10 such deals, how many usually end up paying? (becomes `probability`)
- Where do you track deals today? (CRM name, a sheet, WhatsApp, in your head). **A CRM is not required.**

**4. Who does what**
- Who works with you? (names only; roles if useful)
- Would you like each of them to answer three short questions once a week (what I closed, where I'm stuck, what I need from you)? If yes, the employees' form is set up in the next step, only after you approve the questions.

**5. Dates that cost money if missed**
- Tax reports and payments: how often (monthly, every two months), which day?
- Licenses, permits, insurance: what, and when do they renew? Do they renew by themselves?
- Contracts: lease, suppliers, software. When do they end or renew?
Write each as a record in the deadlines file (`kind`, `due`, `autoRenews`, `amount` if known, `source: "interview"`). For repeating ones, write the next 12 months of dates.

**6. Inquiries**
- Where do new customers reach you? (mail, WhatsApp, phone, site form, Instagram)
- How fast do you want to answer? (default 24 hours → `inquiryHours` under `thresholds`)

**7. Stock** (only if they sell goods)
- Do you keep stock? Where is it counted? (Shopify, Square, a POS, a sheet)

**8. Reviews**
- Where do customers review you? (Google, Facebook, Wolt, booking sites, other). Do you get a mail when a new review comes in?

**9. The morning**
- When do you want the morning summary? (time). Which days off should it skip? Which day suits a 10-minute weekly conversation?

## After the interview

1. Write the config file: `language`, `currency`, `businessName`, `stages` (with `stuckDays` and `probability`), `employees`, `thresholds` (only those the owner changed), `sourceLabels` (the owner's names for their bank, card and so on), `morningTime` ("08:00") and `daysOff` (for example ["Saturday"]), `weeklyDay` for the weekly conversation, `sources` (keys of everything they named: `bank`, `card`, `clearing`, `accounting`, `sheet`, `gmail`, `outlook`, `calendar`, `crm`, `store`, `employees`, `reviews`, `whatsapp`), and `"notes"` for defaults you chose.
2. Write the deadlines file.
3. **No sheet at all?** Offer: "I can create one Google Sheet for the business, with tabs for invoices, deals and the weekly answers. Shall I?" Create it only after a clear yes, and only if a Google Sheets or Drive connector is available. Write its id into the config file as `sheetId`.
4. Read back a short summary in the owner's language: the stages, the people, the dates, the sources. Ask if anything is wrong.
5. Say what's next: connecting the sources (the connect-sources step), starting with money.
