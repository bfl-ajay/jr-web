const mysql = require('mysql2/promise');

/**
 * Query data from a specific component (table/view) in a datasource
 * @param {Object} datasource - Datasource configuration
 * @param {string} componentName - Component/table name to query
 * @param {number} limit - Max rows to return (default 100)
 */
async function queryComponentData(datasource, componentName, limit = 100) {
  if (!datasource || !componentName) {
    throw new Error('Datasource and component name required');
  }

  let connection;
  try {
    // Create connection to the datasource database
    connection = await mysql.createConnection({
      host: datasource.host,
      port: datasource.port || 3306,
      user: datasource.username,
      password: datasource.password,
      database: datasource.database,
    });

    // Clean component name (remove emojis if present)
    const cleanComponentName = componentName.replace(/^[📋👁️⚙️]\s*/, '').trim();

    // Query the table/view
    const query = `SELECT * FROM \`${cleanComponentName}\` LIMIT ${Math.min(limit, 1000)}`;
    const [rows, fields] = await connection.execute(query);

    await connection.end();

    return {
      componentName: cleanComponentName,
      rowCount: rows.length,
      columnCount: fields.length,
      columns: fields.map(f => ({ name: f.name, type: f.columnType })),
      data: rows,
      sample: rows.slice(0, 5), // Return first 5 rows as sample
    };
  } catch (error) {
    if (connection) {
      await connection.end().catch(() => {});
    }
    throw new Error(`Failed to query ${componentName}: ${error.message}`);
  }
}

/**
 * Get column information from a component
 * @param {Object} datasource - Datasource configuration
 * @param {string} componentName - Component/table name
 */
async function getComponentSchema(datasource, componentName) {
  if (!datasource || !componentName) {
    throw new Error('Datasource and component name required');
  }

  let connection;
  try {
    connection = await mysql.createConnection({
      host: datasource.host,
      port: datasource.port || 3306,
      user: datasource.username,
      password: datasource.password,
      database: datasource.database,
    });

    // Clean component name
    const cleanComponentName = componentName.replace(/^[📋👁️⚙️]\s*/, '').trim();

    // Get column information
    const query = `SELECT COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE, COLUMN_KEY FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = ? AND TABLE_SCHEMA = ?`;
    const [columns] = await connection.execute(query, [cleanComponentName, datasource.database]);

    await connection.end();

    return {
      componentName: cleanComponentName,
      columns: columns.map(col => ({
        name: col.COLUMN_NAME,
        type: col.COLUMN_TYPE,
        nullable: col.IS_NULLABLE === 'YES',
        isPrimaryKey: col.COLUMN_KEY === 'PRI',
      })),
    };
  } catch (error) {
    if (connection) {
      await connection.end().catch(() => {});
    }
    throw new Error(`Failed to get schema for ${componentName}: ${error.message}`);
  }
}

module.exports = {
  queryComponentData,
  getComponentSchema,
};
