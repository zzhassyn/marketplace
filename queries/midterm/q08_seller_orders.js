// Q08, operation 8. Which recent non-cancelled order lines can seller S001 fulfill or review?
db = db.getSiblingDB("marketplace_midterm")
const orders = db.orders.aggregate([
  { $match: {
    "items.sellerId": "S001",
    status: { $not: { $in: ["cancelled"] } },
    $or: [{ status: { $ne: "delivered" } }, { placedAt: { $gt: ISODate("2026-06-01") } }]
  } },
  { $sort: { placedAt: -1, _id: -1 } },
  { $limit: 3 },
  { $project: { status: 1, products: {
    $map: {
      input: { $filter: { input: "$items", as: "line", cond: { $eq: ["$$line.sellerId", "S001"] } } },
      as: "line", in: "$$line.productId"
    }
  } } }
]).toArray()

for (const order of orders) {
  print([order._id, order.status, order.products.join(", ")].join("  "))
}
