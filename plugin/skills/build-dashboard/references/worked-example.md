# The worked example

A small sample business, with every result the rules in the calculations reference must give. Before computing the owner's numbers, run your program on this example and compare every result below. If one differs, the program is wrong: fix it and run again. Only when everything matches, go on to the owner's folder.

**Today:** 2026-12-11. Language Hebrew, currency ILS. Amounts are in shekels.

## The example's files

**the config file**
- Stages, in order: new (label פנייה חדשה, stuck after 2 days, no probability); quote (הצעת מחיר, 7 days, probability 0.3); signed (נחתם, no limit, 0.9); in_work (בעבודה, 30 days, 0.95); done (הסתיים, no limit, none).
- Employees: דנה, אבי. Settings: weeks-of-cash warning 4, inquiry hours 24, late invoice 30 days, deadline window 14 days. Everything else default.

**the balances file:** one account, עו"ש 2345, balance 38,500, as of 2026-12-10.

**the transactions file** (all in ILS unless said otherwise)

| id | date | amount | source | payee | description | account |
|---|---|---|---|---|---|---|
| b1 | 2026-10-01 | −6,500 | bank | שכירות | הוראת קבע | |
| b2 | 2026-11-01 | −6,500 | bank | שכירות | הוראת קבע | |
| b3 | 2026-12-01 | −6,500 | bank | שכירות | הוראת קבע | |
| b3a | 2026-10-10 | −9,800 | bank | משכורות | משכורות | |
| b4 | 2026-11-10 | −9,800 | bank | משכורות | משכורות | |
| b5 | 2026-12-10 | −9,800 | bank | משכורות | משכורות | |
| b6 | 2026-11-20 | +5,950 | bank | כהן בע"מ | העברה | |
| b7 | 2026-12-04 | +12,000 | bank | לוי ושות' | העברה | |
| b8 | 2026-12-09 | +4,300 | bank | גולן הפקות | העברה | |
| c1 | 2026-10-03 | −50 | card | Wix | מנוי | ויזה 4417 |
| c2 | 2026-11-03 | −50 | card | Wix | מנוי | ויזה 4417 |
| c3 | 2026-12-03 | −50 | card | Wix | מנוי | ויזה 4417 |
| c3dup | 2026-12-03 | −50 | bank | WIX | חיוב כרטיס | |
| c4 | 2026-11-15 | −180 | card | Canva | מנוי | ויזה 4417 |
| c5 | 2026-12-15 | −180 | card | Canva | (a future line) | |
| bad1 | written as 15/12/2026, not a valid date; no currency | −1 | bank | broken | | |

**the invoices file**

| id | direction | party | amount | issued | due | paid | source |
|---|---|---|---|---|---|---|---|
| r1 | owed to the business | מזרחי ייעוץ | 7,200 | 2026-10-15 | 2026-10-31 | no | sheet |
| r2 | owed to the business | גולן הפקות | 4,300 | 2026-12-01 | 2026-12-20 | no | sheet |
| r3 | owed to the business | לוי ושות' | 12,000 | 2026-11-01 | 2026-11-30 | yes, on 2026-12-04 | sheet |
| p1 | the business pays | רואת החשבון | 1,400 | 2026-12-01 | 2026-12-15 | no | sheet |
| p2 | the business pays | ספק הדפסות | 2,600 | 2026-12-05 | 2027-01-05 | no | sheet |

**the deals file**

| id | name | stage | owner | came from | created | first contact | in stage since | signed | expected fee | expected payment |
|---|---|---|---|---|---|---|---|---|---|---|
| d1 | כהן בע"מ | in_work | דנה | המלצה | 2026-10-10 | 2026-10-10 | 2026-11-01 | 2026-11-01 | 6,000 | 2026-11-15 |
| d2 | ברק נדל"ן | signed | אבי | אתר | 2026-10-20 | 2026-10-21 | 2026-11-05 | 2026-11-05 | 9,000 | 2026-11-25 |
| d3 | שקד אופנה | quote | דנה | אינסטגרם | 2026-11-20 | 2026-11-20 | 2026-11-22 | | 15,000 | |
| d4 | אור קליניקה | new | אבי | אתר | 2026-12-08 | | 2026-12-08 | | | |
| d5 | ים תיירות | quote | אבי | המלצה | 2026-12-05 | 2026-12-06 | 2026-12-06 | | | |

**the inquiries file:** q1 from מיכל א., by מייל, received 2026-12-09 at 09:30 UTC, not answered, "מבקשת הצעת מחיר לאתר". q2 from רון ש., by וואטסאפ, received 2026-12-10 at 15:00 UTC, answered at 16:00 UTC.

**the deadlines file:** t1 דיווח מע"מ (tax), 2026-12-15, amount 4,100. t2 ביטוח עסק (insurance), 2027-01-08, renews by itself, amount 3,200. t3 חידוש חוזה שכירות (contract), 2027-03-01, no amount. All from the interview.

**the employees file:** one report, דנה, week 2026-W50: closed "סיום עיצוב לכהן"; stuck "מחכה לחומרים משקד"; needs the owner "לאשר הנחה לשקד".

**the inventory file:** נייר A3 מט, 2 on hand, 14 sold in 28 days. מסגרות עץ, 40 on hand, 0 sold. דיו שחור, 12 on hand, 8 sold, reorder point 5.

**the reviews file:** Google 5 stars, 2026-12-02, not replied. Google 3 stars, 2026-12-07, not replied. Facebook 5 stars, 2026-11-10, replied.

**the sources file:** bank 2026-12-10; card 2026-11-28 (note "דף פירוט נובמבר"); sheet 2026-12-09; gmail 2026-12-11; reviews 2026-12-08; employees 2026-12-10; store 2026-12-09. All marked ok.

"Now" for hours is today at 12:00 UTC.

## The results

**Records:** bad1 is skipped (1 transactions record could not be read). c5 is after today, so it does not count. c3dup is the same charge as c3 (same date, amount and payee, different source), so it counts once: 1 duplicate removed. 13 transactions count.

**Cash:** 38,500, as of 2026-12-10.

**Repeating charges:** משכורות 9,800 a month, last 2026-12-10, next 2027-01-10. שכירות 6,500 a month, last 2026-12-01, next 2027-01-01. Wix 50 a month, last 2026-12-03, next 2027-01-03. Canva is not repeating (one counted charge).

**Invoices paid in the bank:** גולן הפקות (r2, 4,300, still marked unpaid in the sheet) is paid in the bank: b8, 4,300 on 2026-12-09, on or after its issued date, and the payer's name matches, so not probable. As of 2026-12-10. מזרחי ייעוץ (r1) has no fitting payment, so it stays open. b7 does not match any invoice: r3 is already marked paid.

**Owed to the business:** total 7,200. 31 to 60 days: 7,200 (מזרחי ייעוץ, 41 days late). Paid invoices, and גולן הפקות which the bank shows as paid, do not count.

**To pay in 30 days:** total 27,650.

| date | what | amount | kind |
|---|---|---|---|
| 2026-12-15 | רואת החשבון | 1,400 | bill |
| 2026-12-15 | דיווח מע"מ | 4,100 | deadline |
| 2027-01-01 | שכירות | 6,500 | repeating |
| 2027-01-03 | Wix | 50 | repeating |
| 2027-01-05 | ספק הדפסות | 2,600 | bill |
| 2027-01-08 | ביטוח עסק | 3,200 | deadline |
| 2027-01-10 | משכורות | 9,800 | repeating |

**The 13-week forecast** (week of, in, out, closing):

| week of | in | out | closing |
|---|---|---|---|
| 2026-12-07 | 0 | 0 | 38,500 |
| 2026-12-14 | 0 | 5,500 | 33,000 |
| 2026-12-21 | 0 | 0 | 33,000 |
| 2026-12-28 | 0 | 6,550 | 26,450 |
| 2027-01-04 | 0 | 15,600 | 10,850 |
| 2027-01-11 | 0 | 0 | 10,850 |
| 2027-01-18 | 0 | 0 | 10,850 |
| 2027-01-25 | 0 | 0 | 10,850 |
| 2027-02-01 | 0 | 6,550 | 4,300 |
| 2027-02-08 | 0 | 9,800 | −5,500 |
| 2027-02-15 | 0 | 0 | −5,500 |
| 2027-02-22 | 0 | 0 | −5,500 |
| 2027-03-01 | 0 | 6,550 | −12,050 |

- Week of 14/12: in 0 (גולן הפקות is due on 20/12, but the bank already shows it as paid, so it is not counted again); out 1,400 (רואת החשבון, bill, sheet 09/12/2026) + 4,100 (VAT, deadline, from the interview).
- Week of 28/12: rent 6,500 (1/1) + Wix 50 (3/1). Week of 4/1: printing 2,600 + insurance 3,200 + salaries 9,800 (10/1). Week of 1/2: rent + Wix. Week of 8/2: salaries (10/2). Week of 1/3: rent + Wix. Salaries on 10/3 fall after the last day (2027-03-07).
- **Weeks of cash: 9.** The first week below zero is the week of 2027-02-08 (−1,200). Lowest point −12,050, in the week of 2027-03-01.
- The forecast is complete. Not included, late money: **16,200** (7,200 מזרחי ייעוץ + 9,000 ברק נדל"ן). Dates without an amount: חידוש חוזה שכירות (01/03/2027, no amount yet).

**Promised vs received:** כהן בע"מ paid, 5,950 on 2026-11-20 (within 2% of 6,000, payer's name matches, so not probable). ברק נדל"ן not paid: 9,000 expected by 2026-11-25, 16 days late. Nothing is "not due yet".

**Deals:** funnel new 1, quote 2, signed 1, in_work 1, done 0. No unknown stages.
- **Expected income: 12,600** = ברק נדל"ן 9,000 × 0.9 = 8,100, plus שקד אופנה 15,000 × 0.3 = 4,500. כהן בע"מ is left out because it was paid. ים תיירות has no fee.
- Stuck, in this order: שקד אופנה (quote, 19 days, limit 7, דנה); כהן בע"מ (in_work, 40 days, limit 30, דנה); אור קליניקה (new, 3 days, limit 2, אבי).
- Answered in time: 50% (2 deals created in the last 7 days; ים תיירות answered in a day, אור קליניקה not yet). Signed this week: 0.
- Complete records: 60%; expected fee missing in 2 deals, both at אבי.

**Dates and renewals:** דיווח מע"מ 15/12/2026 (4,100); ביטוח עסק 08/01/2027 (3,200, renews by itself, decide by 25/12/2026).

**Inquiries:** מיכל א., 50 hours waiting.

**Team:** report week 2026-W50. Needs the owner: דנה, "לאשר הנחה לשקד". Stuck: דנה, "מחכה לחומרים משקד". No report: אבי.

**Stock:** running out נייר A3 מט. Not selling: מסגרות עץ.

**Reviews:** 2 waiting, average 4.3 (the last 90 days: 5, 3, 5).

**Sources:** card is old (13 days, limit 10). All others are up to date. Plus one error source for the skipped transactions record.

**Area dates:** invoices 2026-12-09, inquiries 2026-12-11, deals 2026-12-09, team 2026-12-10, stock 2026-12-09, reviews 2026-12-08. Dates and renewals have no source date (they came from the interview).

**The items, in order (15 in all):**
1. Money, urgent: היתרה יורדת מתחת לאפס בשבוע של 08/02/2027 (as of 10/12/2026).
2. Money, urgent: ברק נדל"ן: נחתם, הכסף עוד לא נכנס (as of 10/12/2026).
3. Money, soon: חוב של מזרחי ייעוץ: 7,200 ₪ (as of 09/12/2026).
4. Money, soon: לתשלום: רואת החשבון, 1,400 ₪ (as of 09/12/2026).
5. Money, soon: לתשלום: דיווח מע"מ, 4,100 ₪ (no source date).
6. Inquiries: פנייה ממיכל א. בלי תשובה.
7. to 9. Deals: שקד אופנה, כהן בע"מ, אור קליניקה stuck.
10. Team: נדרשת החלטה שלך (דנה): לאשר הנחה לשקד.
11. Team: אין דיווח שבועי מ: אבי.
12. Stock: המלאי של נייר A3 מט נגמר בקרוב.
13. Reviews: 2 ביקורות מחכות לתגובה (one of them 3 stars or less).
14. Sources: המידע מכרטיס אשראי בן 13 ימים.
15. Sources: one transactions record skipped.

VAT is not also a date item: it already shows as a payment due within 7 days. No new repeating charge. **No all clear lines** (every connected topic has an item).

**Top 3:** items 1, 2 and 3. The rest: "and 10 more".

**The morning summary:**

בוקר טוב. העסק שלך ב-11/12/2026:
כסף: 38,500 ₪, לכ-9 שבועות (נכון ל-10/12/2026).
• היתרה יורדת מתחת לאפס בשבוע של 08/02/2027. לבדוק אילו תשלומים אפשר להזיז, ואילו חשבוניות לגבות קודם.
• ברק נדל"ן: נחתם, הכסף עוד לא נכנס. לברר עם הלקוח. Claude יכול לנסח תזכורת, והשליחה שלך.
• חוב של מזרחי ייעוץ: 7,200 ₪. לשלוח תזכורת. Claude מנסח, והשליחה שלך.
…ועוד 10 בדף.
לא עדכני: כרטיס אשראי. תנועות: רשומה אחת לא נקראה ודולגה.
