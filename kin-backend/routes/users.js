const express = require('express');
const pool = require('../db/pool');
const requireAuth = require('../middleware/auth');

const router = express.Router();

// Rounds coordinates to ~2 decimal places (~1.1km of fuzz at the equator).
// This means we never even store a precise location in the first place —
// precision is destroyed before it reaches the database, not just hidden later.
function fuzz(coord) {
  return Math.round(coord * 100) / 100;
}

// PATCH /users/me/location
// Body: { latitude, longitude }
router.patch('/me/location', requireAuth, async (req, res) => {
  const { latitude, longitude } = req.body;

  if (typeof latitude !== 'number' || typeof longitude !== 'number') {
    return res.status(400).json({ error: 'latitude and longitude must be numbers' });
  }
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    return res.status(400).json({ error: 'latitude/longitude out of range' });
  }

  const fuzzedLat = fuzz(latitude);
  const fuzzedLng = fuzz(longitude);

  try {
    await pool.query(
      `UPDATE users
       SET approx_location = ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography
       WHERE id = $3`,
      [fuzzedLng, fuzzedLat, req.userId]
    );
    return res.json({ message: 'Location updated' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong updating your location' });
  }
});

module.exports = router;