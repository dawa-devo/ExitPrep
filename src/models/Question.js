const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
  {
    courseId: { type: String, required: true },
    examYear: { type: Number },
    sourceType: {
      type: String,
      enum: ["previous_exam", "ai_generated"],
      default: "previous_exam",
    },
    prompt: { type: String, required: true },
    options: {
      A: { type: String, required: true },
      B: { type: String, required: true },
      C: { type: String, required: true },
      D: { type: String, required: true },
    },
    correctOption: { type: String, enum: ["A", "B", "C", "D"], required: true },
    explanation: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Question", questionSchema);