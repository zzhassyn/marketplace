// Q01, operation 1. What price, stock and shop name appear on the notebook page?
db = db.getSiblingDB("marketplace_midterm")
printjson(db.products.findOne(
  { _id: "P001" },
  { name: 1, price: 1, stock: 1, "seller.name": 1 }
))
