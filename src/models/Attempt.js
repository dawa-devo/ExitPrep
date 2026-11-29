const mongoose = require("mongoose");

const attemptSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        mode: { type: String, enum: ["practice", "exam"], required: true },
        courseId: { type: String, default: "" },
        examYear: { type: Number },
        title: { type: String, default: "ExitPrep Assessment" },
        score: { type: Number, required: true },
        totalQuestions: { type: Number, required: true },
        completedAt: { type: Date, default: Date.now },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Attempt", attemptSchema);