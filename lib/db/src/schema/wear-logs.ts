import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const WEAR_TODAY_DESTINATIONS = [
  "office",
  "casual",
  "date_night",
  "formal",
  "gym",
  "travel",
  "staying_home",
  "custom",
] as const;

export const WEAR_TODAY_SCENT_VIBES = [
  "fresh_clean",
  "professional",
  "confident",
  "sexy",
  "warm_cozy",
  "luxurious",
  "relaxed",
  "bold",
] as const;

export const WEAR_TODAY_TIMES_OF_DAY = [
  "morning",
  "afternoon",
  "evening",
  "night",
] as const;

/**
 * A "Wear Today" recommendation the user chose to keep — either flagged as a
 * favorite for quick reuse, logged to their wear journal, or both. Both
 * actions persist to the same row (rather than separate tables) since a
 * single generated recommendation is the natural unit being saved.
 */
export const wearLogsTable = pgTable("wear_logs", {
  id: serial("id").primaryKey(),
  primaryProductId: integer("primary_product_id").notNull(),
  bodySprayProductId: integer("body_spray_product_id"),
  beardProductId: integer("beard_product_id"),
  destination: text("destination").notNull(),
  customDestination: text("custom_destination"),
  scentVibe: text("scent_vibe").notNull(),
  temperatureF: integer("temperature_f").notNull(),
  timeOfDay: text("time_of_day").notNull(),
  compatibilityScore: integer("compatibility_score").notNull(),
  confidenceScore: integer("confidence_score").notNull(),
  longevity: text("longevity").notNull(),
  projection: text("projection").notNull(),
  reason: text("reason").notNull(),
  isFavorite: boolean("is_favorite").notNull().default(false),
  inJournal: boolean("in_journal").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertWearLogSchema = createInsertSchema(wearLogsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertWearLog = z.infer<typeof insertWearLogSchema>;
export type WearLog = typeof wearLogsTable.$inferSelect;
