const express = require('express');
const pool = require('../db/pool');
const requireAuth = require('../middleware/auth');

const router = express.Router();

// Confirms the logged-in user is actually part of this connection
// before letting them read or write messages in it.
async function assertMember(connectionId, userId) {
  const result = await pool.query(
    `SELECT user_a, user_b FROM connections WHERE id = $1`,
    [connectionId]
  );
  const connection = result.rows[0];
  if (!connection) return { ok: false, status: 404, error: 'Connection not found' };
  if (connection.user_a !== userId && connection.user_b !== userId) {
    return { ok: false, status: 403, error: "You're not part of this connection" };
  }
  return { ok: true };
}

// POST /messages
// Body: { connectionId, body }
router.post('/', requireAuth, async (req, res) => {
  const { connectionId, body } = req.body;
  if (!connectionId || !body || !body.trim()) {
    return res.status(400).json({ error: 'connectionId and a non-empty body are required' });
  }

  try {
    const membership = await assertMember(connectionId, req.userId);
    if (!membership.ok) return res.status(membership.status).json({ error: membership.error });

    const result = await pool.query(
      `INSERT INTO messages (connection_id, sender_id, body)
       VALUES ($1, $2, $3)
       RETURNING id, connection_id, sender_id, body, created_at`,
      [connectionId, req.userId, body.trim()]
    );

    return res.status(201).json({ message: result.rows[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong sending your message' });
  }
});

// GET /messages/:connectionId
// Fetches the full thread, oldest first, and marks the other person's
// messages as read since you're the one viewing them now.
router.get('/:connectionId', requireAuth, async (req, res) => {
  const { connectionId } = req.params;

  try {
    const membership = await assertMember(connectionId, req.userId);
    if (!membership.ok) return res.status(membership.status).json({ error: membership.error });

    await pool.query(
      `UPDATE messages
       SET read_at = now()
       WHERE connection_id = $1 AND sender_id != $2 AND read_at IS NULL`,
      [connectionId, req.userId]
    );

    const result = await pool.query(
      `SELECT id, sender_id, body, read_at, created_at
       FROM messages
       WHERE connection_id = $1
       ORDER BY created_at ASC`,
      [connectionId]
    );

    return res.json({ messages: result.rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong fetching messages' });
  }
});

module.exports = router;