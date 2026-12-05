require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");
const { warnIfEmailNotConfigured } = require("./config/email");

const authRoutes = require("./routes/auth.routes");
const academicRoutes = require("./routes/academic.routes");
const examRoutes = require("./routes/exam.routes");
const adminRoutes = require("./routes/admin.routes");

const app = express();
const PORT = process.env.PORT || 5000;

warnIfEmailNotConfigured();
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000" }));
app.use(express.json());
app.use("/uploads/materials", (req, res, next) => {
    if (req.query.download === "1") {
        res.attachment(path.basename(req.path));
    }
    next();
});
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.get("/api/health", (req, res) => {
    res.json({ status: "ok", service: "ExitPrep API" });
});

app.use("/api/auth", authRoutes);
app.use("/api", academicRoutes);
app.use("/api", examRoutes);
app.use("/api/admin", adminRoutes);

connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`ExitPrep backend running on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error("Failed to start server:", err.message);
        process.exit(1);
    });