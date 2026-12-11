# Calendar

The calendar adds dates the owner already keeps: tax days, renewals, contract ends, and meetings that hint a deal moved.

Use the Google Calendar or Microsoft 365 connector's **list and search** tools only. Never create, change, accept, decline or delete events.

1. List events in the next 60 days. Pick those that are deadlines (words like report, payment, renewal, license, insurance, VAT, מע"מ, ביטוח לאומי, מס הכנסה, חידוש, רישיון, ביטוח, חוזה). Ask the owner to confirm the list before writing.
2. Write them into the deadlines file with `source: "calendar"` and the right `kind`. Keep records from the interview (`source: "interview"`); replace only earlier calendar records.
3. Meetings with a customer whose name matches a deal: mention them to the owner ("you met Cohen on 3/12; their deal is still in 'quote'"). Do not change the deal yourself.

the sources file: `{source: "calendar", lastUpdated: <today>, status: "ok"}`.
