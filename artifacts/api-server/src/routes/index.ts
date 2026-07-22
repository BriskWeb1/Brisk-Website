import { Router, type IRouter } from "express";
import healthRouter from "./health";
import profileRouter from "./profile";
import dashboardRouter from "./dashboard";
import projectsRouter from "./projects";
import tasksRouter from "./tasks";
import eventsRouter from "./events";
import meetingsRouter from "./meetings";
import financeRouter from "./finance";
import invoicesRouter from "./invoices";
import employeesRouter from "./employees";
import clientsRouter from "./clients";
import notesRouter from "./notes";
import notificationsRouter from "./notifications";
import billingRouter from "./billing";
import projectCollabRouter from "./project-collab";
import gmailRouter from "./gmail";

const router: IRouter = Router();

router.use(healthRouter);
router.use(profileRouter);
router.use(dashboardRouter);
router.use(projectsRouter);
router.use(tasksRouter);
router.use(eventsRouter);
router.use(meetingsRouter);
router.use(financeRouter);
router.use(invoicesRouter);
router.use(employeesRouter);
router.use(clientsRouter);
router.use(notesRouter);
router.use(notificationsRouter);
router.use(billingRouter);
router.use(projectCollabRouter);
router.use(gmailRouter);

export default router;
