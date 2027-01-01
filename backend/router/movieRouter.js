import express from "express";
import { uploadVideo } from "../cloudinary.js";
import { uploadMovie } from "../controller/movieUpload.js";
import { adminAuth } from "../middleware/auth.js";

const router = express.Router();

router.post("/upload", adminAuth, uploadVideo.single("file"), uploadMovie);

export default router;
