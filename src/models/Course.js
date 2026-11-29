const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
    {
        departmentId: { type: String, required: true },
        title: { type: String, required: true, trim: true },
        code: { type: String, required: true, trim: true, uppercase: true },
        description: { type: String, default: "" },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Course", courseSchema);