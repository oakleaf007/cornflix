import express from "express";
import { getProfile } from "../controller/userController.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

router.get("/profile", auth, getProfile);

router.get("/test", (_req, res) => {
	res.json({ message: " profile Router working" });
});

export default router;
