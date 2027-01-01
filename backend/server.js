import path from "node:path";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";

// router import

import adminloginroute from "./router/adminloginrouter.js";
import bannerRoute from "./router/bannerRouter.js";
import contactRoute from "./router/contactRoute.js";
import coverRoute from "./router/coverRouter.js";
import helpRoute from "./router/helpRouter.js";
import movieRoute from "./router/movieRouter.js";
import uploadMovieRoute from "./router/movietomongo.js";
import userProfile from "./router/userProfile.js";
import userRoute from "./router/userRoute.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// mongo connection

console.log("mongo URI:", process.env.mongouri);

mongoose
	.connect(process.env.mongouri)
	.then(() => console.log("Mongo connected"))
	.catch((err) => console.error("Mongo error:", err));

// serving apis

app.use("/api/contact", contactRoute);

app.use("/api/questions", helpRoute);

app.use("/api/banners", bannerRoute);

app.use("/api/movie", movieRoute);

app.use("/api/cover", coverRoute);

app.use("/api/postmovie", uploadMovieRoute);

app.use("/api/adminlogin", adminloginroute);

app.use("/api/sign", userRoute);

app.use("/api/userProfile", userProfile);

// serving webpages

app.use("/", express.static("frontend"));

app.get("/", (_req, res) => {
	res.sendFile(path.join(process.cwd(), "frontend", "index.html"));
});

app.get("/home", (_req, res) => {
	res.sendFile(path.join(process.cwd(), "frontend", "home.html"));
});

app.get("/watch", (_req, res) => {
	res.sendFile(path.join(process.cwd(), "frontend", "movie.html"));
});

app.get("/help", (_req, res) => {
	res.sendFile(path.join(process.cwd(), "frontend", "help.html"));
});

app.get("/signin", (_req, res) => {
	res.sendFile(path.join(process.cwd(), "frontend", "signin.html"));
});

app.get("/signup", (_req, res) => {
	res.sendFile(path.join(process.cwd(), "frontend", "signup.html"));
});
app.get("/forgot", (_req, res) => {
	res.sendFile(path.join(process.cwd(), "frontend", "forgotpass.html"));
});

app.get("/updatepass", (_req, res) => {
	res.sendFile(path.join(process.cwd(), "frontend", "updatepass.html"));
});

// admin serving

app.use("/adminx", express.static(path.join(process.cwd(), "admin")));

app.get("/xadminx", (_req, res) => {
	res.sendFile(path.join(process.cwd(), "admin", "adminx-login.html"));
});
app.get("/helpx", (_req, res) => {
	res.sendFile(path.join(process.cwd(), "admin", "admin-help.html"));
});

app.get("/badmin", (_req, res) => {
	res.sendFile(path.join(process.cwd(), "admin", "adminx.html"));
});

// server

const port = 5000;
app.listen(port, "0.0.0.0", () => {
	console.log("Server running on http://localhost:5000");
});
