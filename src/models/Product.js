const mongoose = require("mongoose");

const batchSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0 },
    expirationDate: { type: Date, required: true },
    manufacturingDate: { type: Date },
    receivedAt: { type: Date, default: () => new Date() },
    notes: { type: String, trim: true },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true, unique: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    unit: { type: String, trim: true, default: "unidad" },
    category: { type: String, trim: true },
    requiresBatchTracking: { type: Boolean, default: true },
    batches: [batchSchema],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ "batches.expirationDate": 1 });

module.exports = { Product: mongoose.model("Product", productSchema) };
