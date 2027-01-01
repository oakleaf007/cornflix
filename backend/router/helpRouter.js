import express from "express";
import {
	deleteQA,
	getAllQA,
	postANS,
	postQS,
} from "../controller/helpController.js";
import { adminAuth } from "../middleware/auth.js";

const router = express.Router();

router.post("/", postQS);
router.post("/:id/answer", adminAuth, postANS);
router.delete("/:id", adminAuth, deleteQA);

router.get("/", getAllQA);

export default router;
