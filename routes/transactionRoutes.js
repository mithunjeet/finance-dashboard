import express from "express"
import { getTransactions, getTransaction,createTransaction,updateTransaction,deleteTransaction,} from "../controllers/transactionController.js"
import protect from "../middleware/auth.js"
import authorize from "../middleware/roleCheck.js"

const router = express.Router()

router.use(protect)

router.get("/", getTransactions)

router.get("/:id", getTransaction)

router.post("/", authorize("admin"), createTransaction)

router.put("/:id", authorize("admin"), updateTransaction)

router.delete("/:id", authorize("admin"), deleteTransaction)

export default router