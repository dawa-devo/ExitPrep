const express = require("express");
const Material = require("../models/Material");
const Course = require("../models/Course");
const Question = require("../models/Question");
const Attempt = require("../models/Attempt");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

// Generate mock questions from a material
router.post("/materials/:id/generate-questions", requireAuth, async (req, res) => {
    const material = await Material.findById(req.params.id);
    if (!material) {
        return res.status(404).json({ message: "Material not found." });
    }
    const course = await Course.findOne({ _id: material.courseId });
    if (!course) {
        return res.status(404).json({ message: "Course not found." });
    }
    if (req.user.role === "student" && course.departmentId !== req.user.departmentId) {
        return res.status(403).json({ message: "This material is outside your department." });
    }
    const topicTitle = material.title;
    const courseId = material.courseId;

    const generated = [
        {
            id: `${req.params.id}-q1`,
            courseId,
            sourceType: "ai_generated",
            prompt: `Which approach best applies the core concepts from "${topicTitle}" during exam problem-solving?`,
            options: {
                A: "Identify requirements, apply formal principles, and verify edge cases",
                B: "Guess without analyzing constraints or inputs",
                C: "Skip verification to save time",
                D: "Ignore error handling",
            },
            correctOption: "A",
            explanation: `Applying structured principles from "${topicTitle}" and checking edge cases leads to accurate exam solutions.`,
        },
        {
            id: `${req.params.id}-q2`,
            courseId,
            sourceType: "ai_generated",
            prompt: `What is the main benefit of reviewing explanations after completing practice questions on "${topicTitle}"?`,
            options: {
                A: "Memorizing option letters only",
                B: "Understanding underlying reasoning and closing knowledge gaps",
                C: "Avoiding reading study materials",
                D: "Skipping difficult topics",
            },
            correctOption: "B",
            explanation:
                "Reviewing why an option is correct or incorrect clarifies underlying concepts for similar exit exam questions.",
        },
    ];

    res.json({ questions: generated });
});

// Previous exit exams grouped by year
router.get("/exams", requireAuth, async (req, res) => {
    const courseFilter = req.user.role === "student"
        ? { departmentId: req.user.departmentId || { $in: [] } }
        : {};
    const courses = await Course.find(courseFilter).select("_id departmentId");
    const courseDepartments = new Map(
        courses.map((course) => [course._id.toString(), course.departmentId])
    );
    if (courses.length === 0) {
        return res.json([]);
    }
    const questions = await Question.find({
        sourceType: "previous_exam",
        courseId: { $in: Array.from(courseDepartments.keys()) },
    }).sort({ examYear: -1 });
    const groupedByYear = new Map();

    for (const q of questions) {
        const departmentId = courseDepartments.get(q.courseId);
        if (!departmentId) continue;
        const yr = q.examYear || 2025;
        const groupId = `${departmentId}-${yr}`;
        if (!groupedByYear.has(groupId)) {
            groupedByYear.set(groupId, {
                id: `exam-${departmentId}-${yr}`,
                title: `Exit Exam Archive (${yr})`,
                departmentId,
                courseId: q.courseId,
                year: yr,
                durationMinutes: 20,
                questions: [],
            });
        }
        groupedByYear.get(groupId).questions.push({
            ...q.toObject(),
            id: q._id.toString(),
        });
    }

    res.json(Array.from(groupedByYear.values()));
});

// List / Author questions (Admin)
router.get("/exams/questions", requireAuth, async (req, res) => {
    const courseFilter = req.user.role === "student"
        ? { departmentId: req.user.departmentId || { $in: [] } }
        : {};
    const courses = await Course.find(courseFilter).select("_id");
    if (courses.length === 0) {
        return res.json([]);
    }
    const list = await Question.find({
        courseId: { $in: courses.map((course) => course._id.toString()) },
    }).sort({ createdAt: -1 });
    res.json(list.map((q) => ({ ...q.toObject(), id: q._id.toString() })));
});

router.post("/exams/questions", requireAuth, requireRole("admin"), async (req, res) => {
    const created = await Question.create(req.body);
    res.status(201).json({ ...created.toObject(), id: created._id.toString() });
});

router.delete("/exams/questions/:id", requireAuth, requireRole("admin"), async (req, res) => {
    await Question.findByIdAndDelete(req.params.id);
    res.json({ message: "Question deleted." });
});

// Save attempt (always bound to req.user._id)
router.post("/attempts", requireAuth, async (req, res) => {
    const { mode, courseId, examYear, title, score, totalQuestions } = req.body;
    if (req.user.role === "student") {
        if (!req.user.departmentId) {
            return res.status(403).json({ message: "Choose a department before recording an attempt." });
        }
        const course = await Course.findOne({
            _id: courseId,
            departmentId: req.user.departmentId,
        });
        if (!course) {
            return res.status(403).json({ message: "This attempt is outside your department." });
        }
    }
    const attempt = await Attempt.create({
        userId: req.user._id,
        mode: mode === "exam" ? "exam" : "practice",
        courseId: courseId || "",
        examYear,
        title: title || "Assessment Attempt",
        score: Number(score) || 0,
        totalQuestions: Number(totalQuestions) || 0,
    });

    res.status(201).json({ ...attempt.toObject(), id: attempt._id.toString() });
});

// Read own attempts only
router.get("/attempts/me", requireAuth, async (req, res) => {
    let filter = { userId: req.user._id };
    if (req.user.role === "student") {
        if (!req.user.departmentId) {
            return res.json([]);
        }
        const courses = await Course.find({ departmentId: req.user.departmentId }).select("_id");
        filter = {
            ...filter,
            courseId: { $in: courses.map((course) => course._id.toString()) },
        };
    }
    const list = await Attempt.find(filter).sort({ completedAt: -1 });
    res.json(list.map((a) => ({ ...a.toObject(), id: a._id.toString() })));
});

module.exports = router;