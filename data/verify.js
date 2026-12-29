db = db.getSiblingDB("marketplace_midterm")

function check(collection, field, target) {
  const invalid = db[collection].aggregate([
    { $project: { references: { $ifNull: ["$" + field, []] } } },
    { $unwind: "$references" },
    { $lookup: {
      from: target, localField: "references", foreignField: "_id", as: "match"
    } },
    { $match: { match: { $size: 0 } } },
    { $count: "missing" }
  ]).toArray()[0]?.missing || 0
  print(collection + "." + field + " -> " + target + ": " + invalid + " missing")
  if (invalid) throw new Error("Missing reference")
}

check("products", "seller.id", "sellers")
check("carts", "_id", "customers")
check("carts", "items.productId", "products")
check("orders", "customerId", "customers")
check("orders", "items.productId", "products")
check("orders", "items.sellerId", "sellers")

const staleCopies = db.products.aggregate([
  { $lookup: { from: "sellers", localField: "seller.id", foreignField: "_id", as: "owner" } },
  { $match: { $expr: { $ne: ["$seller.name", { $first: "$owner.name" }] } } },
  { $count: "count" }
]).toArray()[0]?.count || 0

const wrongSellers = db.orders.aggregate([
  { $unwind: "$items" },
  { $lookup: { from: "products", localField: "items.productId", foreignField: "_id", as: "listing" } },
  { $match: { $expr: { $ne: ["$items.sellerId", { $first: "$listing.seller.id" }] } } },
  { $count: "count" }
]).toArray()[0]?.count || 0

printjson({ staleCopies, wrongSellers })
if (staleCopies || wrongSellers) throw new Error("Seller data mismatch")

const futureOrders = db.orders.countDocuments({
  placedAt: { $gt: db.adminCommand({ hello: 1 }).localTime }
})
print("Orders dated in the future: " + futureOrders)
if (futureOrders) throw new Error("Order date is in the future")

for (const name of ["sellers", "products", "customers", "carts", "orders"]) {
  print(name + ": " + db[name].countDocuments())
}
