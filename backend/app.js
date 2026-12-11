const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const { rateLimit } = require("express-rate-limit");

const app = express();

app.use(helmet());
app.use(compression());
app.use(cors());
app.use(express.json({ limit: "100kb" }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many authentication requests, please try again later." },
});

app.use("/api/auth",      authLimiter, require("./routes/auth"));
app.use("/api/products",  require("./routes/products"));
app.use("/api/customers", require("./routes/customers"));
app.use("/api/sales",     require("./routes/sales"));
app.use("/api/analytics", require("./routes/analytics"));

app.get("/", (req, res) => {
  res.json({ message: "Inventory & Sales API is running" });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    message: err.statusCode ? err.message : "Something went wrong",
    ...(process.env.NODE_ENV !== "production" && { error: err.message }),
  });
});

module.exports = app;