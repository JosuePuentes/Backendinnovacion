/**
 * Placeholder hasta integrar JWT/sesión.
 * Espera req.user = { id, role } (inyectado por tu capa de auth).
 */
function requireStaff(req, res, next) {
  const user = req.user;
  if (!user || !user.role) {
    return res.status(401).json({ message: "No autenticado" });
  }
  if (!["admin", "staff"].includes(user.role)) {
    return res.status(403).json({ message: "Solo personal de almacén o administración" });
  }
  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    const user = req.user;
    if (!user?.role) {
      return res.status(401).json({ message: "No autenticado" });
    }
    if (!roles.includes(user.role)) {
      return res.status(403).json({ message: "Permisos insuficientes" });
    }
    next();
  };
}

module.exports = { requireStaff, requireRole };
