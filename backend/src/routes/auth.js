const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('../db');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'change-this';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';

router.post('/login', (req, res) => {
  const username = (req.body && (req.body.username || req.body.id || req.body.user)) || '';
  const password = (req.body && req.body.password) || '';

  if (!username || !password) {
    return res.status(400).json({ error: 'missing-credentials' });
  }

  const q = `SELECT id, username, password, role, name FROM users WHERE username = ? LIMIT 1`;
  db.get(q, [username], (err, row) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    if (!row) return res.status(401).json({ error: 'Invalid credentials' });

    const stored = row.password || '';
    // 해시 저장/평문 저장 둘 다 호환
    const ok = stored.startsWith('$2')
      ? bcrypt.compareSync(password, stored)
      : stored === password;

    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { id: row.id, username: row.username, role: row.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.json({
      token,
      user: { id: row.id, username: row.username, role: row.role, name: row.name }
    });
  });
});

module.exports = router;
