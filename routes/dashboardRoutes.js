import express from "express";
import {
  getSummary,getCategoryBreakdown,getMonthlyTrends,  getRecentActivity,getWeeklyTrends,} from "../controllers/dashboardController.js"
import protect from "../middleware/auth.js"
import authorize from "../middleware/roleCheck.js"

const router = express.Router()

router.use(protect)

router.get("/summary", getSummary)

router.get("/recent-activity", getRecentActivity)

router.get("/category-breakdown", authorize("analyst", "admin"), getCategoryBreakdown)

router.get("/monthly-trends", authorize("analyst", "admin"), getMonthlyTrends)

router.get("/weekly-trends", authorize("analyst", "admin"), getWeeklyTrends)

export default router