const express = require("express");
const cors = require("cors");
const { ROUTE_PREFIXES } = require("./config/routePrefixes");
const { devUser } = require("./middleware/devUser");
const portalRoutes = require("./routes/portal.routes");
const dashboardRoutes = require("./routes/dashboard.routes");

function createApp() {
  const app = express();

  const corsOrigins = [
    process.env.PUBLIC_SITE_URL,
    process.env.PORTAL_SITE_URL,
    process.env.DASHBOARD_SITE_URL,
  ].filter(Boolean);

  app.use(
    cors({
      origin: corsOrigins.length ? corsOrigins : true,
      credentials: true,
    })
  );
  app.use(express.json());
  app.use(devUser);

  app.get("/health", (_req, res) => {
    res.json({
      ok: true,
      service: "innovacionmedica-back",
      routes: {
        portal: ROUTE_PREFIXES.portal,
        dashboard: ROUTE_PREFIXES.dashboard,
      },
    });
  });

  app.use(ROUTE_PREFIXES.portal, portalRoutes);
  app.use(ROUTE_PREFIXES.dashboard, dashboardRoutes);

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ message: "Error interno" });
  });

  return app;
}

module.exports = { createApp };
