const mongoose = require("mongoose");
const Sale = require("../models/Sale");
const Product = require("../models/Product");
const Customer = require("../models/Customer");
const IdempotencyKey = require("../models/IdempotencyKey");
const { invalidateAnalyticsCache } = require("../utils/cache");

// POST /api/sales
const createSale = async (req, res) => {
  const idempotencyKey = req.header("Idempotency-Key");
  const ownerId = req.user.id;

  if (idempotencyKey) {
    const existing = await IdempotencyKey.findOne({ key: idempotencyKey, owner: ownerId });
    if (existing) {
      return res.status(201).json(existing.response);
    }
  }

  const session = await mongoose.startSession();

  try {
    const { customer, products } = req.body;

    if (!customer || !Array.isArray(products) || products.length === 0) {
      return res.status(400).json({
        message: "Customer and at least one product are required",
      });
    }

    // Merge duplicate product rows in the same request so stock validation cannot be bypassed
    const qtyMap = new Map();
    for (const item of products) {
      if (!item.product || !Number.isInteger(item.quantity) || item.quantity <= 0) {
        return res.status(400).json({
          message: "Each product must have a valid ID and positive integer quantity",
        });
      }
      const key = item.product.toString();
      qtyMap.set(key, (qtyMap.get(key) || 0) + item.quantity);
    }

    let responsePayload;

    await session.withTransaction(async () => {
      const customerExists = await Customer.findOne({
        _id: customer,
        owner: ownerId,
      }).session(session);

      if (!customerExists) {
        const err = new Error("Customer not found");
        err.statusCode = 404;
        throw err;
      }

      let totalAmount = 0;
      const lineItems = [];

      // Sort product IDs deterministically to prevent lock-order deadlocks
      const sortedEntries = [...qtyMap.entries()].sort(([a], [b]) => a.localeCompare(b));

      for (const [productId, quantity] of sortedEntries) {
        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: productId,
            owner: ownerId,
            quantity: { $gte: quantity },
          },
          { $inc: { quantity: -quantity } },
          { new: true, session }
        );

        if (!updatedProduct) {
          const existingProduct = await Product.findOne({
            _id: productId,
            owner: ownerId,
          }).session(session);

          const err = new Error(
            existingProduct
              ? `Insufficient stock for "${existingProduct.name}". Available: ${existingProduct.quantity}, Requested: ${quantity}`
              : "Product not found"
          );
          err.statusCode = existingProduct ? 409 : 404;
          throw err;
        }

        totalAmount += updatedProduct.sellingPrice * quantity;
        lineItems.push({
          product: updatedProduct._id,
          quantity,
          priceAtSale: updatedProduct.sellingPrice,
          categorySnapshot: updatedProduct.category,
        });
      }

      const [sale] = await Sale.create(
        [
          {
            customer,
            products: lineItems,
            totalAmount,
            owner: ownerId,
          },
        ],
        { session }
      );

      responsePayload = {
        message: "Sale created successfully",
        sale,
      };

      if (idempotencyKey) {
        await IdempotencyKey.create(
          [{ key: idempotencyKey, owner: ownerId, response: responsePayload }],
          { session }
        );
      }
    });

    await invalidateAnalyticsCache(ownerId);

    return res.status(201).json(responsePayload);
  } catch (error) {
    if (error.code === 11000 && idempotencyKey) {
      const saved = await IdempotencyKey.findOne({
        key: idempotencyKey,
        owner: ownerId,
      });
      if (saved) {
        return res.status(201).json(saved.response);
      }
    }

    const status = error.statusCode || 500;
    return res.status(status).json({
      message: status === 500 ? "Server error" : error.message,
      ...(status === 500 && { error: error.message }),
    });
  } finally {
    await session.endSession();
  }
};

// GET /api/sales (supports optional cursor pagination while remaining backward-compatible)
const getSales = async (req, res) => {
  try {
    const query = { owner: req.user.id };
    const isPaginated = Boolean(req.query.cursor || req.query.limit);
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);

    if (req.query.cursor) {
      query.createdAt = { $lt: new Date(req.query.cursor) };
    }

    let dbQuery = Sale.find(query)
      .sort({ createdAt: -1 })
      .populate("customer", "name")
      .populate("products.product", "name sellingPrice")
      .lean();

    if (isPaginated) {
      dbQuery = dbQuery.limit(limit + 1);
    }

    const sales = await dbQuery;

    if (!isPaginated) {
      return res.status(200).json(sales);
    }

    const hasNextPage = sales.length > limit;
    if (hasNextPage) sales.pop();
    const nextCursor = hasNextPage ? sales[sales.length - 1].createdAt.toISOString() : null;

    return res.status(200).json({ data: sales, nextCursor, hasNextPage });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET /api/sales/:id
const getSaleById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid sale ID" });
    }

    const sale = await Sale.findOne({
      _id: id,
      owner: req.user.id,
    })
      .populate("customer", "name phone address")
      .populate("products.product", "name sellingPrice")
      .lean();

    if (!sale) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    return res.status(200).json(sale);
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  createSale,
  getSales,
  getSaleById,
};