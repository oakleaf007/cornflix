import jwt from "jsonwebtoken";

export const getJwtSecret = () => {
	if (!process.env.JWT_SECRET) {
		throw new Error("JWT_SECRET is not configured");
	}

	return process.env.JWT_SECRET;
};

const verifyToken = (req, res, next) => {
	const authorization = req.headers.authorization;
	if (!authorization) {
		return res.status(401).json({ message: "No token provided" });
	}

	const [scheme, token, ...extra] = authorization.trim().split(/\s+/);
	if (scheme !== "Bearer" || !token || extra.length > 0) {
		return res.status(401).json({ message: "Invalid authorization header" });
	}

	let secret;
	try {
		secret = getJwtSecret();
	} catch (error) {
		console.error(error.message);
		return res
			.status(500)
			.json({ message: "Authentication is not configured" });
	}

	jwt.verify(token, secret, { algorithms: ["HS256"] }, (err, decoded) => {
		if (err || !decoded || typeof decoded !== "object") {
			return res.status(403).json({ message: "Invalid or expired token" });
		}

		req.user = decoded;
		next();
	});
};

export const auth = (req, res, next) =>
	verifyToken(req, res, () => {
		if (req.user.role === "admin" || req.user.purpose) {
			return res.status(403).json({ message: "User access token required" });
		}

		next();
	});

export const adminAuth = (req, res, next) =>
	verifyToken(req, res, () => {
		if (req.user.role !== "admin") {
			return res.status(403).json({ message: "Admin access required" });
		}

		next();
	});

export const passwordResetAuth = (req, res, next) =>
	verifyToken(req, res, () => {
		if (req.user.purpose !== "password_reset") {
			return res.status(403).json({ message: "Password reset token required" });
		}

		next();
	});
