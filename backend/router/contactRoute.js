import express from "express";
import { addContact, getContact } from "../controller/contactControll.js";
import { adminAuth } from "../middleware/auth.js";

const router = express.Router();

router.post("/", adminAuth, addContact);

router.get("/", getContact);

export default router;
