const express = require("express");
const User = require("../models/User");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.get("/users", requireAuth, requireRole("admin"), async (req, res) => {
    const list = await User.find().select("-passwordHash").sort({ createdAt: -1 });
    res.json(
        list.map((u) => ({
            id: u._id.toString(),
            fullName: u.fullName,
            email: u.email,
            university: u.university,
            departmentId: u.departmentId || "",
            role: u.role,
            isActive: u.isActive,
        }))
    );
});

router.patch("/users/:id", requireAuth, requireRole("admin"), async (req, res) => {
    const { isActive } = req.body;
    const updated = await User.findByIdAndUpdate(
        req.params.id,
        { isActive: Boolean(isActive) },
        { new: true }
    ).select("-passwordHash");

    if (!updated) {
        return res.status(404).json({ message: "User not found." });
    }

    res.json({
        id: updated._id.toString(),
        fullName: updated.fullName,
        email: updated.email,
        university: updated.university,
        departmentId: updated.departmentId || "",
        role: updated.role,
        isActive: updated.isActive,
    });
});

module.exports = router;