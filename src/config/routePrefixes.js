/**
 * Prefijos de API alineados con el frontend futuro en innovacionmedica.net:
 * - Público: innovacionmedica.net/ (marketing; sin prefijo API aquí)
 * - Portal cliente: innovacionmedica.net/portal  →  /api/portal
 * - Staff/Admin: innovacionmedica.net/dashboard  →  /api/dashboard
 *
 * Con otro dominio o subdominio, solo cambias las variables de sitio en .env;
 * los prefijos de API pueden mantenerse para no romper clientes móviles o integraciones.
 */
const API_ROOT = "/api";

const ROUTE_PREFIXES = {
  portal: `${API_ROOT}/portal`,
  dashboard: `${API_ROOT}/dashboard`,
};

module.exports = { API_ROOT, ROUTE_PREFIXES };
