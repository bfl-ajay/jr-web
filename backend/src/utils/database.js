// MySQL Database Connection and Operations
const mysql = require('mysql2/promise');
require('dotenv').config();

let pool = null;
let dbInstance = null;

class Database {
  constructor(connectionPool) {
    this.pool = connectionPool;
  }

  // Execute INSERT, UPDATE, DELETE queries
  async run(sql, params = []) {
    const connection = await this.pool.getConnection();
    try {
      const [result] = await connection.execute(sql, params);
      return {
        lastID: result.insertId,
        changes: result.affectedRows,
      };
    } finally {
      connection.release();
    }
  }

  // Get single record
  async get(sql, params = []) {
    const connection = await this.pool.getConnection();
    try {
      const [rows] = await connection.execute(sql, params);
      return rows.length > 0 ? rows[0] : null;
    } finally {
      connection.release();
    }
  }

  // Get multiple records
  async all(sql, params = []) {
    const connection = await this.pool.getConnection();
    try {
      const [rows] = await connection.execute(sql, params);
      return rows;
    } finally {
      connection.release();
    }
  }

  // Execute raw SQL (for CREATE TABLE, etc.)
  async exec(sql) {
    const connection = await this.pool.getConnection();
    try {
      await connection.query(sql);
    } finally {
      connection.release();
    }
  }

  // Initialize database tables
  async initialize() {
    try {
      // Create users table
      await this.exec(`
        CREATE TABLE IF NOT EXISTS users (
          id INT PRIMARY KEY AUTO_INCREMENT,
          username VARCHAR(255) NOT NULL UNIQUE,
          email VARCHAR(255) NOT NULL UNIQUE,
          password VARCHAR(255) NOT NULL,
          role VARCHAR(50) DEFAULT 'user',
          createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
      `);

      // Create reports table
      await this.exec(`
        CREATE TABLE IF NOT EXISTS reports (
          id INT PRIMARY KEY AUTO_INCREMENT,
          userId INT NOT NULL,
          name VARCHAR(255) NOT NULL,
          description TEXT,
          jrxml LONGTEXT NOT NULL,
          designElements JSON,
          createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
        )
      `);

      // Create datasources table
      await this.exec(`
        CREATE TABLE IF NOT EXISTS datasources (
          id INT PRIMARY KEY AUTO_INCREMENT,
          userId INT NOT NULL,
          name VARCHAR(255) NOT NULL,
          type VARCHAR(50) NOT NULL,
          host VARCHAR(255),
          port INT,
          \`database\` VARCHAR(255),
          username VARCHAR(255),
          password VARCHAR(255),
          query TEXT,
          components JSON,
          createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
        )
      `);

      // Create schedules table
      await this.exec(`
        CREATE TABLE IF NOT EXISTS schedules (
          id INT PRIMARY KEY AUTO_INCREMENT,
          userId INT NOT NULL,
          reportId INT NOT NULL,
          name VARCHAR(255) NOT NULL,
          description TEXT,
          cronExpression VARCHAR(255) NOT NULL,
          emailNotification VARCHAR(255),
          isActive BOOLEAN DEFAULT true,
          lastRun DATETIME,
          nextRun DATETIME,
          createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (reportId) REFERENCES reports(id) ON DELETE CASCADE
        )
      `);

      // Create execution_history table
      await this.exec(`
        CREATE TABLE IF NOT EXISTS execution_history (
          id INT PRIMARY KEY AUTO_INCREMENT,
          scheduleId INT NOT NULL,
          status VARCHAR(50) NOT NULL,
          message TEXT,
          executedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (scheduleId) REFERENCES schedules(id) ON DELETE CASCADE
        )
      `);

      console.log('✅ MySQL Database tables initialized successfully');
    } catch (error) {
      if (error.code === 'ER_DB_CREATE_EXISTS' || error.message.includes('already exists')) {
        console.log('✅ Database tables already exist');
      } else {
        console.error('❌ Database initialization error:', error.message);
      }
    }
  }

  // Close pool
  async close() {
    if (this.pool) {
      await this.pool.end();
    }
  }
}

async function initDatabase() {
  try {
    // Create connection pool with your MySQL credentials
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'Ajay452',
      database: process.env.DB_NAME || 'jasper_studio_db',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelayMs: 0,
    });

    // Create database instance
    dbInstance = new Database(pool);

    // Test connection
    const connection = await pool.getConnection();
    console.log('✅ MySQL connection successful');
    connection.release();

    // Initialize tables
    await dbInstance.initialize();

    return dbInstance;
  } catch (error) {
    console.error('❌ Failed to initialize MySQL database:', error.message);
    throw error;
  }
}

function getDatabase() {
  if (!dbInstance) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return dbInstance;
}

async function closeDatabase() {
  if (dbInstance) {
    await dbInstance.close();
    console.log('✅ Database connection closed');
  }
}

module.exports = {
  initDatabase,
  getDatabase,
  closeDatabase,
};

