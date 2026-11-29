require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const User = require("./models/User");
const Department = require("./models/Department");
const Course = require("./models/Course");
const Material = require("./models/Material");
const Question = require("./models/Question");

async function seed() {
  try {
    await connectDB();

    const adminEmail = "admin@exitprep.edu.et";
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      const passwordHash = await bcrypt.hash("Admin@1234", 10);
      admin = await User.create({
        fullName: "ExitPrep Admin",
        email: adminEmail,
        passwordHash,
        university: "Addis Ababa University",
        departmentId: "",
        role: "admin",
        isActive: true,
      });
    }

    let csDept = await Department.findOne({ code: "CS" });
    if (!csDept) {
      csDept = await Department.create({
        name: "Computer Science",
        code: "CS",
        description: "Core computer science exit exam track covering algorithms, OS, DBMS, and networks.",
      });
    }

    let seDept = await Department.findOne({ code: "SE" });
    if (!seDept) {
      seDept = await Department.create({
        name: "Software Engineering",
        code: "SE",
        description: "Software design, architecture, testing, and engineering practices.",
      });
    }

    const deptId = csDept._id.toString();

    let algoCourse = await Course.findOne({ code: "CS301" });
    if (!algoCourse) {
      algoCourse = await Course.create({
        departmentId: deptId,
        title: "Design and Analysis of Algorithms",
        code: "CS301",
        description: "Time/space complexity, divide and conquer, dynamic programming, and graphs.",
      });
    }

    let dbCourse = await Course.findOne({ code: "CS302" });
    if (!dbCourse) {
      dbCourse = await Course.create({
        departmentId: deptId,
        title: "Database Systems",
        code: "CS302",
        description: "Relational model, normalization, SQL, indexing, and transactions.",
      });
    }

    const existingMat = await Material.findOne({ title: "Algorithms & Complexity Summary" });
    if (!existingMat) {
      await Material.create({
        courseId: algoCourse._id.toString(),
        title: "Algorithms & Complexity Summary",
        fileUrl: "https://example.com/algorithms-exitprep.pdf",
      });
    }

    const sampleQuestions = [
      {
        courseId: algoCourse._id.toString(),
        examYear: 2025,
        sourceType: "previous_exam",
        prompt: "What is the worst-case time complexity of Merge Sort on an array of n elements?",
        options: {
          A: "O(n)",
          B: "O(n log n)",
          C: "O(n^2)",
          D: "O(log n)",
        },
        correctOption: "B",
        explanation: "Merge Sort divides the array in half (O(log n)) and merges in linear time (O(n)) in all cases.",
      },
      {
        courseId: dbCourse._id.toString(),
        examYear: 2024,
        sourceType: "previous_exam",
        prompt: "Which normal form eliminates transitive functional dependencies?",
        options: {
          A: "1NF",
          B: "2NF",
          C: "3NF",
          D: "BCNF only",
        },
        correctOption: "C",
        explanation: "Third Normal Form (3NF) requires that non-key attributes depend directly on the primary key, not transitively.",
      },
    ];

    for (const q of sampleQuestions) {
      const exists = await Question.findOne({ prompt: q.prompt });
      if (!exists) {
        await Question.create(q);
      }
    }

    console.log("Seed completed successfully.");
    console.log("Admin login: admin@exitprep.edu.et / Admin@1234");
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err.message);
    process.exit(1);
  }
}

seed();
