const { query } = require('../db');

async function findByEmail(email) {
  const result = await query(
    'SELECT * FROM users WHERE email = $1',
    [email]
  );
  return result.rows[0] || null;
}

async function findById(id) {
  const result = await query(
    'SELECT id, full_name, email, role, student_id, matricule_number, department, level, created_at FROM users WHERE id = $1',
    [id]
  );
  return result.rows[0] || null;
}

async function createUser({ full_name, email, password_hash, role, student_id, matricule_number, department, level }) {
  const result = await query(
    `INSERT INTO users (full_name, email, password_hash, role, student_id, matricule_number, department, level)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id, full_name, email, role, matricule_number, department, level, created_at`,
    [full_name, email, password_hash, role, student_id || null, matricule_number || null, department || null, level || null]
  );
  return result.rows[0];
}

async function getAllStudents() {
  const result = await query(
    `SELECT id, full_name, email, role, matricule_number, department, level, created_at
     FROM users WHERE role = 'student' ORDER BY full_name`
  );
  return result.rows;
}

async function findByMatricule(matricule_number) {
  const result = await query(
    'SELECT * FROM users WHERE matricule_number = $1',
    [matricule_number]
  );
  return result.rows[0] || null;
}

module.exports = { findByEmail, findById, createUser, getAllStudents, findByMatricule };
