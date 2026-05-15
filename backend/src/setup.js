const pool = require('./config/db');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function setup() {
  console.log('🔧 Setting up Meya database schema on Supabase...');
  try {
    const schema = fs.readFileSync(path.join(__dirname, '../schema.sql'), 'utf8');
    await pool.query(schema);
    console.log('✅ Schema created successfully!');
    console.log('\n👉 Now run: npm run seed');
    process.exit(0);
  } catch (err) {
    console.error('❌ Setup failed:', err.message);
    process.exit(1);
  }
}

setup();
