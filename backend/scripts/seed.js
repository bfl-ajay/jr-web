const bcrypt = require('bcryptjs');
const { initDatabase, getDatabase } = require('../src/utils/database');
const { createUser } = require('../src/utils/auth');

function seedDatabase() {
  try {
    console.log('🌱 Seeding database...');
    
    // Create demo users
    createUser('demo', 'demo@example.com', 'demo123', 'user');
    createUser('admin', 'admin@example.com', 'admin123', 'admin');
    
    console.log('✅ Database seeded successfully!');
    console.log('Demo credentials:');
    console.log('  Username: demo | Password: demo123');
    console.log('  Username: admin | Password: admin123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

// Run seeding
require('dotenv').config();

initDatabase();
seedDatabase();
