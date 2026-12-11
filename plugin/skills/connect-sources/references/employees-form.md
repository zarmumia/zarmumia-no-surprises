# The employees' weekly form

Three questions, once a week, for each employee in `employees` in the config file:
1. What did you close this week?
2. Where are you stuck?
3. What do you need from the owner?

## Setting it up (only after the owner approves)

1. Show the owner the three questions in their language and ask if they want to change any wording. Do not create anything before a clear yes.
2. Create the form and the sheet it answers into, if a Google Forms, Sheets or Drive connector is available. If it isn't, offer the simple version: a tab in the business sheet each employee fills, or the owner pastes answers into the weekly conversation.
3. Tell the owner where to open the form, and give a short draft message to send the team. **The owner sends it.**

## Reading the answers (every refresh)

Read the answers sheet. For each employee and week (`year-W-week, like 2026-W50`, ISO week): `closed`, `stuck`, `needsOwner` as lists of short lines. Write the employees file (keep the last 8 weeks).

## Reminders

If someone hasn't answered by the owner's chosen day, the page lists them. Offer a draft reminder for the owner to send. Never send it.

the sources file: `{source: "employees", lastUpdated: <the date you checked the answers>, status: "ok"}`.
