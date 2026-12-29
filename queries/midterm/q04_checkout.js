// Q04, operation 4. Can buyer C002 check out both items, reserve stock and clear the cart?
const session = db.getMongo().startSession()
const shop = session.getDatabase("marketplace_midterm")
const orderId = "O9001"
const customerId = "C002"
const placedAt = db.adminCommand({ hello: 1 }).localTime
let order

try {
  session.withTransaction(() => {
    order = shop.orders.findOne({ _id: orderId, customerId })
    if (order) return

    const cart = shop.carts.findOne({ _id: customerId })
    if (!cart) throw new Error("No active cart")
    const items = cart.items.map(({ productId, quantity }) => {
      const product = shop.products.findOne({ _id: productId })
      if (!product) throw new Error("Listing missing: " + productId)
      const reserved = shop.products.updateOne(
        { _id: productId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } }
      )
      if (reserved.modifiedCount !== 1) throw new Error("Insufficient stock: " + productId)
      return { productId, sellerId: product.seller.id, name: product.name,
        unitPrice: product.price, quantity }
    })

    order = {
      _id: orderId, customerId, placedAt, status: "paid", items,
      total: items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
    }
    shop.orders.insertOne(order)
    shop.carts.deleteOne({ _id: customerId })
  }, { writeConcern: { w: "majority" } })
  print(order._id + " total: " + order.total + " KZT")
  print("Cart cleared: " + (shop.carts.findOne({ _id: customerId }) === null))
  for (const { productId } of order.items) {
    print(productId + " stock: " + shop.products.findOne({ _id: productId }).stock)
  }
} finally {
  session.endSession()
}
