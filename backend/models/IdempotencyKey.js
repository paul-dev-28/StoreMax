const mongoose = require("mongoose");

const idempotencyKeySchema = new mongoose.Schema({
  key: { type: String, required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  response: { type: Object, required: true },
  createdAt: { type: Date, default: Date.now, expires: 86400 },
});

idempotencyKeySchema.index({ key: 1, owner: 1 }, { unique: true });

module.exports = mongoose.model("IdempotencyKey", idempotencyKeySchema);