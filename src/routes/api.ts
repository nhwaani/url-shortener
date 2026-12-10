import { Hono } from "hono";
import type { MiddlewareHandler } from "hono";
import { z } from "zod";
import { db } from "../db";
import { links } from "../db/schema";
import { eq, desc } from "drizzle-orm";

const api = new Hono();

// Simple slug generator
function generateSlug(): string {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let slug = "";
  for (let i = 0; i < 6; i++) {
    slug += chars[Math.floor(Math.random() * chars.length)];
  }
  return slug;
}

// Auth middleware
const requireAdmin: MiddlewareHandler = async (c, next) => {
  const adminToken = process.env.ADMIN_TOKEN ?? "dev-token";
  const auth = c.req.header("Authorization") ?? "";
  const token = auth.replace("Bearer ", "");
  if (!token || token !== adminToken) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  await next();
};

const CreateLinkSchema = z.object({
  url: z.string().url(),
  slug: z.string().min(1).max(32).optional(),
});

// Create a short link
api.post("/links", requireAdmin, async (c) => {
  const body = CreateLinkSchema.safeParse(await c.req.json());
  if (!body.success) {
    return c.json({ error: "Invalid input", details: body.error.flatten() }, 400);
  }

  const { url, slug } = body.data;
  const finalSlug = slug ?? generateSlug();

  const existing = await db.select().from(links).where(eq(links.slug, finalSlug)).limit(1);
  if (existing.length > 0) {
    return c.json({ error: "Slug already taken" }, 409);
  }

  await db.insert(links).values({ slug: finalSlug, url }).execute();

  return c.json({ slug: finalSlug, url }, 201);
});

// List all links
api.get("/links", requireAdmin, async (c) => {
  const all = await db.select().from(links).orderBy(desc(links.createdAt)).limit(100).execute();
  return c.json(all);
});

export default api;