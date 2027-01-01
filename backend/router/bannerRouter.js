import express from "express";
import { upload } from "../cloudinary.js";
import {
	deleteBanner,
	getBanners,
	sendLink,
	uploadBanner,
} from "../controller/bannerController.js";
import { adminAuth } from "../middleware/auth.js";

const router = express.Router();

router.post("/upload", adminAuth, upload.single("banner"), uploadBanner);
router.post("/link", adminAuth, sendLink);
router.get("/", getBanners);
router.delete("/:id", adminAuth, deleteBanner);

export default router;
