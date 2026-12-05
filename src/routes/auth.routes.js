const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Department = require("../models/Department");
const mongoose = require("mongoose");
const crypto = require("crypto");
const { sendPasswordResetEmail } = require("../config/email");

const router = express.Router();
const PASSWORD_RESET_SUCCESS_MESSAGE =
    "If an account with that email exists, a password reset link has been sent.";

function formatUser(u) {
    return {
        id: u._id.toString(),
        fullName: u.fullName,
        email: u.email,
        university: u.university,
        departmentId: u.departmentId || "",
        role: u.role,
        isActive: u.isActive,
    };
}

function signToken(user) {
    return jwt.sign(
        {
            id: user._id.toString(),
            role: user.role,
            departmentId: user.departmentId || "",
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
}

// POST /api/auth/register
router.post("/register", async (req, res) => {
    try {
        const { fullName, email, password, university, departmentId } = req.body;
        const normalizedDepartmentId =
            typeof departmentId === "string" ? departmentId.trim() : "";

        if (!fullName || !email || !password || !university || !normalizedDepartmentId) {
            return res.status(400).json({ message: "Required fields are missing." });
        }
        if (!mongoose.isValidObjectId(normalizedDepartmentId)) {
            return res.status(400).json({ message: "A valid department is required." });
        }
        const department = await Department.findById(normalizedDepartmentId);
        if (!department) {
            return res.status(404).json({ message: "Department not found." });
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        const existing = await User.findOne({ email: normalizedEmail });
        if (existing) {
            return res.status(409).json({ message: "Email is already registered." });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        // Role is always forced to 'student' on public registration
        const created = await User.create({
            fullName: String(fullName).trim(),
            email: normalizedEmail,
            passwordHash,
            university: String(university).trim(),
            departmentId: normalizedDepartmentId,
            role: "student",
            isActive: true,
        });

        const token = signToken(created);
        return res.status(201).json({
            token,
            user: formatUser(created),
        });
    } catch (err) {
        return res.status(500).json({ message: "Registration failed." });
    }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required." });
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        const validPassword = await bcrypt.compare(password, user.passwordHash);
        if (!validPassword) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        if (!user.isActive) {
            return res.status(403).json({
                message: "Your account has been deactivated. Contact an administrator.",
            });
        }

        const token = signToken(user);
        return res.json({
            token,
            user: formatUser(user),
        });
    } catch (err) {
        return res.status(500).json({ message: "Login failed." });
    }
});

// POST /api/auth/forgot-password
router.post("/forgot-password", async (req, res) => {
    const { email } = req.body || {};
    if (typeof email !== "string" || !email.trim()) {
        return res.status(400).json({ message: "A valid email address is required." });
    }

    try {
        const user = await User.findOne({ email: email.trim().toLowerCase() });
        if (user) {
            const rawToken = crypto.randomBytes(32).toString("hex");
            const resetPasswordToken = crypto
                .createHash("sha256")
                .update(rawToken)
                .digest("hex");
            user.resetPasswordToken = resetPasswordToken;
            user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
            await user.save();

            sendPasswordResetEmail(user.email, rawToken).catch(async (err) => {
                console.error("Failed to send password reset email:", err.message);
                try {
                    await User.updateOne(
                        { _id: user._id, resetPasswordToken },
                        { $unset: { resetPasswordToken: 1, resetPasswordExpires: 1 } }
                    );
                } catch (cleanupError) {
                    console.error(
                        "Failed to clear unusable password reset token:",
                        cleanupError.message
                    );
                }
            });
        }

        return res.json({ message: PASSWORD_RESET_SUCCESS_MESSAGE });
    } catch (err) {
        console.error("Forgot password request failed:", err.message);
        return res.status(500).json({ message: "Unable to process the password reset request." });
    }
});

// POST /api/auth/reset-password
router.post("/reset-password", async (req, res) => {
    const { token, newPassword } = req.body || {};
    if (typeof token !== "string" || !/^[a-f0-9]{64}$/i.test(token)) {
        return res.status(400).json({ message: "This password reset link is invalid or expired." });
    }
    if (typeof newPassword !== "string" || newPassword.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters long." });
    }
    if (Buffer.byteLength(newPassword, "utf8") > 72) {
        return res.status(400).json({ message: "Password must be no more than 72 bytes long." });
    }

    try {
        const resetPasswordToken = crypto
            .createHash("sha256")
            .update(token.toLowerCase())
            .digest("hex");
        const passwordHash = await bcrypt.hash(newPassword, 10);
        const updatedUser = await User.findOneAndUpdate(
            {
                resetPasswordToken,
                resetPasswordExpires: { $gt: new Date() },
            },
            {
                $set: { passwordHash },
                $unset: { resetPasswordToken: 1, resetPasswordExpires: 1 },
            },
            { new: true }
        );

        if (!updatedUser) {
            return res.status(400).json({ message: "This password reset link is invalid or expired." });
        }

        return res.json({ message: "Your password has been reset successfully." });
    } catch (err) {
        console.error("Password reset failed:", err.message);
        return res.status(500).json({ message: "Unable to reset your password." });
    }
});

module.exports = router;