const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

// GET /api/users/:username - get profile
router.get('/:username', (req, res) => {
  const user = db.prepare(
    'SELECT id, username, bio, avatar_color, created_at FROM users WHERE username = ?'
  ).get(req.params.username.toLowerCase());
  if (!user) return res.status(404).json({ error: 'User not found.' });

  const postCount = db.prepare('SELECT COUNT(*) as count FROM posts WHERE user_id = ?').get(user.id).count;
  const followerCount = db.prepare('SELECT COUNT(*) as count FROM follows WHERE following_id = ?').get(user.id).count;
  const followingCount = db.prepare('SELECT COUNT(*) as count FROM follows WHERE follower_id = ?').get(user.id).count;

  res.json({ ...user, post_count: postCount, follower_count: followerCount, following_count: followingCount });
});

// GET /api/users/:username/posts - get user posts
router.get('/:username/posts', (req, res) => {
  const user = db.prepare('SELECT id FROM users WHERE username = ?').get(req.params.username.toLowerCase());
  if (!user) return res.status(404).json({ error: 'User not found.' });

  const viewerId = req.query.viewer_id ? parseInt(req.query.viewer_id) : null;

  const posts = db.prepare(`
    SELECT p.*, u.username, u.avatar_color,
      (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) as like_count,
      (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) as comment_count
      ${viewerId ? ', (SELECT COUNT(*) FROM likes l2 WHERE l2.post_id = p.id AND l2.user_id = ?) as is_liked' : ''}
    FROM posts p JOIN users u ON p.user_id = u.id
    WHERE p.user_id = ?
    ORDER BY p.created_at DESC
  `).all(...(viewerId ? [viewerId, user.id] : [user.id]));

  res.json(posts);
});

// PUT /api/users/me/profile - update bio
router.put('/me/profile', authenticateToken, (req, res) => {
  const { bio } = req.body;
  db.prepare('UPDATE users SET bio = ? WHERE id = ?').run(bio || '', req.user.id);
  res.json({ message: 'Profile updated.' });
});

// GET /api/users/:username/followers
router.get('/:username/followers', (req, res) => {
  const user = db.prepare('SELECT id FROM users WHERE username = ?').get(req.params.username.toLowerCase());
  if (!user) return res.status(404).json({ error: 'User not found.' });
  const followers = db.prepare(`
    SELECT u.id, u.username, u.avatar_color, u.bio
    FROM follows f JOIN users u ON f.follower_id = u.id
    WHERE f.following_id = ?
    ORDER BY f.created_at DESC
  `).all(user.id);
  res.json(followers);
});

// GET /api/users/:username/following
router.get('/:username/following', (req, res) => {
  const user = db.prepare('SELECT id FROM users WHERE username = ?').get(req.params.username.toLowerCase());
  if (!user) return res.status(404).json({ error: 'User not found.' });
  const following = db.prepare(`
    SELECT u.id, u.username, u.avatar_color, u.bio
    FROM follows f JOIN users u ON f.following_id = u.id
    WHERE f.follower_id = ?
    ORDER BY f.created_at DESC
  `).all(user.id);
  res.json(following);
});

// GET /api/users - search users
router.get('/', (req, res) => {
  const { q } = req.query;
  if (!q) return res.json([]);
  const users = db.prepare(`
    SELECT id, username, bio, avatar_color
    FROM users WHERE username LIKE ? LIMIT 10
  `).all(`%${q}%`);
  res.json(users);
});

module.exports = router;
