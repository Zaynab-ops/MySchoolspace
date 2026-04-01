import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import schoolsRouter from "./schools";
import parentsRouter from "./parents";
import studentsRouter from "./students";
import staffRouter from "./staff";
import academicYearsRouter from "./academic-years";
import subjectsRouter from "./subjects";
import gradesRouter from "./grades";
import feeStructuresRouter from "./fee-structures";
import invoicesRouter from "./invoices";
import paymentsRouter from "./payments";
import mpesaRouter from "./mpesa";
import smsRouter from "./sms";
import auditLogsRouter from "./audit-logs";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(schoolsRouter);
router.use(parentsRouter);
router.use(studentsRouter);
router.use(staffRouter);
router.use(academicYearsRouter);
router.use(subjectsRouter);
router.use(gradesRouter);
router.use(feeStructuresRouter);
router.use(invoicesRouter);
router.use(paymentsRouter);
router.use(mpesaRouter);
router.use(smsRouter);
router.use(auditLogsRouter);
router.use(dashboardRouter);

export default router;
