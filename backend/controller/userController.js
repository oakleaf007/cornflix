import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getJwtSecret } from "../middleware/auth.js";
import User from "../models/user.js";
import sendOtp from "../services/email.js";

// signup for new user
export const signup = async (req, res) => {
	try {
		const { email, name, gender, pass, confirm } = req.body;
		if (!email || !pass || !gender || !name || !confirm)
			return res.status(400).json({ message: "All field required" });

		const existingUser = await User.findOne({ email });

		if (existingUser) {
			return res.status(409).json({ message: "Email already registered" });
		}
		if (pass !== confirm) {
			return res.json({ ok: false, message: "confirm password not matched" });
		}

		const hashpass = await bcrypt.hash(pass, 10);

		const newUser = new User({ email, name, gender, pass: hashpass });
		await newUser.save();

		res.status(201).json({
			ok: true,
			message: "User created successfully",
			newUser: { email: newUser.email, name: newUser.name },
		});
	} catch (err) {
		console.error(err);
		res.status(500).json({ message: " Server error" });
	}
};

// this is for login
export const signin = async (req, res) => {
	try {
		const { email, pass } = req.body;

		if (!email || !pass) {
			return res.status(400).json({ message: "Email and password required" });
		}
		const user = await User.findOne({ email });

		if (!user) {
			return res
				.status(404)
				.json({ message: "User not found , Please register." });
		}

		const validPass = await bcrypt.compare(pass, user.pass);
		if (!validPass) {
			return res.status(401).json({ message: "Invalid Credential" });
		}

		const token = jwt.sign(
			{ id: user._id, email: user.email, name: user.name },
			getJwtSecret(),
			{ expiresIn: "1h" },
		);

		res.status(200).json({
			message: "login successfull",
			token,
			user: { id: user._id, name: user.name, email: user.email },
		});
	} catch (err) {
		console.log("Error: ", err);
		return res.status(500).json({ message: "Server Error" });
	}
};

// sending otp

export const sendOtpController = async (req, res) => {
	try {
		const { email } = req.body;

		const user = await User.findOne({ email });
		if (!user) {
			return res.status(404).json({ message: "user not found" });
		}
		const otp = crypto.randomInt(100000, 999999).toString();
		user.otp = otp;
		user.otpExpires = Date.now() + 5 * 60 * 1000;
		user.passwordResetVersion = (user.passwordResetVersion || 0) + 1;
		await user.save();

		await sendOtp(email, otp);
		res.json({ message: "OTP sent", mailid: user.email });
	} catch (err) {
		console.error("error during sending otp", err);
		res.status(500).json({ message: "server error" });
	}
};

// verify otp and proceed to update
export const verifyOtp = async (req, res) => {
	try {
		const { email, otp } = req.body;

		if (!otp || !email) {
			return res.status(400).json({
				message: "Invalid OTP or Invalid data recieved",
			});
		}
		const user = await User.findOne({ email });
		if (!user) {
			return res.status(404).json({ message: "user not found" });
		}

		if (!user.otpExpires || user.otpExpires < Date.now()) {
			return res.status(400).json({ message: "otp expired" });
		}

		if (user.otp !== otp) {
			return res.status(400).json({ message: "Invalid OTP" });
		}

		const jwtSecret = getJwtSecret();
		const verifiedUser = await User.findOneAndUpdate(
			{
				_id: user._id,
				otp,
				otpExpires: { $gt: new Date() },
			},
			{
				$inc: { passwordResetVersion: 1 },
				$unset: { otp: 1, otpExpires: 1 },
			},
			{ new: true },
		);
		if (!verifiedUser) {
			return res.status(400).json({ message: "Invalid or expired OTP" });
		}

		const resetToken = jwt.sign(
			{
				id: verifiedUser._id.toString(),
				email: verifiedUser.email,
				purpose: "password_reset",
				resetVersion: verifiedUser.passwordResetVersion,
			},
			jwtSecret,
			{ expiresIn: "5m" },
		);

		return res.status(200).json({
			message: "OTP verified successfully",
			mailid: verifiedUser.email,
			id: verifiedUser.id,
			resetToken,
		});
	} catch (err) {
		console.error("Error during otp verification", err);
		res.status(500).json({ message: "Server error" });
	}
};

// update password
export const updatePass = async (req, res) => {
	try {
		const { newPass } = req.body;
		const { email, id, resetVersion } = req.user;
		if (!email || !newPass || !id || !Number.isInteger(resetVersion)) {
			return res
				.status(400)
				.json({ message: "Invalid password reset request" });
		}

		const hashed = await bcrypt.hash(newPass, 10);
		const updatedUser = await User.findOneAndUpdate(
			{ _id: id, email, passwordResetVersion: resetVersion },
			{
				$set: { pass: hashed },
				$inc: { passwordResetVersion: 1 },
				$unset: { otp: 1, otpExpires: 1 },
			},
		);
		if (!updatedUser) {
			return res
				.status(403)
				.json({ message: "Password reset token is no longer valid" });
		}

		return res.status(200).json({ message: "Password updated successfully" });
	} catch (err) {
		console.error(err);
		return res.status(500).json({ message: "Internal Server error" });
	}
};

// getprofile for frontend
export const getProfile = async (req, res) => {
	res.json({
		message: "profile loaded",
		id: req.user.id,
		email: req.user.email,
		name: req.user.name,
	});
};
