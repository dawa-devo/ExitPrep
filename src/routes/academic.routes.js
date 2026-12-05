const express = require("express");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const multer = require("multer");
const Department = require("../models/Department");
const Course = require("../models/Course");
const Material = require("../models/Material");
const User = require("../models/User");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();
const materialUploadDirectory = path.resolve(__dirname, "../../uploads/materials");

fs.mkdirSync(materialUploadDirectory, { recursive: true });

const materialUpload = multer({
    storage: multer.diskStorage({
        destination: materialUploadDirectory,
        filename: (_req, _file, callback) => {
            callback(null, `${Date.now()}-${crypto.randomBytes(12).toString("hex")}.pdf`);
        },
    }),
    limits: { fileSize: 20 * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, callback) => {
        if (file.mimetype !== "application/pdf" || path.extname(file.originalname).toLowerCase() !== ".pdf") {
            return callback(new Error("Only PDF files are allowed."));
        }
        callback(null, true);
    },
});

function parseMaterialUpload(req, res, next) {
    materialUpload.single("file")(req, res, (error) => {
        if (!error) return next();
        if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
            return res.status(413).json({ message: "PDF files must be 20 MB or smaller." });
        }
        return res.status(400).json({ message: error.message || "Invalid PDF upload." });
    });
}

async function removeLocalMaterialFile(fileName) {
    if (!fileName) return;
    if (path.basename(fileName) !== fileName) {
        throw new Error("Invalid stored material filename.");
    }

    try {
        await fs.promises.unlink(path.join(materialUploadDirectory, fileName));
    } catch (error) {
        if (error.code !== "ENOENT") throw error;
    }
}

async function verifyPdfSignature(req, res, next) {
    if (!req.file) return next();

    let fileHandle;
    try {
        fileHandle = await fs.promises.open(req.file.path, "r");
        const header = Buffer.alloc(5);
        const { bytesRead } = await fileHandle.read(header, 0, header.length, 0);
        if (bytesRead !== header.length || header.toString() !== "%PDF-") {
            await fileHandle.close();
            fileHandle = null;
            await removeLocalMaterialFile(req.file.filename);
            return res.status(400).json({ message: "The selected file is not a valid PDF." });
        }
    } catch (error) {
        if (fileHandle) await fileHandle.close();
        await removeLocalMaterialFile(req.file.filename).catch((cleanupError) => {
            console.error("Failed to remove invalid material upload:", cleanupError.message);
        });
        return res.status(500).json({ message: "Unable to validate the uploaded PDF." });
    }
    if (fileHandle) await fileHandle.close();
    next();
}

function getMaterialFileUrl(req, fileName) {
    return `${req.protocol}://${req.get("host")}/uploads/materials/${fileName}`;
}

// Department names are public so new users can choose one during registration.
router.get("/departments", async (req, res) => {
    const list = await Department.find().sort({ name: 1 });
    res.json(list.map((d) => ({ ...d.toObject(), id: d._id.toString() })));
});

router.post("/departments", requireAuth, requireRole("admin"), async (req, res) => {
    const dept = await Department.create(req.body);
    res.status(201).json({ ...dept.toObject(), id: dept._id.toString() });
});

router.put("/departments/:id", requireAuth, requireRole("admin"), async (req, res) => {
    const updated = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: "Department not found." });
    res.json({ ...updated.toObject(), id: updated._id.toString() });
});

router.delete("/departments/:id", requireAuth, requireRole("admin"), async (req, res) => {
    await Department.findByIdAndDelete(req.params.id);
    res.json({ message: "Department deleted." });
});

// Courses
router.get("/courses", requireAuth, async (req, res) => {
    const filter = req.user.role === "student"
        ? { departmentId: req.user.departmentId || { $in: [] } }
        : req.query.departmentId
            ? { departmentId: req.query.departmentId }
            : {};
    const list = await Course.find(filter).sort({ code: 1 });
    res.json(list.map((c) => ({ ...c.toObject(), id: c._id.toString() })));
});

router.post("/courses", requireAuth, requireRole("admin"), async (req, res) => {
    const course = await Course.create(req.body);
    res.status(201).json({ ...course.toObject(), id: course._id.toString() });
});

router.put("/courses/:id", requireAuth, requireRole("admin"), async (req, res) => {
    const updated = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: "Course not found." });
    res.json({ ...updated.toObject(), id: updated._id.toString() });
});

router.delete("/courses/:id", requireAuth, requireRole("admin"), async (req, res) => {
    await Course.findByIdAndDelete(req.params.id);
    res.json({ message: "Course deleted." });
});

// Materials
router.get("/materials", requireAuth, async (req, res) => {
    let filter = req.query.courseId ? { courseId: req.query.courseId } : {};
    if (req.user.role === "student") {
        if (!req.user.departmentId) {
            return res.json([]);
        }
        const courses = await Course.find({ departmentId: req.user.departmentId }).select("_id");
        const courseIds = courses.map((course) => course._id.toString());
        filter = {
            ...filter,
            courseId: filter.courseId
                ? courseIds.includes(filter.courseId) ? filter.courseId : { $in: [] }
                : { $in: courseIds },
        };
    }
    const list = await Material.find(filter).sort({ createdAt: -1 });
    res.json(list.map((m) => ({ ...m.toObject(), id: m._id.toString() })));
});

router.post(
    "/materials",
    requireAuth,
    requireRole("admin"),
    parseMaterialUpload,
    verifyPdfSignature,
    async (req, res) => {
        const { courseId, title, fileUrl } = req.body;
        const cleanedTitle = typeof title === "string" ? title.trim() : "";
        const cleanedFileUrl = typeof fileUrl === "string" ? fileUrl.trim() : "";

        if (!mongoose.isValidObjectId(courseId) || !cleanedTitle || (!req.file && !cleanedFileUrl)) {
            if (req.file) await removeLocalMaterialFile(req.file.filename);
            return res.status(400).json({
                message: "Course, title, and either a PDF file or PDF URL are required.",
            });
        }

        try {
            const course = await Course.findById(courseId);
            if (!course) {
                if (req.file) await removeLocalMaterialFile(req.file.filename);
                return res.status(404).json({ message: "Course not found." });
            }

            const material = await Material.create({
                courseId: course._id.toString(),
                title: cleanedTitle,
                fileUrl: req.file ? getMaterialFileUrl(req, req.file.filename) : cleanedFileUrl,
                ...(req.file ? { fileName: req.file.filename } : {}),
            });
            return res.status(201).json({
                ...material.toObject(),
                id: material._id.toString(),
            });
        } catch (error) {
            if (req.file) {
                await removeLocalMaterialFile(req.file.filename).catch((cleanupError) => {
                    console.error("Failed to remove material upload after save error:", cleanupError.message);
                });
            }
            return res.status(500).json({ message: "Failed to save PDF material." });
        }
});

router.put(
    "/materials/:id",
    requireAuth,
    requireRole("admin"),
    parseMaterialUpload,
    verifyPdfSignature,
    async (req, res) => {
        let material;
        let persisted = false;
        try {
            material = await Material.findById(req.params.id);
            if (!material) {
                if (req.file) await removeLocalMaterialFile(req.file.filename);
                return res.status(404).json({ message: "Material not found." });
            }

            const courseId = typeof req.body.courseId === "string" ? req.body.courseId.trim() : "";
            const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
            const fileUrl = typeof req.body.fileUrl === "string" ? req.body.fileUrl.trim() : "";
            if (!mongoose.isValidObjectId(courseId) || !title || (!req.file && !fileUrl)) {
                if (req.file) await removeLocalMaterialFile(req.file.filename);
                return res.status(400).json({
                    message: "Course, title, and either a PDF file or PDF URL are required.",
                });
            }

            const course = await Course.findById(courseId);
            if (!course) {
                if (req.file) await removeLocalMaterialFile(req.file.filename);
                return res.status(404).json({ message: "Course not found." });
            }

            const previousFileName = material.fileName;
            const previousFileUrl = material.fileUrl;
            material.courseId = course._id.toString();
            material.title = title;
            if (req.file) {
                material.fileUrl = getMaterialFileUrl(req, req.file.filename);
                material.fileName = req.file.filename;
            } else if (fileUrl !== previousFileUrl) {
                material.fileUrl = fileUrl;
                material.fileName = undefined;
            }
            await material.save();
            persisted = true;

            if (previousFileName && previousFileName !== material.fileName) {
                await removeLocalMaterialFile(previousFileName);
            }
            return res.json({ ...material.toObject(), id: material._id.toString() });
        } catch (error) {
            if (req.file && !persisted) {
                await removeLocalMaterialFile(req.file.filename).catch((cleanupError) => {
                    console.error("Failed to remove material upload after update error:", cleanupError.message);
                });
            }
            return res.status(500).json({ message: "Failed to update PDF material." });
        }
    }
);

router.delete("/materials/:id", requireAuth, requireRole("admin"), async (req, res) => {
    const material = await Material.findById(req.params.id);
    if (!material) return res.status(404).json({ message: "Material not found." });

    try {
        await removeLocalMaterialFile(material.fileName);
        await material.deleteOne();
        res.json({ message: "Material deleted." });
    } catch (error) {
        res.status(500).json({ message: "Failed to delete PDF material." });
    }
});

// Update current student's selected department
router.patch("/users/me/department", requireAuth, requireRole("student"), async (req, res) => {
    const departmentId = typeof req.body.departmentId === "string"
        ? req.body.departmentId.trim()
        : "";
    if (!mongoose.isValidObjectId(departmentId)) {
        return res.status(400).json({ message: "A valid department is required." });
    }

    const department = await Department.findById(departmentId);
    if (!department) {
        return res.status(404).json({ message: "Department not found." });
    }
    if (req.user.departmentId && req.user.departmentId !== departmentId) {
        return res.status(409).json({ message: "Your department is already locked." });
    }

    const updated = await User.findOneAndUpdate(
        {
            _id: req.user._id,
            $or: [
                { departmentId: "" },
                { departmentId: { $exists: false } },
                { departmentId: null },
                { departmentId },
            ],
        },
        { departmentId },
        { new: true }
    ).select("-passwordHash");
    if (!updated) {
        return res.status(409).json({ message: "Your department is already locked." });
    }

    const user = {
        id: updated._id.toString(),
        fullName: updated.fullName,
        email: updated.email,
        university: updated.university,
        departmentId: updated.departmentId || "",
        role: updated.role,
        isActive: updated.isActive,
    };
    const token = jwt.sign(
        { id: updated._id.toString(), role: updated.role, departmentId: updated.departmentId || "" },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
    res.json({ token, user });
});

module.exports = router;