# Reviews

Some platforms send the business a mail when a new review arrives; whether they do depends on the platform and on the owner's notification settings. This is not guaranteed for every platform.

## Order of attempts

1. **Review alert mails.** Search mail (the gmail reference, read-only) for the last 90 days for review notifications from the platforms the owner named. For each: `platform`, `rating`, `text` (as much as the mail shows), `date`, `reviewRef` (the platform's own reference to the review) if the mail has one, `replied: false` unless the owner says they replied or a later mail shows a reply.
2. **No alert mails found:** say so plainly. Offer: turning on review notifications in the platform's settings (the owner does it), or pasting the latest reviews into the chat, or an export if the platform offers one.
3. **The Small Business plugin's review-reputation skill**, if installed, can gather reviews from more places. Mention it; the owner decides whether to use it.

Write the reviews file (replace earlier records by `id`; use the platform's id or `<platform>-<date>-<first words>`).

Replies to reviews: draft only, when the owner asks. The owner posts them.

the sources file: `{source: "reviews", lastUpdated: <the date you checked>, status: "ok"}`, or `status: "missing"` with a note when nothing was found.
