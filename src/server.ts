import { buildApp } from "./app.js";
import { env } from "./env.js";

const app = await buildApp();

app.listen({ port: env.PORT, host: "0.0.0.0" }).then(() => {
  console.log(`HTTP server running on port ${env.PORT}`);
});
