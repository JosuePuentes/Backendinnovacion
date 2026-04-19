const mongoose = require("mongoose");
const { Order } = require("../models/Order");
const { Product } = require("../models/Product");

function allLinesPicked(order) {
  return order.lines.every(
    (line) => line.lineStatus === "picked" || line.lineStatus === "packed"
  );
}

function everyPickedQuantityMatches(order) {
  return order.lines.every((line) => line.quantityPicked >= line.quantityOrdered);
}

/**
 * Marca una línea como recolectada (picked) y, si corresponde,
 * pasa la orden a in_picking y luego a in_packing cuando todas las líneas estén listas.
 *
 * Body: { lineId: string, quantityPicked?: number, assignedBatchId?: string }
 */
async function markLineCollected(req, res) {
  const { id: orderId } = req.params;
  const { lineId, quantityPicked, assignedBatchId } = req.body;
  const staffId = req.user?.id;

  if (!mongoose.isValidObjectId(orderId)) {
    return res.status(400).json({ message: "orderId inválido" });
  }
  if (!lineId || !mongoose.isValidObjectId(lineId)) {
    return res.status(400).json({ message: "lineId es obligatorio y debe ser un ObjectId válido" });
  }

  const order = await Order.findById(orderId);
  if (!order) {
    return res.status(404).json({ message: "Orden no encontrada" });
  }

  if (["invoiced", "shipped"].includes(order.status)) {
    return res.status(409).json({ message: "La orden ya no admite picking" });
  }

  const line = order.lines.id(lineId);
  if (!line) {
    return res.status(404).json({ message: "Línea no encontrada en la orden" });
  }

  if (line.lineStatus === "packed") {
    return res.status(409).json({ message: "La línea ya está empacada" });
  }

  const qty =
    quantityPicked != null ? Number(quantityPicked) : line.quantityOrdered - line.quantityPicked;
  if (!Number.isFinite(qty) || qty <= 0) {
    return res.status(400).json({ message: "quantityPicked inválida" });
  }

  const newPicked = line.quantityPicked + qty;
  if (newPicked > line.quantityOrdered) {
    return res.status(400).json({ message: "quantityPicked supera lo pedido en la línea" });
  }

  if (assignedBatchId) {
    if (!mongoose.isValidObjectId(assignedBatchId)) {
      return res.status(400).json({ message: "assignedBatchId inválido" });
    }
    const product = await Product.findById(line.product).select("batches");
    if (!product) {
      return res.status(404).json({ message: "Producto de la línea no encontrado" });
    }
    const batch = product.batches.id(assignedBatchId);
    if (!batch) {
      return res.status(404).json({ message: "Lote no encontrado en el producto" });
    }
    if (batch.expirationDate < new Date()) {
      return res.status(400).json({ message: "El lote seleccionado está vencido" });
    }
    line.assignedBatchId = batch._id;
  }

  line.quantityPicked = newPicked;
  if (newPicked >= line.quantityOrdered) {
    line.lineStatus = "picked";
    line.pickedAt = new Date();
    line.pickedBy = staffId;
  }

  if (order.status === "order_placed") {
    order.status = "in_picking";
  }

  if (allLinesPicked(order) && everyPickedQuantityMatches(order)) {
    order.status = "in_packing";
  }

  await order.save();

  const populated = await Order.findById(order._id)
    .populate("client", "email fullName role")
    .populate("lines.product", "sku name unit batches");

  return res.json({
    message: "Línea actualizada",
    order: populated,
  });
}

module.exports = { markLineCollected, allLinesPicked };
