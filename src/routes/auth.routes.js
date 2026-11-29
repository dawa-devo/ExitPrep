const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Department = require("../models/Department");
const mongoose = require("mongoose");

const router = express.Router();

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

        if (!fullName || !email || !password || !university) {
            return res.status(400).json({ message: "Required fields are missing." });
        }
        if (departmentId) {
            if (!mongoose.isValidObjectId(departmentId)) {
                return res.status(400).json({ message: "A valid department is required." });
            }
            const department = await Department.findById(departmentId);
            if (!department) {
                return res.status(404).json({ message: "Department not found." });
            }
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
            departmentId: departmentId ? String(departmentId).trim() : "",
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

module.exports = router;