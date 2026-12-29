// Q06, operation 6. What do buyer C001's cart items cost at current listing prices?
db = db.getSiblingDB("marketplace_midterm")
const lines = db.carts.aggregate([
  { $match: { _id: "C001" } },
  { $unwind: "$items" },
  { $lookup: {
    from: "products", localField: "items.productId",
    foreignField: "_id", as: "product"
  } },
  { $unwind: "$product" },
  { $project: {
    _id: 0, productId: "$product._id", quantity: "$items.quantity",
    unitPrice: "$product.price", lineTotal: {
      $multiply: ["$items.quantity", "$product.price"]
    }
  } },
  { $sort: { productId: 1 } }
]).toArray()

for (const { productId, quantity, unitPrice, lineTotal } of lines) {
  print(productId + ": " + quantity + " x " + unitPrice + " = " + lineTotal + " KZT")
}
