const express = require("express");
const { listStudents, createStudent, updateStudent, deleteStudent } = require("./students-db");

const router = express.Router();
router.use(express.json());

function validateStudent(req, res, next) {
    const { full_name, group = null, gpa = null } = req.body ?? {};

    if (typeof full_name !== "string" || !full_name.trim()) {
        return res.status(400).json({ error: "full_name must be a non-empty string" });
    }
    if (group !== null && typeof group !== "string") {
        return res.status(400).json({ error: "group must be a string or null" });
    }
    if (gpa !== null && (!Number.isFinite(gpa) || gpa < 0 || gpa > 5)) {
        return res.status(400).json({ error: "gpa must be a number between 0 and 5 or null" });
    }

    res.locals.student = { full_name: full_name.trim(), group, gpa };
    next();
}

router.param("id", (req, res, next, value) => {
    const id = Number(value);
    if (!/^\d+$/.test(value) || !Number.isSafeInteger(id) || id < 1) {
        return res.status(404).json({ error: "Student not found" });
    }
    res.locals.studentId = id;
    next();
});

router.get("/", (req, res) => {
    const { q = "" } = req.query;
    if (typeof q !== "string") {
        return res.status(400).json({ error: "q must be a single string" });
    }
    res.json(listStudents(q));
});

router.post("/", validateStudent, (req, res) => {
    const student = createStudent(res.locals.student);
    res.location(`${req.baseUrl}/${student.id}`).status(201).json(student);
});

router.put("/:id", validateStudent, (req, res) => {
    const student = updateStudent(res.locals.studentId, res.locals.student);
    if (!student) {
        return res.status(404).json({ error: "Student not found" });
    }
    res.json(student);
});

router.delete("/:id", (req, res) => {
    const student = deleteStudent(res.locals.studentId);
    if (!student) {
        return res.status(404).json({ error: "Student not found" });
    }
    res.json(student);
});

router.use((error, req, res, next) => {
    if (error.type === "entity.parse.failed") {
        return res.status(400).json({ error: "Invalid JSON" });
    }
    next(error);
});

module.exports = router;
