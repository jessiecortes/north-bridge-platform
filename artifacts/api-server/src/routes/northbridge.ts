import { Router, type IRouter } from "express";
import { eq, count } from "drizzle-orm";
import { db, placementsTable, applicationsTable, cohortTable } from "@workspace/db";
import {
  CreatePlacementBody, CreatePlacementResponse, ListPlacementsResponse,
  CreateApplicationBody, CreateApplicationResponse, ListApplicationsResponse,
  ListCohortResponse, UpdateCohortDecisionBody, UpdateCohortDecisionParams,
  UpdateCohortDecisionResponse, GetImpactResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/placements", async (_req, res): Promise<void> => {
  res.json(ListPlacementsResponse.parse(await db.select().from(placementsTable).orderBy(placementsTable.id)));
});

router.post("/placements", async (req, res): Promise<void> => {
  const parsed = CreatePlacementBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Complete all placement fields with a valid salary and an 8–12 month duration." }); return;
  }
  const p = parsed.data;
  if (!p.commitment || [p.role, p.company, p.location, p.mentor, p.project].some(v => !v.trim()) ||
      p.project.trim().length < 20 || p.mentor.trim().length < 5 || !Number.isInteger(p.duration) || !Number.isInteger(p.salary)) {
    res.status(400).json({ error: "A named mentor and title, scoped project, and permanent hiring decision commitment are mandatory." }); return;
  }
  const [placement] = await db.insert(placementsTable).values({
    ...p, role: p.role.trim(), company: p.company.trim(), location: p.location.trim(),
    mentor: p.mentor.trim(), project: p.project.trim(), funding: p.funding ?? "",
  }).returning();
  res.status(201).json(CreatePlacementResponse.parse(placement));
});

router.get("/applications", async (_req, res): Promise<void> => {
  res.json(ListApplicationsResponse.parse(await db.select().from(applicationsTable).orderBy(applicationsTable.id)));
});

router.post("/applications", async (req, res): Promise<void> => {
  const parsed = CreateApplicationBody.safeParse(req.body);
  if (!parsed.success || !/^https?:\/\//i.test(parsed.data.portfolio)) {
    res.status(400).json({ error: "Provide a valid https:// GitHub or portfolio link." }); return;
  }
  const [placement] = await db.select().from(placementsTable).where(eq(placementsTable.id, parsed.data.placementId));
  if (!placement) { res.status(404).json({ error: "Placement not found." }); return; }
  const [application] = await db.insert(applicationsTable).values({
    ...parsed.data, name: "Alex Rivera", status: "Submitted — Mentor Review Scheduled",
  }).onConflictDoUpdate({
    target: applicationsTable.placementId,
    set: { portfolio: parsed.data.portfolio },
  }).returning();
  res.status(201).json(CreateApplicationResponse.parse(application));
});

router.get("/cohort", async (_req, res): Promise<void> => {
  res.json(ListCohortResponse.parse(await db.select().from(cohortTable).orderBy(cohortTable.id)));
});

router.patch("/cohort/:id/decision", async (req, res): Promise<void> => {
  const params = UpdateCohortDecisionParams.safeParse(req.params);
  const parsed = UpdateCohortDecisionBody.safeParse(req.body);
  if (!params.success || !parsed.success) {
    res.status(400).json({ error: "Choose a valid cohort member and conversion decision." }); return;
  }
  const [member] = await db.update(cohortTable).set(parsed.data).where(eq(cohortTable.id, params.data.id)).returning();
  if (!member) { res.status(404).json({ error: "Cohort member not found." }); return; }
  res.json(UpdateCohortDecisionResponse.parse(member));
});

router.get("/impact", async (_req, res): Promise<void> => {
  const [cohort, applications] = await Promise.all([
    db.select({ total: count() }).from(cohortTable),
    db.select({ total: count() }).from(applicationsTable),
  ]);
  res.json(GetImpactResponse.parse({
    conversionTarget: 78, retentionBenchmark: 91,
    activePlacements: cohort[0]?.total ?? 0, submittedApplications: applications[0]?.total ?? 0,
    baseline: [
      { name: "Non-STEM", value: 92 },
      { name: "Computer & Info Science", value: 86 },
      { name: "High-Ranking University STEM", value: 84 },
      { name: "Top-Tier CS", value: 77 },
    ],
    evaluation: [
      { name: "Employment in Canada", participants: 91, control: 78 },
      { name: "Permanent Role Conversion", participants: 78, control: 52 },
    ],
  }));
});

export default router;
