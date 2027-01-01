// this router has controller included
// it was part of a quick testing admin panel and securing it from unauth access
// move the function to the controller and keep the router

import { timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import express from "express";
import jwt from "jsonwebtoken";
import { getJwtSecret } from "../middleware/auth.js";
import Admin from "../models/Adminx.js";

const router = express.Router();

const bootstrapKeyMatches = (candidate, expected) => {
	if (typeof candidate !== "string") return false;

	const candidateBuffer = Buffer.from(candidate);
	const expectedBuffer = Buffer.from(expected);
	return (
		candidateBuffer.length === expectedBuffer.length &&
		timingSafeEqual(candidateBuffer, expectedBuffer)
	);
};

const createAdminToken = (admin) =>
	jwt.sign(
		{ id: admin._id.toString(), email: admin.email, role: "admin" },
		getJwtSecret(),
		{ expiresIn: "1h" },
	);

router.post("/login", async (req, res) => {
	const { email, password, bootstrapKey } = req.body ?? {};

	if (!email || !password)
		return res.status(400).json({ message: "email and password required" });

	try {
		const existingAdmin = await Admin.findOne({});

		if (!existingAdmin) {
			if (!process.env.ADMIN_BOOTSTRAP_KEY) {
				return res
					.status(503)
					.json({ message: "Admin setup is not configured" });
			}
			if (!bootstrapKeyMatches(bootstrapKey, process.env.ADMIN_BOOTSTRAP_KEY)) {
				return res.status(401).json({ message: "Invalid setup credentials" });
			}

			getJwtSecret();
			const hashpass = await bcrypt.hash(password, 10);
			const admin = new Admin({ email, password: hashpass });
			await admin.save();
			return res.status(201).json({
				message: "Admin created",
				token: createAdminToken(admin),
				admin: { email: admin.email },
			});
		} else {
			if (existingAdmin.email !== email) {
				return res.status(401).json({ message: "invalid credentials" });
			}

			const match = await bcrypt.compare(password, existingAdmin.password);
			if (!match)
				return res.status(401).json({ message: "invalid credentials" });

			res.json({
				message: "Admin logged in",
				token: createAdminToken(existingAdmin),
				admin: { email: existingAdmin.email },
			});
		}
	} catch (err) {
		console.error(err);

		res.status(500).json({ message: "server error" });
	}
});

export default router;
