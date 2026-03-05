const { generateSessionToken, generateQRCode } = require('../utils/qrUtils');
const { createSession, findById, deactivateSession, updateToken, getActiveSessions } = require('../database/queries/sessionQueries');
const { findByLecturer } = require('../database/queries/courseQueries');
const config = require('../config');

async function createSessionHandler(req, res) {
  try {
    const { course_id } = req.body;
    if (!course_id) {
      return res.status(400).json({ error: 'course_id is required.' });
    }

    const courses = await findByLecturer(req.user.id);
    const owns = courses.find((c) => c.id === course_id);
    if (!owns) {
      return res.status(403).json({ error: 'You can only start sessions for your own courses.' });
    }

    const expiresAt = new Date(Date.now() + config.qr.tokenExpiry * 1000);
    const session = await createSession({ course_id, qr_token: 'pending', expires_at: expiresAt });

    const token = generateSessionToken(session.id, course_id);
    const qrCodeBase64 = await generateQRCode(token);

    await updateToken(session.id, token, expiresAt);

    return res.status(201).json({
      sessionId: session.id,
      qrCodeBase64,
      expiresAt,
      courseId: course_id,
    });
  } catch (err) {
    console.error('Create session error:', err);
    return res.status(500).json({ error: 'Failed to create session.' });
  }
}

async function refreshQR(req, res) {
  try {
    const { sessionId } = req.params;
    const session = await findById(sessionId);

    if (!session) {
      return res.status(404).json({ error: 'Session not found.' });
    }
    if (session.lecturer_id !== req.user.id) {
      return res.status(403).json({ error: 'Not your session.' });
    }
    if (!session.is_active) {
      return res.status(400).json({ error: 'Session has ended.' });
    }

    const expiresAt = new Date(Date.now() + config.qr.tokenExpiry * 1000);
    const token = generateSessionToken(sessionId, session.course_id);
    const qrCodeBase64 = await generateQRCode(token);

    await updateToken(sessionId, token, expiresAt);

    return res.json({ sessionId, qrCodeBase64, expiresAt });
  } catch (err) {
    console.error('Refresh QR error:', err);
    return res.status(500).json({ error: 'Failed to refresh QR code.' });
  }
}

async function endSession(req, res) {
  try {
    const { sessionId } = req.params;
    const session = await findById(sessionId);

    if (!session) {
      return res.status(404).json({ error: 'Session not found.' });
    }
    if (session.lecturer_id !== req.user.id) {
      return res.status(403).json({ error: 'Not your session.' });
    }

    await deactivateSession(sessionId);
    return res.json({ message: 'Session ended successfully.' });
  } catch (err) {
    console.error('End session error:', err);
    return res.status(500).json({ error: 'Failed to end session.' });
  }
}

async function getActiveSessionsHandler(req, res) {
  try {
    const sessions = await getActiveSessions(req.user.id);
    return res.json({ sessions });
  } catch (err) {
    console.error('Get active sessions error:', err);
    return res.status(500).json({ error: 'Failed to retrieve sessions.' });
  }
}

module.exports = { createSessionHandler, refreshQR, endSession, getActiveSessionsHandler };
