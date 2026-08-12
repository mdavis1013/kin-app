const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const pool = require('../db/pool');

const router = express.Router();

// Only .edu emails allowed. Swap this list/regex out as you expand past UF.
const ALLOWED_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.edu$/i;

function generateCode() {
  return crypto.randomInt(100000, 999999).toString();
}

// POST /auth/signup
// Creates an unverified user and issues a verification code.
// TODO: wire up a real email provider (e.g. Resend/Postmark) instead of console.log.
router.post('/signup', async (req, res) => {
  const { school_email, password, name, hometown, university } = req.body;

  if (!school_email || !password || !name) {
    return res.status(400).json({ error: 'school_email, password, and name are required' });
  }
  if (!ALLOWED_EMAIL_REGEX.test(school_email)) {
    return res.status(400).json({ error: 'A valid .edu school email is required' });
  }

  try {
    const existing = await pool.query('SELECT id FROM users WHERE school_email = $1', [school_email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const password_hash = await bcrypt.hash(password, 12);
    const verification_code = generateCode();

    const result = await pool.query(
      `INSERT INTO users (school_email, password_hash, name, hometown, university, verification_code)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, school_email, name`,
      [school_email, password_hash, name, hometown ?? null, university ?? null, verification_code]
    );

    // Stub: replace with real email send
    console.log(`[verification] ${school_email} code: ${verification_code}`);

    return res.status(201).json({ user: result.rows[0], message: 'Verification code sent to school email' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong creating your account' });
  }
});

// POST /auth/verify
router.post('/verify', async (req, res) => {
  const { school_email, code } = req.body;
  if (!school_email || !code) {
    return res.status(400).json({ error: 'school_email and code are required' });
  }

  try {
    const result = await pool.query(
      'SELECT id, verification_code, verified FROM users WHERE school_email = $1',
      [school_email]
    );
    const user = result.rows[0];
    if (!user) return res.status(404).json({ error: 'No account found for this email' });
    if (user.verified) return res.status(200).json({ message: 'Already verified' });
    if (user.verification_code !== code) {
      return res.status(400).json({ error: 'Incorrect verification code' });
    }

    await pool.query('UPDATE users SET verified = TRUE, verification_code = NULL WHERE id = $1', [user.id]);
    return res.json({ message: 'Email verified' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong verifying your account' });
  }
});

// POST /auth/login
router.post('/login', async (req, res) => {
  const { school_email, password } = req.body;
  if (!school_email || !password) {
    return res.status(400).json({ error: 'school_email and password are required' });
  }

  try {
    const result = await pool.query(
      'SELECT id, password_hash, verified, name FROM users WHERE school_email = $1',
      [school_email]
    );
    const user = result.rows[0];
    if (!user) return res.status(401).json({ error: 'Invalid email or password' });

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ error: 'Invalid email or password' });

    if (!user.verified) {
      return res.status(403).json({ error: 'Please verify your school email before logging in' });
    }

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET || 'dev-secret', {
      expiresIn: '30d',
    });

    return res.json({ token, user: { id: user.id, name: user.name } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong logging you in' });
  }
});

module.exports = router;
