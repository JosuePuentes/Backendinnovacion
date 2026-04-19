const mongoose = require("mongoose");
const { Order } = require("../models/Order");

function allLinesPacked(order) {
  return order.lines.length > 0 && order.lines.every((line) => line.lineStatus === "packed");
}

/**
 * Marca una línea como empacada (después de in_packing).
 * Body: { lineId: string }
 */
async function markLinePacked(req, res) {
  const { id: orderId } = req.params;
  const { lineId } = req.body;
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

  if (order.status !== "in_packing") {
    return res.status(409).json({
      message: "La orden debe estar en in_packing (picking completo) para registrar empaque",
    });
  }

  const line = order.lines.id(lineId);
  if (!line) {
    return res.status(404).json({ message: "Línea no encontrada en la orden" });
  }

  if (line.lineStatus !== "picked") {
    return res.status(409).json({ message: "La línea debe estar recolectada (picked) antes de empacar" });
  }

  line.lineStatus = "packed";
  line.packedAt = new Date();
  line.packedBy = staffId;

  await order.save();

  const populated = await Order.findById(order._id)
    .populate("client", "email fullName role")
    .populate("lines.product", "sku name unit");

  return res.json({
    message: "Línea empacada",
    order: populated,
    allLinesPacked: allLinesPacked(order),
  });
}

module.exports = { markLinePacked, allLinesPacked };
