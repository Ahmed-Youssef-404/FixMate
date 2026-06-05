import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import categoriesRouter from "./categories";
import techniciansRouter from "./technicians";
import requestsRouter from "./requests";
import quotesRouter from "./quotes";
import quoteActionsRouter from "./quote-actions";
import reviewsRouter from "./reviews";
import messagesRouter from "./messages";
import statsRouter from "./stats";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/categories", categoriesRouter);
router.use("/technicians", techniciansRouter);
router.use("/requests", requestsRouter);
router.use("/requests/:requestId/quotes", quotesRouter);
router.use("/requests/:requestId/messages", messagesRouter);
router.use("/quotes", quoteActionsRouter);
router.use("/technicians", reviewsRouter);
router.use("/reviews", reviewsRouter);
router.use("/stats", statsRouter);
router.use("/admin", adminRouter);

export default router;
