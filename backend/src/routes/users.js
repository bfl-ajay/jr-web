const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { getDatabase } = require('../utils/database');

/**
 * @swagger
 * /api/users/profile:
 *   get:
 *     summary: Get user profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile
 */
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const db = getDatabase();
    const user = await db.get(
      'SELECT id, username, email, role, createdAt FROM users WHERE id = ?',
      [req.user.userId]
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
