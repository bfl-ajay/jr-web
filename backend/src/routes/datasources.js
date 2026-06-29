const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { getDatabase } = require('../utils/database');

/**
 * @swagger
 * /api/datasources:
 *   get:
 *     summary: Get all data sources
 *     tags: [DataSources]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of data sources
 */
router.get('/', authMiddleware, async (req, res) => {
  try {
    const db = getDatabase();
    const datasources = await db.all(
      'SELECT id, name, type, userId, createdAt FROM datasources WHERE userId = ?',
      [req.user.userId]
    );
    res.json(datasources);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/datasources:
 *   post:
 *     summary: Create a new data source
 *     tags: [DataSources]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               type:
 *                 type: string
 *               config:
 *                 type: object
 *     responses:
 *       201:
 *         description: Data source created
 */
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, type, config, components } = req.body;

    if (!name || !type || !config) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const db = getDatabase();
    const componentsJson = components && Array.isArray(components) ? JSON.stringify(components) : null;
    
    const result = await db.run(
      'INSERT INTO datasources (userId, name, type, host, port, `database`, username, password, query, components) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [req.user.userId, name, type, config.host || null, config.port || null, config.database || null, config.username || null, config.password || null, config.query || null, componentsJson]
    );

    res.status(201).json({ id: result.lastID, name, type, message: 'Data source created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/datasources/{id}:
 *   get:
 *     summary: Get a data source
 *     tags: [DataSources]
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
 *         description: Data source details
 */
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const db = getDatabase();
    const datasource = await db.get(
      'SELECT * FROM datasources WHERE id = ? AND userId = ?',
      [req.params.id, req.user.userId]
    );

    if (!datasource) {
      return res.status(404).json({ error: 'Data source not found' });
    }

    // Parse components JSON if exists
    if (datasource.components && typeof datasource.components === 'string') {
      try {
        datasource.components = JSON.parse(datasource.components);
      } catch (e) {
        datasource.components = [];
      }
    } else if (!datasource.components) {
      datasource.components = [];
    }

    res.json(datasource);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/datasources/{id}:
 *   put:
 *     summary: Update a data source
 *     tags: [DataSources]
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
 *         description: Data source updated
 */
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { name, type, config, components } = req.body;
    const db = getDatabase();
    
    const componentsJson = components && Array.isArray(components) ? JSON.stringify(components) : null;

    await db.run(
      'UPDATE datasources SET name = ?, type = ?, host = ?, port = ?, `database` = ?, username = ?, password = ?, query = ?, components = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ? AND userId = ?',
      [name, type, config?.host || null, config?.port || null, config?.database || null, config?.username || null, config?.password || null, config?.query || null, componentsJson, req.params.id, req.user.userId]
    );

    res.json({ id: req.params.id, updated: true, message: 'Data source updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/datasources/{id}:
 *   delete:
 *     summary: Delete a data source
 *     tags: [DataSources]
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
 *         description: Data source deleted
 */
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const db = getDatabase();
    await db.run('DELETE FROM datasources WHERE id = ? AND userId = ?', [req.params.id, req.user.userId]);
    res.json({ deleted: true, message: 'Data source deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
