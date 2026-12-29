// Q03, operation 3. What are buyer C001's ten most recent orders and their saved totals?
db = db.getSiblingDB("marketplace_midterm")
const orders = db.orders.find(
  { customerId: "C001" },
  { placedAt: 1, status: 1, total: 1 }
).sort({ placedAt: -1, _id: -1 }).limit(10).toArray()

print("Recent orders (UTC, KZT)")
for (const { _id, placedAt, status, total } of orders) {
  print([_id, placedAt.toISOString().slice(0, 10), status, total].join("  "))
}
