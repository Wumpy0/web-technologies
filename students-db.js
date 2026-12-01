const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const db = new DatabaseSync(path.join(__dirname, "students.sqlite"));
db.exec(`
    CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name TEXT NOT NULL,
        "group" TEXT,
        gpa REAL CHECK (gpa BETWEEN 0 AND 5)
    )
`);

const list = db.prepare(`
    SELECT full_name, "group", gpa FROM students
    WHERE full_name LIKE ? ESCAPE '\\'
    ORDER BY gpa DESC, id ASC
`);
const insert = db.prepare(`
    INSERT INTO students (full_name, "group", gpa) VALUES (?, ?, ?)
    RETURNING id, full_name, "group", gpa
`);
const update = db.prepare(`
    UPDATE students SET full_name = ?, "group" = ?, gpa = ? WHERE id = ?
    RETURNING id, full_name, "group", gpa
`);
const remove = db.prepare(`
    DELETE FROM students WHERE id = ?
    RETURNING id, full_name, "group", gpa
`);

function listStudents(query) {
    // Экранируем специальные символы LIKE, чтобы искать буквальную подстроку.
    const escaped = query.replace(/[\\%_]/g, "\\$&");
    return list.all(`%${escaped}%`);
}

function createStudent({ full_name, group, gpa }) {
    return insert.get(full_name, group, gpa);
}

function updateStudent(id, { full_name, group, gpa }) {
    return update.get(full_name, group, gpa, id);
}

function deleteStudent(id) {
    return remove.get(id);
}

module.exports = { listStudents, createStudent, updateStudent, deleteStudent };
