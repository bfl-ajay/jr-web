const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { getDatabase } = require('../utils/database');

function hashPassword(password) {
  return bcrypt.hashSync(password, 10);
}

function verifyPassword(password, hash) {
  return bcrypt.compareSync(password, hash);
}

function generateToken(userId, username, role) {
  return jwt.sign(
    { userId, username, role },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
}

async function createUser(username, email, password, role = 'user') {
  const db = getDatabase();
  const hashedPassword = hashPassword(password);

  const result = await db.run(
    'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
    [username, email, hashedPassword, role]
  );

  return result.lastID;
}

async function getUserByUsername(username) {
  const db = getDatabase();
  return await db.get('SELECT * FROM users WHERE username = ?', [username]);
}

async function getUserById(id) {
  const db = getDatabase();
  return await db.get('SELECT id, username, email, role, createdAt FROM users WHERE id = ?', [id]);
}

module.exports = {
  hashPassword,
  verifyPassword,
  generateToken,
  createUser,
  getUserByUsername,
  getUserById,
};
