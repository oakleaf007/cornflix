import express from "express";
import {
	sendOtpController,
	signin,
	signup,
	updatePass,
	verifyOtp,
} from "../controller/userController.js";
import { passwordResetAuth } from "../middleware/auth.js";

const router = express.Router();

router.post("/signup", signup);

router.post("/signin", signin);

router.post("/sendotp", sendOtpController);
router.post("/getotp", verifyOtp);
router.post("/updatepass", passwordResetAuth, updatePass);

router.get("/test", (_req, res) => {
	res.json({ message: " user Router working" });
});

export default router;
