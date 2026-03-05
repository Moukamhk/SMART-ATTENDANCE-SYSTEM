-- CHITECHMA UNIVERSITY - Seed Data
-- Run AFTER schema.sql in Supabase SQL Editor
-- Passwords are all: password123 (bcrypt hash)

-- Admin
INSERT INTO users (id, full_name, email, password_hash, role) VALUES
  ('00000000-0000-0000-0000-000000000001',
   'System Administrator',
   'admin@chitechma.edu.cm',
   '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lfvZq9z1XQQO8VVJK',
   'admin')
ON CONFLICT (email) DO NOTHING;

-- Lecturer
INSERT INTO users (id, full_name, email, password_hash, role) VALUES
  ('00000000-0000-0000-0000-000000000002',
   'Dr. Paul Ngwa',
   'pngwa@chitechma.edu.cm',
   '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lfvZq9z1XQQO8VVJK',
   'lecturer')
ON CONFLICT (email) DO NOTHING;

-- Students
INSERT INTO users (id, full_name, email, password_hash, role, matricule_number, department, level) VALUES
  ('00000000-0000-0000-0000-000000000003',
   'Alice Nkemdirim',
   'alice@student.chitechma.edu.cm',
   '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lfvZq9z1XQQO8VVJK',
   'student', 'UBa23CS001', 'Computer Science', 'Level 300'),
  ('00000000-0000-0000-0000-000000000004',
   'Bob Tabi',
   'bob@student.chitechma.edu.cm',
   '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lfvZq9z1XQQO8VVJK',
   'student', 'UBa23CS002', 'Computer Science', 'Level 300'),
  ('00000000-0000-0000-0000-000000000005',
   'Celine Mbuyi',
   'celine@student.chitechma.edu.cm',
   '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lfvZq9z1XQQO8VVJK',
   'student', 'UBa23ENG001', 'Engineering', 'Level 200'),
  ('00000000-0000-0000-0000-000000000006',
   'David Fomukong',
   'david@student.chitechma.edu.cm',
   '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lfvZq9z1XQQO8VVJK',
   'student', 'UBa23CS003', 'Computer Science', 'Level 300'),
  ('00000000-0000-0000-0000-000000000007',
   'Esther Njoku',
   'esther@student.chitechma.edu.cm',
   '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lfvZq9z1XQQO8VVJK',
   'student', 'UBa23BUS001', 'Business', 'Level 100')
ON CONFLICT (email) DO NOTHING;

-- Courses (CHITECHMA UNIVERSITY coordinates: ~4.1537, 9.2399)
INSERT INTO courses (id, name, course_code, lecturer_id, classroom_latitude, classroom_longitude, semester, academic_year) VALUES
  ('00000000-0000-0000-0001-000000000001',
   'Introduction to Programming',
   'CS101',
   '00000000-0000-0000-0000-000000000002',
   4.15370, 9.23990,
   'First Semester', '2024/2025'),
  ('00000000-0000-0000-0001-000000000002',
   'Data Structures and Algorithms',
   'CS201',
   '00000000-0000-0000-0000-000000000002',
   4.15380, 9.24000,
   'First Semester', '2024/2025'),
  ('00000000-0000-0000-0001-000000000003',
   'Database Management Systems',
   'CS301',
   '00000000-0000-0000-0000-000000000002',
   4.15390, 9.24010,
   'First Semester', '2024/2025')
ON CONFLICT (course_code) DO NOTHING;

-- Enroll students in courses
INSERT INTO course_enrollments (course_id, student_id) VALUES
  ('00000000-0000-0000-0001-000000000001', '00000000-0000-0000-0000-000000000003'),
  ('00000000-0000-0000-0001-000000000001', '00000000-0000-0000-0000-000000000004'),
  ('00000000-0000-0000-0001-000000000001', '00000000-0000-0000-0000-000000000005'),
  ('00000000-0000-0000-0001-000000000001', '00000000-0000-0000-0000-000000000006'),
  ('00000000-0000-0000-0001-000000000001', '00000000-0000-0000-0000-000000000007'),
  ('00000000-0000-0000-0001-000000000002', '00000000-0000-0000-0000-000000000003'),
  ('00000000-0000-0000-0001-000000000002', '00000000-0000-0000-0000-000000000004'),
  ('00000000-0000-0000-0001-000000000002', '00000000-0000-0000-0000-000000000006'),
  ('00000000-0000-0000-0001-000000000003', '00000000-0000-0000-0000-000000000003'),
  ('00000000-0000-0000-0001-000000000003', '00000000-0000-0000-0000-000000000004'),
  ('00000000-0000-0000-0001-000000000003', '00000000-0000-0000-0000-000000000005')
ON CONFLICT DO NOTHING;
