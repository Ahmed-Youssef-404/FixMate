import { pgTable, text, serial, integer, boolean, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { categoriesTable } from "./categories";

export const techniciansTable = pgTable("technicians", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  categoryId: integer("category_id").notNull().references(() => categoriesTable.id),
  bio: text("bio"),
  yearsOfExperience: integer("years_of_experience").notNull().default(1),
  basePricePerHour: real("base_price_per_hour").notNull().default(100),
  isAvailable: boolean("is_available").notNull().default(true),
  isVerified: boolean("is_verified").notNull().default(false),
  city: text("city").notNull(),
  rating: real("rating").notNull().default(0),
  reviewCount: integer("review_count").notNull().default(0),
  jobCount: integer("job_count").notNull().default(0),
  responseTimeMinutes: integer("response_time_minutes"),
  specialties: text("specialties").array().notNull().default([]),
  coverageAreas: text("coverage_areas").array().notNull().default([]),
  portfolioImages: text("portfolio_images").array().notNull().default([]),
  certifications: text("certifications").array().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertTechnicianSchema = createInsertSchema(techniciansTable).omit({ id: true, createdAt: true });
export type InsertTechnician = z.infer<typeof insertTechnicianSchema>;
export type Technician = typeof techniciansTable.$inferSelect;
