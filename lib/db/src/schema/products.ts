import {
  date,
  integer,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const PRODUCT_CATEGORIES = [
  "perfume",
  "cologne",
  "body_wash",
  "lotion",
  "cream",
  "beard_oil",
  "beard_butter",
  "beard_balm",
] as const;

export const PRODUCT_INTENSITIES = ["light", "moderate", "strong"] as const;
export const PRODUCT_GENDERS = ["male", "female", "unisex"] as const;

export const productsTable = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  brand: text("brand").notNull(),
  category: text("category").notNull(),
  notes: text("notes").array().notNull().default([]),
  intensity: text("intensity"),
  volumeMl: numeric("volume_ml", { mode: "number" }),
  amountRemainingPercent: integer("amount_remaining_percent")
    .notNull()
    .default(100),
  price: numeric("price", { mode: "number" }),
  purchaseDate: date("purchase_date", { mode: "string" }),
  gender: text("gender"),
  imageUrl: text("image_url"),
  personalNotes: text("personal_notes"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const insertProductSchema = createInsertSchema(productsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof productsTable.$inferSelect;
