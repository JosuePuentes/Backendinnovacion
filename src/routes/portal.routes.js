const express = require("express");
const { listMyOrders, getMyOrder } = require("../controllers/orderPortalController");

const router = express.Router();

function requireClient(req, res, next) {
  if (!req.user?.id) {
    return res.status(401).json({ message: "No autenticado" });
  }
  if (req.user.role && req.user.role !== "client") {
    return res.status(403).json({ message: "Área solo para clientes del portal" });
  }
  next();
}

router.use(requireClient);

router.get("/orders", listMyOrders);
router.get("/orders/:id", getMyOrder);

module.exports = router;
