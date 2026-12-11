# Store and point of sale

For stock and sales: Shopify, Square, or a POS export.

Use read and query tools only. Never change products, prices, stock, orders or the store.

1. For each product (or variant the owner tracks): `sku`, `name`, `onHand` (current stock), `sold28d` (units sold in the last 28 days, from orders), and `reorderPoint` if the store or the owner has one.
2. Write the inventory file.
3. Card and online payments that arrive through the store's payouts are clearing: write payouts as `source: "clearing"` transactions if the bank statement doesn't already show them.
4. Without a connector: ask for a stock report and a sales-by-product report for the last 28 days, as Excel or CSV (the excel reference).

the sources file: `{source: "store", lastUpdated: <date of the data>, status: "ok"}`.
