const { query } = require('../db');

async function createRecord({ session_id, student_id, status, scanned_latitude, scanned_longitude, distance_from_class }) {
  const result = await query(
    `INSERT INTO attendance_records (session_id, student_id, status, scanned_latitude, scanned_longitude, distance_from_class)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [session_id, student_id, status, scanned_latitude, scanned_longitude, distance_from_class]
  );
  return result.rows[0];
}

async function findDuplicate(session_id, student_id) {
  const result = await query(
    `SELECT * FROM attendance_records WHERE session_id = $1 AND student_id = $2`,
    [session_id, student_id]
  );
  return result.rows[0] || null;
}

async function getBySession(session_id) {
  const result = await query(
    `SELECT ar.*, u.full_name, u.email, u.matricule_number
     FROM attendance_records ar
     JOIN users u ON ar.student_id = u.id
     WHERE ar.session_id = $1
     ORDER BY ar.scanned_at`,
    [session_id]
  );
  return result.rows;
}

async function getByStudent(student_id) {
  const result = await query(
    `SELECT ar.*, s.created_at AS session_date, c.name AS course_name, c.course_code
     FROM attendance_records ar
     JOIN attendance_sessions s ON ar.session_id = s.id
     JOIN courses c ON s.course_id = c.id
     WHERE ar.student_id = $1
     ORDER BY ar.scanned_at DESC`,
    [student_id]
  );
  return result.rows;
}

async function getAttendanceStats(student_id, course_id) {
  const result = await query(
    `SELECT
       COUNT(s.id) AS total_sessions,
       COUNT(ar.id) AS attended_sessions,
       ROUND(COUNT(ar.id)::DECIMAL / NULLIF(COUNT(s.id), 0) * 100, 1) AS attendance_percentage
     FROM attendance_sessions s
     JOIN courses c ON s.course_id = c.id
     LEFT JOIN attendance_records ar ON s.id = ar.session_id AND ar.student_id = $1
     WHERE c.id = $2`,
    [student_id, course_id]
  );
  return result.rows[0];
}

module.exports = { createRecord, findDuplicate, getBySession, getByStudent, getAttendanceStats };
