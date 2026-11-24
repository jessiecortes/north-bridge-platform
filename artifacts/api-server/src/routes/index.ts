import { Router, type IRouter } from "express";
import healthRouter from "./health";
import northbridgeRouter from "./northbridge";

const router: IRouter = Router();

router.use(healthRouter);
router.use(northbridgeRouter);

export default router;
