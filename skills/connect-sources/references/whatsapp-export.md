# WhatsApp

There is no reading of the owner's WhatsApp. The only way in is a chat the owner exports themselves.

1. If inquiries come by WhatsApp, explain how to export a chat: in the chat, menu → More → Export chat → Without media, and save the file in the working folder.
2. Read the file. Find messages from customers asking for something, and whether the owner answered. Write them to `inquiries.json` with `channel: "WhatsApp"` and a one-line `summary`. Do not store phone numbers.
3. Do not copy the export into `no-surprises/`. Suggest the owner delete the export file after the refresh if they don't need it.

`sources.json`: `{source: "whatsapp", lastUpdated: <the date the chat was exported>, status: "ok"}`.
