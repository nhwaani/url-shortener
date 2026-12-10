import { Hono } from "hono";
import { db } from "../db";
import { links } from "../db/schema";
import { eq } from "drizzle-orm";

const redirect = new Hono();

// Redirect short slug to long URL
redirect.get("/:slug", async (c) => {
  const slug = c.req.param("slug");

  const result = await db.select().from(links).where(eq(links.slug, slug)).limit(1);
  if (result.length === 0) {
    return c.json({ error: "Link not found" }, 404);
  }

  const link = result[0];

  // Increment click count
  await db.update(links).set({ clicks: link.clicks + 1 }).where(eq(links.slug, slug)).execute();

  return c.redirect(link.url, 302);
});

export default redirect;