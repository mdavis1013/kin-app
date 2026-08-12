const express = require('express');
const pool = require('../db/pool');
const requireAuth = require('../middleware/auth');

const router = express.Router();

// GET /discover
// Returns nearby VERIFIED users who share your hometown or university,
// excluding yourself and anyone you've blocked or who has blocked you.
//
// IMPORTANT: this query only ever SELECTs a rounded distance, never
// latitude/longitude. Precise coordinates never leave the database —
// there is no code path here that could leak them, even by accident.
router.get('/', requireAuth, async (req, res) => {
  try {
    const me = await pool.query(
      'SELECT hometown, university, approx_location FROM users WHERE id = $1',
      [req.userId]
    );
    const myProfile = me.rows[0];

    if (!myProfile) return res.status(404).json({ error: 'User not found' });
    if (!myProfile.approx_location) {
      return res.status(400).json({ error: 'Set your location first via PATCH /users/me/location' });
    }

    const result = await pool.query(
      `SELECT
         u.id,
         u.name,
         u.hometown,
         u.university,
         ROUND(
           (ST_Distance(u.approx_location, me.approx_location) / 1609.34)::numeric, 1
         ) AS distance_miles
       FROM users u
       CROSS JOIN (SELECT approx_location FROM users WHERE id = $1) me
       WHERE u.id != $1
         AND u.verified = TRUE
         AND u.approx_location IS NOT NULL
         AND (u.hometown = $2 OR u.university = $3)
         AND u.id NOT IN (
           SELECT blocked_id FROM blocks WHERE blocker_id = $1
           UNION
           SELECT blocker_id FROM blocks WHERE blocked_id = $1
         )
       ORDER BY distance_miles ASC
       LIMIT 20`,
      [req.userId, myProfile.hometown, myProfile.university]
    );

    return res.json({ results: result.rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong finding nearby people' });
  }
});

module.exports = router;