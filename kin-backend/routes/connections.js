const express = require('express');
const pool = require('../db/pool');
const requireAuth = require('../middleware/auth');

const router = express.Router();

// POST /connections
// Body: { targetUserId }
// Creates a connection between the logged-in user and targetUserId,
// derived from the "say hi" action after seeing someone in Discover.
router.post('/', requireAuth, async (req, res) => {
  const { targetUserId } = req.body;
  if (!targetUserId) return res.status(400).json({ error: 'targetUserId is required' });
  if (targetUserId === req.userId) return res.status(400).json({ error: "You can't connect with yourself" });

  try {
    // Block check, both directions
    const blocked = await pool.query(
      `SELECT 1 FROM blocks
       WHERE (blocker_id = $1 AND blocked_id = $2)
          OR (blocker_id = $2 AND blocked_id = $1)`,
      [req.userId, targetUserId]
    );
    if (blocked.rows.length > 0) {
      return res.status(403).json({ error: 'Unable to connect with this user' });
    }

    // Figure out shared reason (hometown or university match)
    const both = await pool.query(
      `SELECT id, hometown, university FROM users WHERE id IN ($1, $2)`,
      [req.userId, targetUserId]
    );
    if (both.rows.length < 2) return res.status(404).json({ error: 'User not found' });

    const me = both.rows.find(u => u.id === req.userId);
    const them = both.rows.find(u => u.id === targetUserId);
    let reason = null;
    if (me.hometown && me.hometown === them.hometown) reason = 'same_hometown';
    else if (me.university && me.university === them.university) reason = 'same_university';

    // user_a/user_b stored in a consistent order so the UNIQUE constraint
    // catches duplicates regardless of who initiated
    const [userA, userB] = [req.userId, targetUserId].sort();

    const result = await pool.query(
      `INSERT INTO connections (user_a, user_b, reason)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_a, user_b) DO NOTHING
       RETURNING id, reason, created_at`,
      [userA, userB, reason]
    );

    if (result.rows.length === 0) {
      // Already existed - fetch it instead
      const existing = await pool.query(
        `SELECT id, reason, created_at FROM connections WHERE user_a = $1 AND user_b = $2`,
        [userA, userB]
      );
      return res.status(200).json({ connection: existing.rows[0], message: 'Connection already exists' });
    }

    return res.status(201).json({ connection: result.rows[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong creating the connection' });
  }
});

// GET /connections
// Lists the logged-in user's connections with the other person's basic info.
router.get('/', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         c.id AS connection_id,
         c.reason,
         c.created_at,
         u.id AS other_user_id,
         u.name AS other_user_name
       FROM connections c
       JOIN users u ON u.id = (CASE WHEN c.user_a = $1 THEN c.user_b ELSE c.user_a END)
       WHERE c.user_a = $1 OR c.user_b = $1
       ORDER BY c.created_at DESC`,
      [req.userId]
    );
    return res.json({ connections: result.rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong fetching your connections' });
  }
});

module.exports = router;