# Mail (Gmail or Outlook)

Mail gives three things: new inquiries (and whether they were answered), review alerts, and sometimes invoices and bills.

Use the Gmail or Microsoft 365 connector's **search and read** tools only. Never send, reply, forward, label, archive, trash or mark anything.

## Inquiries

1. Ask the owner what an inquiry looks like: a site form mail (which sender or subject?), a direct mail from a known sender, a lead platform.
2. Search the last 14 days for those. For each thread: `from` (name, or the business name), `channel: "mail"`, `received_at` (first message time, full timestamp), `answered_at` (the first reply the owner sent in the thread, if any), `summary` (one short line: what they want).
3. Write the inquiries file (replace earlier mail-sourced records). Do not store senders' mail accounts or phone numbers; the name and the summary are enough to find the thread.

## Review alerts

See the reviews reference. Many platforms mail the owner on a new review; whether they do depends on the platform and the owner's settings.

## Invoices and bills

If the owner has no accounting tool, search for incoming bills (subject words like invoice, חשבונית, bill, receipt) from the last 60 days. Suggest each as a payable to the owner before writing it into the invoices file with `source: "gmail"`, because a mail is not always a bill to pay.

the sources file: `{source: "gmail", lastUpdated: <today>, status: "ok"}`.
