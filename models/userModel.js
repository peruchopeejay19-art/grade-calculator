const { readDB, writeDB } = require('./db');

const findByUsername = (username) => {
  const db = readDB();
  return db.users.find(u => u.username === username) || null;
};

const findById = (id) => {
  const db = readDB();
  return db.users.find(u => u.id === id) || null;
};

const create = (user) => {
  const db = readDB();
  db.users.push(user);
  writeDB(db);
  return user;
};

module.exports = { findByUsername, findById, create };
