const mongoose = require("mongoose");
const Counter = require("./Counter");

const saleSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: [true, "Customer is required"],
    },
    products: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: [true, "Product is required"],
        },
        quantity: {
          type: Number,
          required: [true, "Quantity is required"],
          min: [1, "Quantity must be at least 1"],
        },
        priceAtSale: {
          type: Number,
        },
        categorySnapshot: {
          type: String,
        },
      },
    ],
    totalAmount: {
      type: Number,
      required: [true, "Total amount is required"],
    },
    invoiceNumber: {
      type: String,
      unique: true,
      sparse: true,
    },
    paymentStatus: {
      type: String,
      enum: ["paid", "partial", "due"],
      default: "paid",
    },
    amountPaid: {
      type: Number,
      default: 0,
    },
    balanceDue: {
      type: Number,
      default: 0,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

saleSchema.pre("save", async function (next) {
  if (!this.isNew) return next();

  const year = new Date().getFullYear();
  const counterId = `invoice-${year}`;
  const session = this.$session();

  let counter = await Counter.findByIdAndUpdate(
    counterId,
    { $inc: { seq: 1 } },
    { new: true, upsert: true, session }
  );

  if (counter.seq === 1) {
    const existingCount = await this.constructor
      .countDocuments({ invoiceNumber: new RegExp(`^INV-${year}`) })
      .session(session);

    if (existingCount > 0) {
      counter = await Counter.findByIdAndUpdate(
        counterId,
        { $max: { seq: existingCount + 1 } },
        { new: true, session }
      );
    }
  }

  this.invoiceNumber = `INV-${year}${String(counter.seq).padStart(4, "0")}`;

  if (this.paymentStatus === "paid") {
    this.amountPaid = this.totalAmount;
    this.balanceDue = 0;
  }

  next();
});

saleSchema.index({ customer: 1, createdAt: -1 });
saleSchema.index({ owner: 1, createdAt: -1 });

module.exports = mongoose.model("Sale", saleSchema);