import { pgTable, serial, text, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const placementsTable = pgTable("nb_placements", {
  id: serial("id").primaryKey(),
  role: text("role").notNull(),
  company: text("company").notNull(),
  location: text("location").notNull(),
  track: text("track").notNull(),
  duration: integer("duration").notNull(),
  salary: integer("salary").notNull(),
  mentor: text("mentor").notNull(),
  project: text("project").notNull(),
  commitment: boolean("commitment").notNull(),
  funding: text("funding").notNull().default(""),
});
export const insertPlacementSchema = createInsertSchema(placementsTable).omit({ id: true });
export type InsertPlacement = z.infer<typeof insertPlacementSchema>;

export const applicationsTable = pgTable("nb_applications", {
  id: serial("id").primaryKey(),
  placementId: integer("placement_id").notNull().references(() => placementsTable.id).unique(),
  name: text("name").notNull(),
  portfolio: text("portfolio").notNull(),
  status: text("status").notNull(),
});
export const insertApplicationSchema = createInsertSchema(applicationsTable).omit({ id: true });
export type InsertApplication = z.infer<typeof insertApplicationSchema>;

export const cohortTable = pgTable("nb_cohort", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  company: text("company").notNull(),
  mentor: text("mentor").notNull(),
  month: integer("month").notNull(),
  checkIn: text("check_in").notNull(),
  progress: integer("progress").notNull(),
  decision: text("decision").notNull().default("Pending"),
});
export const insertCohortSchema = createInsertSchema(cohortTable).omit({ id: true });
export type InsertCohort = z.infer<typeof insertCohortSchema>;
