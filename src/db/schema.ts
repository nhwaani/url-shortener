import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";

export const links = pgTable("links", {
  slug: text("slug").primaryKey(),
  url: text("url").notNull(),
  clicks: integer("clicks").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});