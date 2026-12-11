# Excel and CSV files

For any source exported to a file: bank or card statements, a CRM export, an accounting report, a stock list.

1. Ask the owner to save the file in the working folder or upload it.
2. Read it (the xlsx skill if available, or as CSV text). Watch for Hebrew headers, merged header rows, totals rows at the bottom (skip them) and hidden sheets.
3. Map columns as in `google-sheets.md` and confirm the mapping with the owner once; save it in `json` in config.json under `fileMappings` with the file's name pattern.
4. Normalize and write the matching JSON file. `lastUpdated` = the latest date in the data.
5. Do not copy the file into `no-surprises/`.
