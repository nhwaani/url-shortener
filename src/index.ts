import { Hono } from "hono";
import { serveStatic } from "hono/bun";
import api from "./routes/api";
import redirect from "./routes/redirect";

const app = new Hono();

// Health check
app.get("/health", (c) => c.json({ status: "ok" }));

// API routes
app.route("/api", api);

// Redirect routes (catch slugs)
app.route("/", redirect);

// Serve static web UI
app.get("/", serveStatic({ path: "./public/index.html" }));

const port = parseInt(process.env.PORT ?? "3000", 10);

export default {
  port,
  fetch: app.fetch,
};

console.log(`Server running on http://localhost:${port}`);