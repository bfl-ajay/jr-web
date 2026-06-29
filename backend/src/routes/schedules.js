const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { getDatabase } = require('../utils/database');

/**
 * @swagger
 * /api/schedules:
 *   get:
 *     summary: Get all schedules
 *     tags: [Schedules]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of schedules
 */
router.get('/', authMiddleware, async (req, res) => {
  try {
    const db = getDatabase();
    const schedules = await db.all(
      `SELECT s.*, r.name as reportName FROM schedules s 
       LEFT JOIN reports r ON s.reportId = r.id 
       WHERE s.userId = ?`,
      [req.user.userId]
    );
    res.json(schedules);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/schedules:
 *   post:
 *     summary: Create a new schedule
 *     tags: [Schedules]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reportId:
 *                 type: integer
 *               cronExpression:
 *                 type: string
 *               exportFormat:
 *                 type: string
 *               recipientEmails:
 *                 type: string
 *     responses:
 *       201:
 *         description: Schedule created
 */
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { reportId, name, cronExpression, emailNotification, isActive } = req.body;

    if (!reportId || !cronExpression) {
      return res.status(400).json({ error: 'reportId and cronExpression required' });
    }

    const db = getDatabase();
    const result = await db.run(
      `INSERT INTO schedules (userId, reportId, name, cronExpression, emailNotification, isActive)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.user.userId, reportId, name || 'Schedule ' + Date.now(), cronExpression, emailNotification || '', isActive !== false ? 1 : 0]
    );

    res.status(201).json({ id: result.lastID, message: 'Schedule created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/schedules/{id}:
 *   put:
 *     summary: Update a schedule
 *     tags: [Schedules]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Schedule updated
 */
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { name, cronExpression, emailNotification, isActive } = req.body;
    const db = getDatabase();

    await db.run(
      'UPDATE schedules SET name = ?, cronExpression = ?, emailNotification = ?, isActive = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ? AND userId = ?',
      [name || '', cronExpression || '', emailNotification || '', isActive !== false ? 1 : 0, req.params.id, req.user.userId]
    );

    res.json({ updated: true, message: 'Schedule updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/schedules/{id}:
 *   delete:
 *     summary: Delete a schedule
 *     tags: [Schedules]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Schedule deleted
 */
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const db = getDatabase();
    await db.run('DELETE FROM schedules WHERE id = ? AND userId = ?', [req.params.id, req.user.userId]);
    res.json({ deleted: true, message: 'Schedule deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
