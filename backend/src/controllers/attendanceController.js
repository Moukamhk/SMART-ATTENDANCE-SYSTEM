const { verifySessionToken } = require('../utils/qrUtils');
const { isWithinRadius, validateGPSCoordinates } = require('../utils/gpsUtils');
const { findByToken } = require('../database/queries/sessionQueries');
const { createRecord, findDuplicate, getBySession, getByStudent } = require('../database/queries/attendanceQueries');
const config = require('../config');

async function scanAttendance(req, res) {
  const { qrToken, latitude, longitude } = req.body;

  // STEP 1: Validate input
  if (!qrToken || latitude === undefined || longitude === undefined) {
    return res.status(400).json({ error: 'qrToken, latitude, and longitude are required.' });
  }

  const lat = parseFloat(latitude);
  const lng = parseFloat(longitude);

  if (!validateGPSCoordinates(lat, lng)) {
    return res.status(400).json({ error: 'Invalid GPS coordinates.' });
  }

  // STEP 2: Verify QR token
  let decoded;
  try {
    decoded = verifySessionToken(qrToken);
  } catch (err) {
    return res.status(400).json({ error: 'QR code has expired. Ask lecturer to refresh.' });
  }

  // STEP 3: Check session is active
  const session = await findByToken(qrToken).catch(() => null);
  if (!session) {
    return res.status(400).json({ error: 'Session not found.' });
  }
  if (!session.is_active) {
    return res.status(400).json({ error: 'Session has ended.' });
  }

  // STEP 4: Check duplicate
  const duplicate = await findDuplicate(session.id, req.user.id);
  if (duplicate) {
    return res.status(409).json({ error: 'Attendance already recorded for this session.' });
  }

  // STEP 5: GPS verification
  const classLat = parseFloat(session.classroom_latitude);
  const classLng = parseFloat(session.classroom_longitude);
  const radius = config.gps.radiusMeters;

  const { within, distance } = isWithinRadius(lat, lng, classLat, classLng, radius);
  if (!within) {
    return res.status(403).json({
      error: `You are too far from the classroom (${distance}m away). Move closer and try again.`,
      distance,
    });
  }

  // STEP 6: Save record
  const record = await createRecord({
    session_id: session.id,
    student_id: req.user.id,
    status: 'present',
    scanned_latitude: lat,
    scanned_longitude: lng,
    distance_from_class: distance,
  });

  // STEP 7: Return success
  return res.status(201).json({
    message: 'Attendance recorded!',
    course: session.course_name,
    courseCode: session.course_code,
    recordedAt: record.scanned_at,
    distance,
  });
}

async function getMyAttendance(req, res) {
  try {
    const records = await getByStudent(req.user.id);
    return res.json({ records });
  } catch (err) {
    console.error('Get my attendance error:', err);
    return res.status(500).json({ error: 'Failed to retrieve attendance records.' });
  }
}

async function getCourseAttendance(req, res) {
  try {
    const { sessionId } = req.params;
    const records = await getBySession(sessionId);
    return res.json({ records });
  } catch (err) {
    console.error('Get course attendance error:', err);
    return res.status(500).json({ error: 'Failed to retrieve attendance records.' });
  }
}

module.exports = { scanAttendance, getMyAttendance, getCourseAttendance };
