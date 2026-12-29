# Multi-seller marketplace

Assignment 3 · Data Modeling · SE-2527

[Zhassyn Zhalynuly](https://github.com/zzhassyn), [Bakhtiyar Temirlan](https://github.com/bahtiartemirlan3-alt) and [Temur Dias](https://github.com/WestikpoloDs)

A buyer can pay for items from several shops in one order. The cart points to current listings. The receipt keeps the price paid for each item.

## Model

- [Entity relationships](docs/a3/ERD.png) ([draw.io](docs/a3/ERD.drawio))
- [MongoDB collections](docs/a3/CRD.png) ([draw.io](docs/a3/CRD.drawio))
- [One sample per collection](data/samples)

## Run the examples

Start a local MongoDB server on port 27017. From the repository root, run these commands with MongoDB Shell installed.

```sh
mongosh --quiet --file demo.js
mongosh --quiet --file queries/products.js
mongosh --quiet --file queries/cart.js
```

`demo.js` loads the base samples into `marketplace_a3_demo`, resets the original cart quantity, and adds a second shop, a pen, and a mixed order (`O402`). The additional scripts load extra demo records by ID and run team queries:

- [`demo.js`](demo.js): checks product `P201` (1,800 KZT at Arqa Stationery), lists available stationery by price, and reads recent orders (`O402` at 2,700 KZT while earlier `O401` keeps 3,200 KZT for two notebooks at 1,600 KZT each).
- [`queries/products.js`](queries/products.js): adds shops `S103`–`S104` and products `P203`–`P206`, lists all Alma Office listings (`P203`, `P204`, `P206`), filters available products in the 500–2,000 KZT range (`P203`, `P201`, `P205`), and filters available Alma Office items up to 2,000 KZT (`P203`).
- [`queries/cart.js`](queries/cart.js): validates and updates the `P201` cart quantity to `3` (live total 5,400 KZT), adds sample orders `O403`–`O404`, and displays the buyer's recent order history.
