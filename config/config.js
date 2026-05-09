module.exports = {
  JWT_SECRET: process.env.JWT_SECRET || 'gradewise_secret_key_2024',
  JWT_EXPIRES_IN: '24h',
  DB_PATH: './db.json'
};
