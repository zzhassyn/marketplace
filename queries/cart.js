db = db.getSiblingDB("marketplace_a3_demo")

const customerId = "C301"
const quantity = 3

if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
  throw new Error("Quantity must be an integer from 1 to 10")
}

print("Cart before update")
printjson(db.carts.findOne({ _id: customerId }))

const result = db.carts.updateOne(
  { _id: customerId, "items.productId": "P201" },
  { $set: { "items.$.quantity": quantity } }
)

if (result.matchedCount === 0) {
  throw new Error("Cart item P201 is missing. Run demo.js first.")
}

const updatedCart = db.carts.findOne({ _id: customerId })
print("Cart after update")
printjson(updatedCart)

const product = db.products.findOne({ _id: "P201" }, { name: 1, price: 1 })
const cartItem = updatedCart.items.find((item) => item.productId === "P201")

print("Current P201 cart item total")
printjson({
  productId: product._id,
  name: product.name,
  unitPrice: product.price,
  quantity: cartItem.quantity,
  lineTotal: product.price * cartItem.quantity
})

const orders = [
  {
    _id: "O403",
    customerId: customerId,
    placedAt: ISODate("2026-10-20T08:10:00Z"),
    status: "delivered",
    items: [
      { productId: "P202", sellerId: "S102", name: "Black gel pen", unitPrice: 450, quantity: 4 }
    ],
    total: 1800
  },
  {
    _id: "O404",
    customerId: customerId,
    placedAt: ISODate("2026-10-22T14:30:00Z"),
    status: "shipped",
    items: [
      { productId: "P201", sellerId: "S101", name: "A5 dotted notebook", unitPrice: 1800, quantity: 2 }
    ],
    total: 3600
  }
]

for (const order of orders) {
  db.orders.replaceOne({ _id: order._id }, order, { upsert: true })
}

print("Recent orders")
printjson(db.orders.find(
  { customerId: customerId },
  { placedAt: 1, status: 1, total: 1 }
).sort({ placedAt: -1, _id: -1 }).limit(10).toArray())
