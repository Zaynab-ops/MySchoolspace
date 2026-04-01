import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import schoolsRouter from "./schools";
import studentsRouter from "./students";
import feeStructuresRouter from "./fee-structures";
import invoicesRouter from "./invoices";
import paymentsRouter from "./payments";
import smsRouter from "./sms";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(schoolsRouter);
router.use(studentsRouter);
router.use(feeStructuresRouter);
router.use(invoicesRouter);
router.use(paymentsRouter);
router.use(smsRouter);
router.use(dashboardRouter);

export default router;
