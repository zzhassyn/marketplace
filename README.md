# Multi-seller marketplace

Assignment 3 · Data Modeling · SE-2527

[Zhassyn Zhalynuly](https://github.com/zzhassyn), [Bakhtiyar Temirlan](https://github.com/bahtiartemirlan3-alt) and [Temur Dias](https://github.com/WestikpoloDs)

A buyer can pay for items from several shops in one order. The cart points to current listings. The receipt keeps the price paid for each item.

## Model

- [Report](docs/a3/A3_Zhalynuly_Zhassyn_SE-2527.pdf)
- [Entity relationships](docs/a3/ERD.png) ([draw.io](docs/a3/ERD.drawio))
- [MongoDB collections](docs/a3/CRD.png) ([draw.io](docs/a3/CRD.drawio))
- [One sample per collection](data/samples)

## Run the example

Start a local MongoDB server on port 27017. From the repository root, run this command with MongoDB Shell installed.

```sh
mongosh --quiet --file demo.js
```

The script loads the samples into `marketplace_a3_demo` and adds a second shop, a pen and a mixed order. Running it again replaces the same demo records by ID.

1. The notebook costs 1,800 KZT at Arqa Stationery.
2. The stationery list shows the 450 KZT pen first.
3. Order O402 totals 2,700 KZT for a notebook and two pens. The earlier order O401 still shows 3,200 KZT for two notebooks bought at 1,600 KZT each.
