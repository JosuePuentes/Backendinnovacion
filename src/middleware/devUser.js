/**
 * Solo desarrollo: simula un usuario staff/admin vía header.
 * En producción, sustituir por middleware JWT que rellene req.user.
 *
 * Headers opcionales:
 *   x-dev-user-id: ObjectId del usuario
 *   x-dev-role: admin | staff | client
 */
function devUser(req, res, next) {
  if (process.env.NODE_ENV === "production" && !process.env.ALLOW_DEV_HEADERS) {
    return next();
  }
  const role = (req.header("x-dev-role") || "staff").toLowerCase();
  const id = req.header("x-dev-user-id") || "000000000000000000000001";
  req.user = { id, role };
  next();
}

module.exports = { devUser };
