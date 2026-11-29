const mongoose = require("mongoose");

const materialSchema = new mongoose.Schema(
    {
        courseId: { type: String, required: true },
        title: { type: String, required: true, trim: true },
        fileUrl: { type: String, required: true, trim: true },
        fileName: { type: String },
        uploadedAt: { type: String, default: () => new Date().toISOString().slice(0, 10) },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Material", materialSchema);