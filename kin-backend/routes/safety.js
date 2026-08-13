const express = require('express');
const pool = require('../db/pool');
const requireAuth = require('../middleware/auth');

const router = express.Router();

// POST /safety/report
// Body: { reportedUserId, reason }
// Logs a report for human review. Does NOT auto-block — that's a
// separate, explicit action so reporting always stays low-friction.
router.post('/report', requireAuth, async (req, res) => {
  const { reportedUserId, reason } = req.body;
  if (!reportedUserId || !reason || !reason.trim()) {
    return res.status(400).json({ error: 'reportedUserId and reason are required' });
  }
  if (reportedUserId === req.userId) {
    return res.status(400).json({ error: "You can't report yourself" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO reports (reporter_id, reported_id, reason)
       VALUES ($1, $2, $3)
       RETURNING id, status, created_at`,
      [req.userId, reportedUserId, reason.trim()]
    );
    return res.status(201).json({ report: result.rows[0], message: 'Report submitted' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong submitting your report' });
  }
});

// POST /safety/block
// Body: { blockedUserId }
// Blocking is one-directional to record but filtered both ways in
// discover/connections — see the OR-both-directions check there.
router.post('/block', requireAuth, async (req, res) => {
  const { blockedUserId } = req.body;
  if (!blockedUserId) return res.status(400).json({ error: 'blockedUserId is required' });
  if (blockedUserId === req.userId) return res.status(400).json({ error: "You can't block yourself" });

  try {
    await pool.query(
      `INSERT INTO blocks (blocker_id, blocked_id)
       VALUES ($1, $2)
       ON CONFLICT (blocker_id, blocked_id) DO NOTHING`,
      [req.userId, blockedUserId]
    );
    return res.status(201).json({ message: 'User blocked' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong blocking this user' });
  }
});

// DELETE /safety/block/:blockedUserId
// Unblock — lets someone reverse an accidental block.
router.delete('/block/:blockedUserId', requireAuth, async (req, res) => {
  try {
    await pool.query(
      `DELETE FROM blocks WHERE blocker_id = $1 AND blocked_id = $2`,
      [req.userId, req.params.blockedUserId]
    );
    return res.json({ message: 'User unblocked' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong unblocking this user' });
  }
});

// GET /safety/blocked
// Lists who the logged-in user has blocked (for a "blocked users" settings screen).
router.get('/blocked', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, b.created_at AS blocked_at
       FROM blocks b
       JOIN users u ON u.id = b.blocked_id
       WHERE b.blocker_id = $1
       ORDER BY b.created_at DESC`,
      [req.userId]
    );
    return res.json({ blocked: result.rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong fetching blocked users' });
  }
});

module.exports = router;