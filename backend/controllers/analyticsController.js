const mongoose = require("mongoose");
const Product = require("../models/Product");
const Customer = require("../models/Customer");
const Sale = require("../models/Sale");
const { getCache, setCache } = require("../utils/cache");

// GET /api/analytics/dashboard
const getDashboardStats = async (req, res) => {
  try {
    const owner = req.user.id;
    const cacheKey = `analytics:dashboard:${owner}`;
    const cached = await getCache(cacheKey);
    if (cached) return res.status(200).json(cached);

    const [
      totalProducts,
      totalCustomers,
      totalSales,
      revenueResult,
      lowStockProducts,
    ] = await Promise.all([
      Product.countDocuments({ owner }),
      Customer.countDocuments({ owner }),
      Sale.countDocuments({ owner }),
      Sale.aggregate([
        {
          $match: {
            owner: Sale.db.base.Types.ObjectId.createFromHexString(owner),
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$totalAmount" },
          },
        },
      ]),
      Product.countDocuments({
        owner,
        quantity: { $lt: 10 },
      }),
    ]);

    const totalRevenue = revenueResult.length ? revenueResult[0].total : 0;
    const payload = {
      totalProducts,
      totalCustomers,
      totalSales,
      totalRevenue,
      lowStockProducts,
    };

    await setCache(cacheKey, payload, 300);
    return res.status(200).json(payload);
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET /api/analytics/charts
const getChartData = async (req, res) => {
  try {
    const cacheKey = `analytics:charts:${req.user.id}`;
    const cached = await getCache(cacheKey);
    if (cached) return res.status(200).json(cached);

    const ownerId = mongoose.Types.ObjectId.createFromHexString(req.user.id);

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const last30DaysStart = new Date(startOfToday);
    last30DaysStart.setDate(last30DaysStart.getDate() - 29);

    const last12MonthsStart = new Date(now.getFullYear(), now.getMonth() - 11, 1);

    const [saleFacets, productFacets, customerFacets] = await Promise.all([
      Sale.aggregate([
        { $match: { owner: ownerId } },
        {
          $facet: {
            revenueTrend: [
              { $match: { createdAt: { $gte: last30DaysStart } } },
              {
                $group: {
                  _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                  revenue: { $sum: "$totalAmount" },
                  orders: { $sum: 1 },
                },
              },
              { $sort: { _id: 1 } },
            ],
            monthlyRevenue: [
              { $match: { createdAt: { $gte: last12MonthsStart } } },
              {
                $group: {
                  _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
                  revenue: { $sum: "$totalAmount" },
                  orders: { $sum: 1 },
                },
              },
              { $sort: { _id: 1 } },
            ],
            totals: [
              {
                $group: {
                  _id: null,
                  totalRevenue: { $sum: "$totalAmount" },
                  totalOrders: { $sum: 1 },
                },
              },
            ],
            unitStats: [
              { $unwind: "$products" },
              {
                $group: {
                  _id: null,
                  totalUnits: { $sum: "$products.quantity" },
                },
              },
            ],
            todayStats: [
              { $match: { createdAt: { $gte: startOfToday } } },
              {
                $group: {
                  _id: null,
                  revenue: { $sum: "$totalAmount" },
                  orders: { $sum: 1 },
                },
              },
            ],
            monthStats: [
              { $match: { createdAt: { $gte: startOfMonth } } },
              {
                $group: {
                  _id: null,
                  revenue: { $sum: "$totalAmount" },
                  orders: { $sum: 1 },
                },
              },
            ],
            topProducts: [
              { $unwind: "$products" },
              {
                $lookup: {
                  from: "products",
                  localField: "products.product",
                  foreignField: "_id",
                  as: "productInfo",
                },
              },
              { $unwind: "$productInfo" },
              {
                $group: {
                  _id: "$products.product",
                  name: { $first: "$productInfo.name" },
                  category: { $first: "$productInfo.category" },
                  unitsSold: { $sum: "$products.quantity" },
                  revenue: {
                    $sum: {
                      $multiply: [
                        "$products.quantity",
                        { $ifNull: ["$products.priceAtSale", "$productInfo.sellingPrice"] },
                      ],
                    },
                  },
                },
              },
              { $sort: { unitsSold: -1 } },
            ],
            revenueByCategory: [
              { $unwind: "$products" },
              {
                $lookup: {
                  from: "products",
                  localField: "products.product",
                  foreignField: "_id",
                  as: "productInfo",
                },
              },
              { $unwind: "$productInfo" },
              {
                $group: {
                  _id: { $ifNull: ["$products.categorySnapshot", "$productInfo.category"] },
                  revenue: {
                    $sum: {
                      $multiply: [
                        "$products.quantity",
                        { $ifNull: ["$products.priceAtSale", "$productInfo.sellingPrice"] },
                      ],
                    },
                  },
                  unitsSold: { $sum: "$products.quantity" },
                },
              },
              { $sort: { revenue: -1 } },
            ],
            topCustomers: [
              {
                $group: {
                  _id: "$customer",
                  totalSpent: { $sum: "$totalAmount" },
                  orderCount: { $sum: 1 },
                },
              },
              { $sort: { totalSpent: -1 } },
              { $limit: 5 },
              {
                $lookup: {
                  from: "customers",
                  localField: "_id",
                  foreignField: "_id",
                  as: "customerInfo",
                },
              },
              { $unwind: "$customerInfo" },
              {
                $project: {
                  _id: 1,
                  name: "$customerInfo.name",
                  totalSpent: 1,
                  orderCount: 1,
                },
              },
            ],
            recentSales: [
              { $sort: { createdAt: -1 } },
              { $limit: 5 },
              {
                $lookup: {
                  from: "customers",
                  localField: "customer",
                  foreignField: "_id",
                  as: "customerInfo",
                },
              },
              { $unwind: "$customerInfo" },
              {
                $project: {
                  invoiceNumber: 1,
                  totalAmount: 1,
                  createdAt: 1,
                  paymentStatus: 1,
                  customerName: "$customerInfo.name",
                },
              },
            ],
          },
        },
      ]),
      Product.aggregate([
        { $match: { owner: ownerId } },
        {
          $facet: {
            byCategory: [
              {
                $group: {
                  _id: "$category",
                  totalQuantity: { $sum: "$quantity" },
                  inventoryValue: { $sum: { $multiply: ["$quantity", "$purchasePrice"] } },
                  productCount: { $sum: 1 },
                },
              },
              { $sort: { inventoryValue: -1 } },
            ],
            totals: [
              {
                $group: {
                  _id: null,
                  inventoryValue: { $sum: { $multiply: ["$quantity", "$purchasePrice"] } },
                  grossInventoryValue: { $sum: { $multiply: ["$quantity", "$sellingPrice"] } },
                },
              },
            ],
            lowStock: [
              { $match: { quantity: { $lt: 10 } } },
              { $project: { name: 1, category: 1, quantity: 1 } },
              { $sort: { quantity: 1 } },
              { $limit: 10 },
            ],
            allProducts: [{ $project: { name: 1, category: 1, quantity: 1 } }],
          },
        },
      ]),
      Customer.aggregate([
        { $match: { owner: ownerId } },
        {
          $facet: {
            recent: [
              { $sort: { createdAt: -1 } },
              { $limit: 5 },
              { $project: { name: 1, phone: 1, createdAt: 1 } },
            ],
            growth: [
              { $match: { createdAt: { $gte: last12MonthsStart } } },
              {
                $group: {
                  _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
                  newCustomers: { $sum: 1 },
                },
              },
              { $sort: { _id: 1 } },
            ],
          },
        },
      ]),
    ]);

    const sf = saleFacets[0];
    const pf = productFacets[0];
    const cf = customerFacets[0];

    const totals = sf.totals[0] || { totalRevenue: 0, totalOrders: 0 };
    const unitStats = sf.unitStats[0] || { totalUnits: 0 };
    const todayStats = sf.todayStats[0] || { revenue: 0, orders: 0 };
    const monthStats = sf.monthStats[0] || { revenue: 0, orders: 0 };
    const invTotals = pf.totals[0] || { inventoryValue: 0, grossInventoryValue: 0 };

    const averageOrderValue = totals.totalOrders
      ? Math.round(totals.totalRevenue / totals.totalOrders)
      : 0;

    const averageItemsPerOrder = totals.totalOrders
      ? Number((unitStats.totalUnits / totals.totalOrders).toFixed(1))
      : 0;

    const topProducts = sf.topProducts || [];
    const topSelling = [...topProducts].sort((a, b) => b.unitsSold - a.unitsSold).slice(0, 5);
    const highestRevenue = [...topProducts].sort((a, b) => b.revenue - a.revenue).slice(0, 5);
    const slowMoving = [...topProducts].sort((a, b) => a.unitsSold - b.unitsSold).slice(0, 5);

    const soldIds = new Set(topProducts.map((p) => p._id.toString()));
    const neverSoldProducts = (pf.allProducts || [])
      .filter((p) => !soldIds.has(p._id.toString()))
      .slice(0, 10);

    const payload = {
      revenueTrend: sf.revenueTrend,
      monthlyRevenue: sf.monthlyRevenue,
      todayStats,
      monthStats,
      orderStats: {
        averageOrderValue,
        totalUnitsSold: unitStats.totalUnits,
        averageItemsPerOrder,
      },
      inventoryStats: invTotals,
      topSelling,
      highestRevenue,
      slowMoving,
      neverSoldProducts,
      inventoryByCategory: pf.byCategory,
      revenueByCategory: sf.revenueByCategory,
      topCustomers: sf.topCustomers,
      recentSales: sf.recentSales,
      recentCustomers: cf.recent,
      lowStockList: pf.lowStock,
      customerGrowth: cf.growth,
    };

    await setCache(cacheKey, payload, 300);
    return res.status(200).json(payload);
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  getDashboardStats,
  getChartData,
};