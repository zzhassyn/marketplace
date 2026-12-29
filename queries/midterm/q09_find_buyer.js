// Q09, operation 9. Which account matches the buyer's normalized email address?
db = db.getSiblingDB("marketplace_midterm")
const email = " Buyer1@Example.Test ".trim().toLowerCase()
printjson(db.customers.findOne({ email }, { name: 1, email: 1 }))
