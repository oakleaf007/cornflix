import express from "express";
import { uploadCover } from "../cloudinary.js";
import { coverUpload } from "../controller/coverUpload.js";
import { adminAuth } from "../middleware/auth.js";

const router = express.Router();

router.post("/cover", adminAuth, uploadCover.single("cover"), coverUpload);

export default router;
