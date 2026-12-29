// Q05, operation 5. Can buyer C001 set the notebook quantity to three in the existing cart?
db = db.getSiblingDB("marketplace_midterm")
const change = db.carts.updateOne(
  { _id: "C001", "items.productId": "P001" },
  { $set: { "items.$.quantity": 3 } }
)
if (change.matchedCount !== 1) throw new Error("Cart line is missing")
for (const item of db.carts.findOne({ _id: "C001" }).items) {
  print(item.productId + " quantity: " + item.quantity)
}
