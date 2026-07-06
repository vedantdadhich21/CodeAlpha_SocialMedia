const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

// POST /api/follows/:username - toggle follow
router.post('/:username', authenticateToken, (req, res) => {
  const target = db.prepare('SELECT id FROM users WHERE username = ?').get(req.params.username.toLowerCase());
  if (!target) return res.status(404).json({ error: 'User not found.' });
  if (target.id === req.user.id) return res.status(400).json({ error: 'Cannot follow yourself.' });

  const existing = db.prepare('SELECT id FROM follows WHERE follower_id = ? AND following_id = ?').get(req.user.id, target.id);
  if (existing) {
    db.prepare('DELETE FROM follows WHERE id = ?').run(existing.id);
    res.json({ following: false });
  } else {
    db.prepare('INSERT INTO follows (follower_id, following_id) VALUES (?, ?)').run(req.user.id, target.id);
    res.json({ following: true });
  }
});

// GET /api/follows/:username/status - check if current user follows username
router.get('/:username/status', authenticateToken, (req, res) => {
  const target = db.prepare('SELECT id FROM users WHERE username = ?').get(req.params.username.toLowerCase());
  if (!target) return res.json({ following: false });
  const existing = db.prepare('SELECT id FROM follows WHERE follower_id = ? AND following_id = ?').get(req.user.id, target.id);
  res.json({ following: !!existing });
});

// GET /api/follows/suggestions - users to follow
router.get('/suggestions', authenticateToken, (req, res) => {
  const suggestions = db.prepare(`
    SELECT u.id, u.username, u.avatar_color, u.bio
    FROM users u
    WHERE u.id != ?
    AND u.id NOT IN (SELECT following_id FROM follows WHERE follower_id = ?)
    ORDER BY RANDOM()
    LIMIT 5
  `).all(req.user.id, req.user.id);
  res.json(suggestions);
});

module.exports = router;
