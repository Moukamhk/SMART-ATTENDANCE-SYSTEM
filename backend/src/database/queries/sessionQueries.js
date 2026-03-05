const { query } = require('../db');

async function createSession({ course_id, qr_token, expires_at }) {
  const result = await query(
    `INSERT INTO attendance_sessions (course_id, qr_token, expires_at, is_active)
     VALUES ($1, $2, $3, TRUE)
     RETURNING *`,
    [course_id, qr_token, expires_at]
  );
  return result.rows[0];
}

async function findByToken(qr_token) {
  const result = await query(
    `SELECT s.*, c.name AS course_name, c.course_code,
            c.classroom_latitude, c.classroom_longitude, c.lecturer_id
     FROM attendance_sessions s
     JOIN courses c ON s.course_id = c.id
     WHERE s.qr_token = $1`,
    [qr_token]
  );
  return result.rows[0] || null;
}

async function findById(id) {
  const result = await query(
    `SELECT s.*, c.name AS course_name, c.course_code,
            c.classroom_latitude, c.classroom_longitude, c.lecturer_id
     FROM attendance_sessions s
     JOIN courses c ON s.course_id = c.id
     WHERE s.id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

async function deactivateSession(id) {
  const result = await query(
    `UPDATE attendance_sessions SET is_active = FALSE WHERE id = $1 RETURNING *`,
    [id]
  );
  return result.rows[0] || null;
}

async function updateToken(id, qr_token, expires_at) {
  const result = await query(
    `UPDATE attendance_sessions SET qr_token = $1, expires_at = $2 WHERE id = $3 RETURNING *`,
    [qr_token, expires_at, id]
  );
  return result.rows[0] || null;
}

async function getActiveSessions(lecturer_id) {
  const result = await query(
    `SELECT s.*, c.name AS course_name, c.course_code
     FROM attendance_sessions s
     JOIN courses c ON s.course_id = c.id
     WHERE c.lecturer_id = $1 AND s.is_active = TRUE
     ORDER BY s.created_at DESC`,
    [lecturer_id]
  );
  return result.rows;
}

module.exports = { createSession, findByToken, findById, deactivateSession, updateToken, getActiveSessions };
