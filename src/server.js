require("dotenv").config();
const { createApp } = require("./app");
const { connectDb } = require("./config/db");
const { ROUTE_PREFIXES } = require("./config/routePrefixes");

const port = Number(process.env.PORT) || 4000;

async function main() {
  await connectDb();
  const app = createApp();
  app.listen(port, () => {
    console.log(`API en http://localhost:${port}`);
    console.log(`Portal (cliente): http://localhost:${port}${ROUTE_PREFIXES.portal}`);
    console.log(`Dashboard (staff): http://localhost:${port}${ROUTE_PREFIXES.dashboard}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
