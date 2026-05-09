const fs = require('fs');
const path = require('path');
const { DB_PATH } = require('../config/config');

const dbFile = path.resolve(DB_PATH);

const readDB = () => {
  const data = fs.readFileSync(dbFile, 'utf-8');
  return JSON.parse(data);
};

const writeDB = (data) => {
  fs.writeFileSync(dbFile, JSON.stringify(data, null, 2));
};

module.exports = { readDB, writeDB };
