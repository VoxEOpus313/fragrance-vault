import { Router, type IRouter } from "express";
import healthRouter from "./health";
import productsRouter from "./products";
import combosRouter from "./combos";
import dashboardRouter from "./dashboard";
import wearTodayRouter from "./wear-today";
import fragranceLookupRouter from "./fragrance-lookup";

const router: IRouter = Router();

router.use(healthRouter);
router.use(productsRouter);
router.use(combosRouter);
router.use(dashboardRouter);
router.use(wearTodayRouter);
router.use(fragranceLookupRouter);

export default router;
