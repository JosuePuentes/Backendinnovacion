const mongoose = require("mongoose");
const { Order } = require("../models/Order");

/** Listado del cliente autenticado (placeholder: filtra por req.user.id). */
async function listMyOrders(req, res) {
  const clientId = req.user?.id;
  if (!clientId || !mongoose.isValidObjectId(clientId)) {
    return res.status(401).json({ message: "Cliente no identificado" });
  }

  const orders = await Order.find({ client: clientId })
    .sort({ createdAt: -1 })
    .populate("lines.product", "sku name")
    .lean();

  res.json({ orders });
}

async function getMyOrder(req, res) {
  const clientId = req.user?.id;
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: "id inválido" });
  }

  const order = await Order.findOne({ _id: id, client: clientId })
    .populate("lines.product", "sku name unit batches.expirationDate batches.code")
    .lean();

  if (!order) {
    return res.status(404).json({ message: "Orden no encontrada" });
  }

  res.json({ order });
}

module.exports = { listMyOrders, getMyOrder };
