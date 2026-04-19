const mongoose = require("mongoose");

const ORDER_STATUSES = [
  "order_placed",
  "in_picking",
  "in_packing",
  "invoiced",
  "shipped",
];

const LINE_STATUSES = ["pending", "picked", "packed"];

const orderLineSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    quantityOrdered: { type: Number, required: true, min: 1 },
    quantityPicked: { type: Number, default: 0, min: 0 },
    /** Lote asignado en picking (trazabilidad insumos médicos) */
    assignedBatchId: { type: mongoose.Schema.Types.ObjectId },
    lineStatus: {
      type: String,
      enum: LINE_STATUSES,
      default: "pending",
    },
    pickedAt: { type: Date },
    pickedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    packedAt: { type: Date },
    packedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { _id: true }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true, sparse: true, trim: true },
    client: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "order_placed",
    },
    lines: [orderLineSchema],
    shippingAddress: {
      label: String,
      street: String,
      city: String,
      region: String,
      postalCode: String,
      country: String,
    },
    notesInternal: { type: String, trim: true },
  },
  { timestamps: true }
);

orderSchema.pre("save", async function assignOrderNumber() {
  if (this.orderNumber) return;
  const OrderModel = this.constructor;
  const count = await OrderModel.countDocuments();
  this.orderNumber = `IM-${String(count + 1).padStart(6, "0")}`;
});

module.exports = {
  Order: mongoose.model("Order", orderSchema),
  ORDER_STATUSES,
  LINE_STATUSES,
};
