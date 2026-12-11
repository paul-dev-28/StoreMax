const request = require("supertest");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const { MongoMemoryReplSet } = require("mongodb-memory-server");
const app = require("../app");
const User = require("../models/User");
const Customer = require("../models/Customer");
const Product = require("../models/Product");
const Sale = require("../models/Sale");

describe("StoreMax Sale Transactions, Concurrency & Idempotency", () => {
  let replSet;
  let token;
  let userId;
  let customerId;

  beforeAll(async () => {
    process.env.JWT_SECRET = "test_secret_key";
    replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
    await mongoose.connect(replSet.getUri());

    const user = await User.create({
      name: "Test Owner",
      email: "owner@storemax.test",
      password: "hashed_password",
      isVerified: true,
    });
    userId = user._id;
    token = jwt.sign({ id: userId.toString() }, process.env.JWT_SECRET);

    const customer = await Customer.create({
      name: "Aarav Sharma",
      phone: "9876543210",
      address: "Durgapur, WB",
      owner: userId,
    });
    customerId = customer._id.toString();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await replSet.stop();
  });

  test("prevents overselling when 10 concurrent requests race for 3 units", async () => {
    const product = await Product.create({
      name: "Mechanical Keyboard",
      category: "Electronics",
      purchasePrice: 1200,
      sellingPrice: 2000,
      quantity: 3,
      owner: userId,
    });

    const requests = Array.from({ length: 10 }, () =>
      request(app)
        .post("/api/sales")
        .set("Authorization", `Bearer ${token}`)
        .send({
          customer: customerId,
          products: [{ product: product._id.toString(), quantity: 1 }],
        })
    );

    const responses = await Promise.all(requests);
    const created = responses.filter((r) => r.status === 201);
    const conflicted = responses.filter((r) => r.status === 409);

    expect(created).toHaveLength(3);
    expect(conflicted).toHaveLength(7);

    const updated = await Product.findById(product._id);
    expect(updated.quantity).toBe(0);
  });

  test("deduplicates retries using Idempotency-Key without double-deducting stock", async () => {
    const product = await Product.create({
      name: "USB-C Hub",
      category: "Accessories",
      purchasePrice: 500,
      sellingPrice: 900,
      quantity: 5,
      owner: userId,
    });

    const payload = {
      customer: customerId,
      products: [{ product: product._id.toString(), quantity: 2 }],
    };

    const [res1, res2] = await Promise.all([
      request(app)
        .post("/api/sales")
        .set("Authorization", `Bearer ${token}`)
        .set("Idempotency-Key", "idem-uuid-12345")
        .send(payload),
      request(app)
        .post("/api/sales")
        .set("Authorization", `Bearer ${token}`)
        .set("Idempotency-Key", "idem-uuid-12345")
        .send(payload),
    ]);

    expect(res1.status).toBe(201);
    expect(res2.status).toBe(201);
    expect(res1.body.sale._id).toBe(res2.body.sale._id);

    const updated = await Product.findById(product._id);
    expect(updated.quantity).toBe(3);

    const salesCount = await Sale.countDocuments({ "products.product": product._id });
    expect(salesCount).toBe(1);
  });
});