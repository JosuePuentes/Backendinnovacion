const express = require("express");
const { markLineCollected } = require("../controllers/orderPickingController");
const { markLinePacked } = require("../controllers/orderPackingController");
const { requireStaff } = require("../middleware/requireStaff");

const router = express.Router();

router.use(requireStaff);

/** Picking: marcar línea recolectada → puede pasar orden a in_picking / in_packing */
router.patch("/orders/:id/picking/collect", markLineCollected);

/** Packing: marcar línea empacada */
router.patch("/orders/:id/packing/pack", markLinePacked);

module.exports = router;
