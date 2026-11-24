import { db, placementsTable, cohortTable } from "@workspace/db";
import { sql } from "drizzle-orm";

/** Demo fixtures only; never replace data entered during a presentation. */
export async function seedDemo(): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(73911825)`);
    const placements = await tx.select({ id: placementsTable.id }).from(placementsTable).limit(1);
    if (placements.length === 0) {
      await tx.insert(placementsTable).values([
        {
          role: "Junior Customer & User Research Analyst", company: "EnergyShield Technologies",
          location: "Toronto, ON", track: "Customer Research", duration: 12, salary: 52000,
          mentor: "Maya Lin, VP of Product", commitment: true, funding: "Co-funded via NRC IRAP YEP",
          project: "Interview 40+ industrial facility managers, analyze pilot survey data, and deliver Q3 product roadmap recommendations.",
        },
        {
          role: "Technical Content & Developer Relations Associate", company: "VeloGrid AI",
          location: "Waterloo, ON", track: "Technical Content", duration: 10, salary: 54000,
          mentor: "Devon Patel, Staff Developer Advocate", commitment: true, funding: "",
          project: "Build 12 end-to-end API tutorials, host bi-weekly live developer demos, and track documentation adoption metrics.",
        },
        {
          role: "Junior Embedded & Telemetry Engineer", company: "HarbourSense Robotics",
          location: "Toronto, ON", track: "Software & Data", duration: 12, salary: 58000,
          mentor: "Marcus Vance, Lead Systems Engineer", commitment: true, funding: "NRC IRAP YEP Eligible",
          project: "Build automated sensor validation pipelines and deploy live field diagnostics.",
        },
        {
          role: "Product Research & Onboarding Specialist", company: "ClearMed HealthTech",
          location: "Vancouver, BC", track: "Customer Research", duration: 8, salary: 50000,
          mentor: "Dr. Elena Rostova, Head of Clinical UX", commitment: true, funding: "",
          project: "Run hospital clinician usability studies and synthesize onboarding friction reports.",
        },
      ]);
    }
    const cohort = await tx.select({ id: cohortTable.id }).from(cohortTable).limit(1);
    if (cohort.length === 0) {
      await tx.insert(cohortTable).values([
        { name: "Priya Sharma", role: "Customer Research Analyst", company: "EnergyShield Technologies", mentor: "Maya Lin", month: 10, checkIn: "Green", progress: 85 },
        { name: "Noah Tremblay", role: "Developer Relations Associate", company: "VeloGrid AI", mentor: "Devon Patel", month: 8, checkIn: "Green", progress: 72 },
        { name: "Amara Okafor", role: "Embedded & Telemetry Engineer", company: "HarbourSense Robotics", mentor: "Marcus Vance", month: 6, checkIn: "Amber", progress: 48 },
        { name: "Liam Chen", role: "Product Research Specialist", company: "ClearMed HealthTech", mentor: "Dr. Elena Rostova", month: 7, checkIn: "Green", progress: 90 },
      ]);
    }
  });
}
