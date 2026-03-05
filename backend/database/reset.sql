-- CHITECHMA UNIVERSITY - Reset Database
-- WARNING: This drops ALL data. Run only in development/testing.
-- Run in Supabase SQL Editor

-- Drop tables in reverse dependency order
DROP TABLE IF EXISTS attendance_records CASCADE;
DROP TABLE IF EXISTS attendance_sessions CASCADE;
DROP TABLE IF EXISTS course_enrollments CASCADE;
DROP TABLE IF EXISTS courses CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Drop custom types
DROP TYPE IF EXISTS attendance_status CASCADE;
DROP TYPE IF EXISTS user_role CASCADE;

-- Re-run schema.sql and seed.sql after this
