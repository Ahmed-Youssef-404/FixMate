import { pgTable, serial, integer, real, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { serviceRequestsTable } from "./service_requests";
import { techniciansTable } from "./technicians";

export const quoteStatusEnum = pgEnum("quote_status", [
  "pending",
  "negotiating",
  "accepted",
  "rejected",
  "expired",
]);

export const quotesTable = pgTable("quotes", {
  id: serial("id").primaryKey(),
  requestId: integer("request_id").notNull().references(() => serviceRequestsTable.id, { onDelete: "cascade" }),
  technicianId: integer("technician_id").notNull().references(() => techniciansTable.id),
  inspectionPrice: real("inspection_price").notNull(),
  estimatedRepairPrice: real("estimated_repair_price").notNull(),
  estimatedArrivalHours: real("estimated_arrival_hours").notNull(),
  estimatedDurationHours: real("estimated_duration_hours").notNull(),
  notes: text("notes"),
  status: quoteStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertQuoteSchema = createInsertSchema(quotesTable).omit({ id: true, createdAt: true });
export type InsertQuote = z.infer<typeof insertQuoteSchema>;
export type Quote = typeof quotesTable.$inferSelect;
