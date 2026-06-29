const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { getDatabase } = require('../utils/database');
const { queryComponentData, getComponentSchema } = require('../utils/dataQueryService');

/**
 * @swagger
 * /api/reports:
 *   get:
 *     summary: Get all reports for the current user
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of reports
 */
router.get('/', authMiddleware, async (req, res) => {
  try {
    const db = getDatabase();
    const reports = await db.all('SELECT * FROM reports WHERE userId = ? ORDER BY updatedAt DESC', [req.user.userId]);
    res.json(reports);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/reports/{id}:
 *   get:
 *     summary: Get a specific report
 *     tags: [Reports]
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
 *         description: Report details
 */
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const db = getDatabase();
    const report = await db.get(
      'SELECT * FROM reports WHERE id = ? AND userId = ?',
      [req.params.id, req.user.userId]
    );

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    res.json(report);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/reports:
 *   post:
 *     summary: Create a new report
 *     tags: [Reports]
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
 *               description:
 *                 type: string
 *               jrxml:
 *                 type: string
 *     responses:
 *       201:
 *         description: Report created
 */
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, description, jrxml, designElements, title } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Report name is required' });
    }

    // Generate default JRXML if not provided
    let finalJrxml = jrxml;
    if (!jrxml) {
      finalJrxml = `<?xml version="1.0" encoding="UTF-8"?>
<jasperReport xmlns="http://jasperreports.sourceforge.net/jasperreports" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://jasperreports.sourceforge.net/jasperreports http://jasperreports.sourceforge.net/xsd/jasperreport.xsd" name="${name}" pageWidth="595" pageHeight="842" columnWidth="555" leftMargin="20" rightMargin="20" topMargin="20" bottomMargin="20">
  <property name="com.jaspersoft.studio.data.defaultdataadapter" value="New Data Adapter"/>
  <title>
    <band height="79">
      <staticText>
        <reportElement x="0" y="0" width="555" height="79" uuid="12345678-1234-1234-1234-123456789012"/>
        <textElement textAlignment="Center" verticalAlignment="Middle">
          <font size="24" isBold="true"/>
        </textElement>
        <text><![CDATA[${title || name}]]></text>
      </staticText>
    </band>
  </title>
  <pageHeader>
    <band height="35"/>
  </pageHeader>
  <detail>
    <band height="100">
      <staticText>
        <reportElement x="0" y="20" width="555" height="60" uuid="87654321-4321-4321-4321-210987654321"/>
        <textElement textAlignment="Center" verticalAlignment="Middle">
          <font size="14"/>
        </textElement>
        <text><![CDATA[Report content goes here]]></text>
      </staticText>
    </band>
  </detail>
  <pageFooter>
    <band height="54"/>
  </pageFooter>
</jasperReport>`;
    }

    const db = getDatabase();
    const result = await db.run(
      'INSERT INTO reports (userId, name, description, jrxml, designElements) VALUES (?, ?, ?, ?, ?)',
      [req.user.userId, name, description || '', finalJrxml, designElements ? JSON.stringify(designElements) : null]
    );

    res.status(201).json({ id: result.lastID, name, description, message: 'Report created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/reports/{id}:
 *   put:
 *     summary: Update a report
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               jrxml:
 *                 type: string
 *     responses:
 *       200:
 *         description: Report updated
 */
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { name, description, jrxml, designElements } = req.body;
    const db = getDatabase();

    await db.run(
      'UPDATE reports SET name = ?, description = ?, jrxml = ?, designElements = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ? AND userId = ?',
      [name || '', description || '', jrxml || '', designElements ? JSON.stringify(designElements) : null, req.params.id, req.user.userId]
    );

    res.json({ id: req.params.id, updated: true, message: 'Report updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/reports/{id}:
 *   delete:
 *     summary: Delete a report
 *     tags: [Reports]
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
 *         description: Report deleted
 */
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const db = getDatabase();
    await db.run('DELETE FROM reports WHERE id = ? AND userId = ?', [req.params.id, req.user.userId]);
    res.json({ deleted: true, message: 'Report deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/reports/{reportId}/data/{datasourceId}/{component}:
 *   get:
 *     summary: Query real data from a component
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: reportId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: datasourceId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: component
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 100
 *     responses:
 *       200:
 *         description: Component data
 */
router.get('/:reportId/data/:datasourceId/:component', authMiddleware, async (req, res) => {
  try {
    const db = getDatabase();
    const { reportId, datasourceId, component } = req.params;
    const limit = parseInt(req.query.limit) || 100;

    // Verify report ownership
    const report = await db.get(
      'SELECT id FROM reports WHERE id = ? AND userId = ?',
      [reportId, req.user.userId]
    );
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Get datasource
    const datasource = await db.get(
      'SELECT * FROM datasources WHERE id = ? AND userId = ?',
      [datasourceId, req.user.userId]
    );
    if (!datasource) {
      return res.status(404).json({ error: 'Datasource not found' });
    }

    // Query component data
    const data = await queryComponentData(datasource, component, limit);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/reports/{reportId}/schema/{datasourceId}/{component}:
 *   get:
 *     summary: Get component schema
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: reportId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: datasourceId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: component
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Component schema
 */
router.get('/:reportId/schema/:datasourceId/:component', authMiddleware, async (req, res) => {
  try {
    const db = getDatabase();
    const { reportId, datasourceId, component } = req.params;

    // Verify report ownership
    const report = await db.get(
      'SELECT id FROM reports WHERE id = ? AND userId = ?',
      [reportId, req.user.userId]
    );
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Get datasource
    const datasource = await db.get(
      'SELECT * FROM datasources WHERE id = ? AND userId = ?',
      [datasourceId, req.user.userId]
    );
    if (!datasource) {
      return res.status(404).json({ error: 'Datasource not found' });
    }

    // Get component schema
    const schema = await getComponentSchema(datasource, component);
    res.json(schema);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/reports/{id}/export:
 *   post:
 *     summary: Export report as PDF or Excel
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: format
 *         schema:
 *           type: string
 *           enum: [pdf, excel]
 *           default: pdf
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               data:
 *                 type: array
 *                 description: Report data to export
 *     responses:
 *       200:
 *         description: Exported file
 */
router.post('/:id/export', authMiddleware, async (req, res) => {
  try {
    const db = getDatabase();
    const { id } = req.params;
    const format = req.query.format || 'pdf';
    const { data = [] } = req.body;

    // Verify report ownership
    const report = await db.get(
      'SELECT * FROM reports WHERE id = ? AND userId = ?',
      [id, req.user.userId]
    );
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    if (format === 'excel') {
      // Export to Excel
      const ExcelJS = require('exceljs');
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Report');

      // Add title
      worksheet.mergeCells('A1:D1');
      const titleRow = worksheet.getCell('A1');
      titleRow.value = report.name;
      titleRow.font = { bold: true, size: 14 };
      titleRow.alignment = { horizontal: 'center' };

      // Add data
      if (data.length > 0) {
        const columns = Object.keys(data[0]);
        worksheet.addRow(columns);

        data.forEach((row) => {
          worksheet.addRow(Object.values(row));
        });

        // Auto-fit columns
        columns.forEach((col, idx) => {
          worksheet.getColumn(idx + 1).width = 15;
        });
      }

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="${report.name}.xlsx"`);
      await workbook.xlsx.write(res);
      res.end();
    } else {
      // Export to PDF
      const PDFDocument = require('pdfkit');
      const doc = new PDFDocument();

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${report.name}.pdf"`);

      doc.pipe(res);

      // Add title
      doc.fontSize(18).font('Helvetica-Bold').text(report.name, { align: 'center' });
      doc.moveDown();

      // Add timestamp
      doc.fontSize(10).font('Helvetica').text(`Generated: ${new Date().toLocaleString()}`, { align: 'right' });
      doc.moveDown();

      // Add data table
      if (data.length > 0) {
        const columns = Object.keys(data[0]);
        const columnWidth = 540 / columns.length;

        // Header row
        doc.fontSize(10).font('Helvetica-Bold');
        columns.forEach((col) => {
          doc.text(col, { width: columnWidth, align: 'left' });
        });

        // Data rows
        doc.fontSize(9).font('Helvetica');
        data.slice(0, 100).forEach((row) => {
          columns.forEach((col) => {
            doc.text(String(row[col] || ''), { width: columnWidth, align: 'left' });
          });
          doc.moveDown();
        });

        if (data.length > 100) {
          doc.text(`... and ${data.length - 100} more rows`, { align: 'center', style: 'italic' });
        }
      }

      doc.end();
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
