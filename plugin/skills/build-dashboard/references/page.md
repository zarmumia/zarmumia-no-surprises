# The page and the summary

The page is one self-contained file, the page file in the no-surprises folder, that you write each time from the computed numbers (the calculations reference). Keep the same structure, order, wording and look every time, so the owner always finds things in the same place. Everything on it comes from the program's results; never type a number by hand.

## Language and direction

- The language is `language` in the config file (Hebrew or English). Hebrew pages run right to left; English pages left to right.
- Hebrew next steps use the infinitive ("לשלוח תזכורת", "לענות היום"), so they read well for any owner.
- Amounts: whole units with thousands separators and the currency sign (38,500 ₪). In Hebrew, every amount, everywhere on the page (figures, tables, chart labels, items, notes), is written as the minus sign if any, the number, a space and the currency sign, and the whole amount is wrapped as one left-to-right isolated piece (an element with left-to-right direction and isolation, or the Unicode left-to-right isolate marks around it). So it always reads −1,200 ₪, never ₪ 1,200− or ₪ −1,200. The same for percentages and week ranges.
- Dates: in Hebrew the day, month and year, two digits each, with slashes between them (08/02/2027); in English "8 Feb 2027".
- Use the owner's names for stages and sources from the config file (`label`, `sourceLabels`). Without one, a source is called: bank בנק / Bank; card כרטיס אשראי / Credit card; clearing סליקה / Card clearing; transactions תנועות / Transactions; balances יתרה בבנק / Bank balance; invoices חשבוניות / Invoices; deals עסקאות / Deals; inquiries פניות / Inquiries; deadlines מועדים / Deadlines; employees דיווחי עובדים / Employees' reports; inventory מלאי / Inventory; reviews ביקורות / Reviews; sheet גיליון / Sheet; Google Sheets גיליון גוגל / Google Sheet; Excel אקסל / Excel; gmail מייל / Mail; calendar יומן / Calendar; crm CRM; store חנות / Store; accounting הנהלת חשבונות / Accounting; whatsapp וואטסאפ / WhatsApp; config הגדרות / Settings.
- A report week is shown as its dates, Monday to Sunday: in Hebrew "4/1–10/1"; in English "4–10 Jan" (or "29 Dec – 4 Jan").

## Order, top to bottom

**1. The band** (full width, Zarmumia teal, white text)
- A small line: the business name, then "עודכן" or "Updated" with today's date, and on the other side a **Save as PDF** button ("שמירה כ-PDF").
- The headline: "שלושת הדברים החשובים היום" or "The 3 things that matter today" (one or two when there are fewer). Nothing at all: "שום דבר לא מחכה לך היום" / "Nothing needs you today". Nothing connected: "Nothing is connected yet".
- Up to 4 figures, each with its label and an as-of chip: **cash in the bank** ("כסף בבנק"); **weeks of cash, by the forecast** (for example "9 שבועות", "13+ weeks" when it never goes below zero, marked as a warning under the warning line); **owed to the business** ("חייבים לעסק"), only when invoices are connected; **to pay, next 30 days** ("העסק חייב (30 יום)"), when invoices or deadlines are connected. An old figure is marked old.

**2. The lead** (two columns on a wide screen, one on a phone)
- First column: the **top 3** panel (title as the headline; under it "קודם כסף. כל השאר בהמשך הדף." when there are more items). Each item: a colored dot (brick for urgent, amber for soon), the title in bold, its as-of chip, the detail, and the next step after an arrow.
- Then **promised vs received** ("הובטח מול התקבל", subtitle "עסקאות שנחתמו, מול הכסף שבאמת נכנס לבנק."): not-paid deals first (marked, with the expected date and the fee), then not-due-yet deals, then paid deals with the payment date and amount ("כנראה שולם (הסכום תואם; המשלם: …)" for a probable match).
- Second column, staying in view while scrolling on a wide screen: **the bank balance for the next 13 weeks** ("היתרה בבנק, 13 השבועות הבאים"), with the cash as-of chip.
  - A bar per week, from a zero line: up for a positive closing balance, down for a negative one (brick). Label the first week, the last week and the lowest week with their amounts. Short week dates under the bars. Each bar shows its week and amount on hover.
  - Under the chart, the finding: "הנקודה הנמוכה: −12,050 ₪, בשבוע של 01/03/2027" (brick when below zero), or "לא יורדת מתחת ל-…".
  - Then every note on what the forecast leaves out (section 6 of the calculations reference), each on its own line.
  - Then a closed section "13 השבועות במספרים" with the table: week of, in, out, balance (negative balances in brick). Each week opens to show its lines ("ממה זה מורכב" / "What makes up this week"): what, date, amount, kind (חשבונית / invoice, תשלום / bill, מועד / deadline, חיוב קבוע / repeating charge), and the source with its date. A week with no lines says "אין תנועות צפויות" / "Nothing expected".

**3. Everything else** (full width): "עוד N דברים" / "N more things", the remaining items grouped by area in the fixed order, each group with its name and a count (a brick count when the group has something urgent). Then the all clear lines, each with a check mark. When there are no items, the title is "מה בסדר" / "What is in order".

**4. The details** (a grid of panels; two or three columns on a wide screen, one on a phone). Each panel shows its area's as-of chip. A topic that is not connected says "עדיין לא מחובר" with one line on how to connect it. A connected topic with nothing to show says "אין כאן כלום כרגע".
1. **חייבים לעסק** / Owed to me: the aging buckets, then the invoices from the most days late. Then, when there are any, "שולמו בבנק, עדיין לא מסומנות כשולמות" / "Paid in the bank, not marked as paid yet": each invoice with the payment's date, amount and payer ("כנראה שולמה (הסכום תואם; המשלם: …)" for a probable match), and "לסמן כשולמה ב…" with the source's name / "Mark it as paid in …".
2. **העסק חייב (30 יום)** / I owe: the 30-day list with date, what, amount; overdue ones marked; repeating ones marked as repeating.
3. **מועדים וחידושים** / Dates and renewals: the dates list; renewals with "מתחדש לבד" and "להחליט עד …"; missed ones marked.
4. **פניות בלי תשובה** / Inquiries: who, the summary, the channel, hours waiting.
5. **עסקאות** / Deals: expected income, signed this week, answered in time (as a percentage); a closed section "איך זה מחושב" with each counted deal (name, stage, fee, chance, counts as); the funnel as bars by stage; the stuck deals (name, stage, days, limit, owner); unknown stages, if any.
6. **עובדים** / Employees, with the report week: who needs the owner, who is stuck, who did not report.
7. **חיובים קבועים** / Repeating charges (subtitle "חיובים שחוזרים באותו סכום (בטווח של 5%), בערך כל חודש או כל שנה."): payee, amount a month or a year, next date; and how many duplicates were counted once.
8. **חיובי אשראי וסליקה אחרונים** / Recent card and clearing charges, only when there are any: a closed section with each card and clearing charge of the last 30 days.
9. **מלאי** / Inventory: running out (left, sold in 28 days), not selling.
10. **ביקורות** / Reviews: the average for 90 days, how many wait, then the waiting ones (date, stars, platform, text), low ones in brick.
11. **איכות המידע והמקורות** / Data quality and sources (full width): the share of complete deal records and what is missing at whom; then every source with its last update and state (up to date, old, no data, error), with the note.

**5. The footer:** "דף פרטי. מספרים בלבד, לא ייעוץ פיננסי או מס." / "Private page. Numbers only, not financial or tax advice." and "נבנה על ידי זרמומיה" / "Built by Zarmumia".

## The look

- **Font:** Heebo (from Google Fonts), falling back to the system font. Base size 16 pixels, comfortable line height.
- **Colors (light):** background #F4F7F6, panels white, text #122321, muted text #4F625E, lines #D9E3E0, Zarmumia teal #0E6B66 with a light teal tint #E3F0EE, urgent brick #B42318 on #FDECEA, soon amber #9A5B00 on #FFF4E0.
- **Colors (dark, following the device setting):** background #0D1716, panels #14211F, text #E6EFED, muted #9FB3AF, lines #24332F, teal #5FC4BB, tint #17302D, brick #FF8A80 on #3A1A17, amber #F2B45C on #33260F. The band stays teal.
- Panels with rounded corners and a thin line; generous spacing; nothing decorative.
- **Phone:** one column, tables scroll sideways inside their panel, the page itself never scrolls sideways. Buttons at least 44 pixels high.
- **PDF:** a Save as PDF button. In the saved PDF, every closed section is opened, the button is hidden, colors are kept, and panels are not split across pages.
- The page is marked so it never appears in search results, and it has the title "סטודיו לדוגמה · לוח העסק" (business name, then "לוח העסק" / "No Surprises").

## The wording of the items

Hebrew, then English. … marks the values. Amounts and dates are formatted as above.

| item | title | detail | next step |
|---|---|---|---|
| already below zero | החשבון כבר במינוס / The account is already below zero | עכשיו בבנק: … / In the bank now: … | לבדוק מי חייב כסף לעסק ואילו תשלומים יכולים לחכות. אם צריך, לדבר עם הבנק או עם רואה החשבון. / Look at who owes you money and which payments can wait. Talk to your bank or accountant if needed. |
| weeks under the warning | הכסף מספיק לעוד N שבועות בערך (השבוע: הכסף יורד מתחת לאפס השבוע) / Cash lasts about N more weeks | לפי התחזית, היתרה יורדת מתחת לאפס בשבוע של …. עכשיו בבנק: …. / By the forecast it goes below zero in the week of …. In the bank now: …. | לעבור על טבלת 13 השבועות ועל מי שחייב כסף לעסק. / Look at the 13-week table and at who owes you money. |
| a week below zero | היתרה יורדת מתחת לאפס בשבוע של … / Cash goes below zero in the week of … | התחזית לאותו שבוע: …. / Forecast for that week: …. | לבדוק אילו תשלומים אפשר להזיז, ואילו חשבוניות לגבות קודם. / Check which payments can move, and which invoices to chase first. |
| signed, not paid | …: נחתם, הכסף עוד לא נכנס / …: signed, money not in yet | … היו אמורים להיכנס עד …, לפני N ימים. / … expected by …, N days ago. | לברר עם הלקוח. Claude יכול לנסח תזכורת, והשליחה שלך. / Check with the client. Claude can draft a reminder for you to send. |
| late invoice | חוב של …: … / … owes … | N ימים אחרי מועד התשלום. / N days past due. | לשלוח תזכורת. Claude מנסח, והשליחה שלך. / Send a reminder. Claude can draft it; you send it. |
| to pay | לתשלום: …, … / To pay: …, … | לתשלום עד …. (late: היה לתשלום ב-….) / Due …. (late: Was due ….) | לוודא שיש כיסוי ולשלם בזמן. / Make sure the money is there and pay on time. |
| new repeating charge | חיוב קבוע חדש: … / New repeating charge: … | … בחודש (בשנה), הבא ב-…. / … a month (a year), next on …. | לוודא שזה מנוי שבאמת רצית. / Make sure you meant to subscribe. |
| date | … ב-… / … on … | סכום: …. or היום. / מחר. / בעוד N ימים. / Amount: …. or Today. / Tomorrow. / In N days. | לשריין לזה זמן ביומן. / Put time for it in the calendar. |
| missed date | … היה אמור להיות ב-…. בוצע? / … was due …. Done? | לפני N ימים, סכום …. (without an amount: לפני N ימים.) / N days ago, amount …. (N days ago.) | אם זה בוצע, אפשר לספר ל-Claude והוא יסמן. אם לא, לטפל בזה היום. / If it was done, tell Claude and it will be marked done. If not, take care of it today. |
| renews by itself | … מתחדש לבד ב-… / … renews by itself on … | כדי לשנות או לבטל, להחליט עד …. / To change or cancel, decide by …. | להחליט: להשאיר, לשנות או לבטל. / Decide: keep, change or cancel. |
| inquiry | פנייה מ… בלי תשובה / … is waiting for an answer | N שעות, ב…. and the summary / N hours, by …. | לענות היום. Claude יכול לנסח תשובה. / Answer today. Claude can draft a reply. |
| stuck deal | העסקה … תקועה בשלב "…" / … is stuck in "…" | N ימים (המגבלה …), אצל …. / N days (limit …), with …. | לברר מה עוצר ולהחליט על הצעד הבא. / Ask what is blocking it and decide the next step. |
| needs the owner | נדרשת החלטה שלך (…): … / … needs you: … | מהדיווח השבועי. / From this week's report. | לענות או להחליט. / Answer or decide. |
| no report | אין דיווח שבועי מ: … / No weekly report from … | לשבוע …. / For the week of …. | לשלוח תזכורת. Claude יכול לנסח אותה. / Send a reminder. Claude can draft it. |
| stock | המלאי של … נגמר בקרוב / … is running out | נשארו …, נמכרו … ב-28 ימים. / … left, … sold in 28 days. | להזמין עוד. / Order more. |
| reviews | N ביקורות מחכות לתגובה (ביקורת אחת מחכה לתגובה) / N reviews waiting for a reply | N מהן עם 3 כוכבים או פחות (one: אחת מהן עם 3 כוכבים או פחות; a single review: עם 3 כוכבים או פחות.) or כולן עם 4 כוכבים ומעלה (a single review: עם 4 כוכבים ומעלה.) / N of them 3 stars or less. or All of them 4 stars or more. | להגיב, קודם לנמוכות. Claude יכול לנסח תגובות. / Reply, starting with the low ones. Claude can draft replies. |
| old source | המידע מ… בן N ימים / … data is N days old | the source's note, or מספרים שמבוססים עליו אולי לא עדכניים. / Numbers from it may be out of date. | לרענן, או להעלות קובץ חדש. / Refresh it, or upload a new file. |
| no data / error | …: אין עדיין מידע, …: לא הצלחנו לקרוא / …: no data yet, …: could not read it | as above | as above |
| skipped records | …: דילגנו על רשומה אחת (N רשומות) שלא הצלחנו לקרוא / …: we skipped 1 record (N records) we could not read | none | as above |

The note of a skipped-records source (shown in the sources table and in the summary) is "רשומה אחת לא נקראה ודולגה" (N רשומות לא נקראו ודולגו) / "1 record could not be read and was skipped". An unreadable file's note is "לא הצלחנו לקרוא את הקובץ" / "The file could not be read".

Hebrew counts: 1 day "יום אחד", 2 days "יומיים", otherwise "N ימים"; hours: "שעה", "שעתיים", "N שעות"; weeks: "שבוע", "שבועיים", "N שבועות".

**All clear lines:** הכסף נשאר מעל אפס ב-13 השבועות הקרובים (Cash stays above zero for the next 13 weeks); כל עסקה חתומה שהיה צריך לשלם עליה, שולמה; אין חשבונית באיחור גדול; אין תשלומים ב-7 הימים הקרובים; אין מועדים ב-14 הימים הקרובים; אין פנייה שמחכה לתשובה; אין עסקה תקועה; כל העובדים דיווחו, ואף אחד לא מחכה לך; שום פריט לא עומד להיגמר; אין ביקורות שמחכות לתגובה; כל המידע עדכני.

## The morning summary (the summary file in the no-surprises folder)

Plain text, at most 12 lines, in the page's language:
1. "בוקר טוב. העסק שלך ב-<today>:" / "Good morning. Your business on <today>:"
2. "כסף: <cash>, לכ-N שבועות (נכון ל-<date>)." Special cases: below zero "כבר במינוס"; 0 weeks "נגמר השבוע"; 1 "לשבוע בערך"; 2 "לשבועיים בערך"; more than 13 weeks: only the cash and its date, with no weeks. No cash: "כסף: עדיין לא מחובר." English: "Cash: …, about N weeks (as of …)."
3. Up to 3 lines, one per top item: "• <title>. <next step>"
4. "…ועוד N בדף." / "…and N more on the page." when there are more items (sources not counted).
5. No items: "שום דבר לא מחכה לך היום." (or, when nothing is connected, a line asking Claude to set up the page).
6. All clear: one all clear line with a check mark, or "הכול בסדר ב-N תחומים."
7. One line on the sources: "לא עדכני: …." for old or missing ones, "לא הצלחנו לקרוא: …." for unreadable files, and each skipped-records source as "<name>: <note>." (for example "תנועות: רשומה אחת לא נקראה ודולגה.").
8. When the page is saved as a private page, where to open it, on the last line: "הדף: …".

The worked example's summary is in the worked-example reference.
