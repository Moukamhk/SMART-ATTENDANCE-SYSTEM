const { query } = require('../db');

async function findAll() {
  const result = await query(
    `SELECT c.*, u.full_name AS lecturer_name,
     (SELECT COUNT(*) FROM course_enrollments ce WHERE ce.course_id = c.id) AS student_count
     FROM courses c
     JOIN users u ON c.lecturer_id = u.id
     ORDER BY c.created_at DESC`
  );
  return result.rows;
}

async function findById(id) {
  const result = await query(
    `SELECT c.*, u.full_name AS lecturer_name
     FROM courses c
     JOIN users u ON c.lecturer_id = u.id
     WHERE c.id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

async function findByLecturer(lecturer_id) {
  const result = await query(
    `SELECT c.*,
     (SELECT COUNT(*) FROM course_enrollments ce WHERE ce.course_id = c.id) AS student_count
     FROM courses c
     WHERE c.lecturer_id = $1
     ORDER BY c.created_at DESC`,
    [lecturer_id]
  );
  return result.rows;
}

async function createCourse({ name, course_code, lecturer_id, classroom_latitude, classroom_longitude, semester, academic_year }) {
  const result = await query(
    `INSERT INTO courses (name, course_code, lecturer_id, classroom_latitude, classroom_longitude, semester, academic_year)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [name, course_code, lecturer_id, classroom_latitude, classroom_longitude, semester, academic_year]
  );
  return result.rows[0];
}

async function findStudentCourses(student_id) {
  const result = await query(
    `SELECT c.*, u.full_name AS lecturer_name
     FROM courses c
     JOIN course_enrollments ce ON c.id = ce.course_id
     JOIN users u ON c.lecturer_id = u.id
     WHERE ce.student_id = $1
     ORDER BY c.name`,
    [student_id]
  );
  return result.rows;
}

module.exports = { findAll, findById, findByLecturer, createCourse, findStudentCourses };
