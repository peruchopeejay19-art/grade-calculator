const { readDB, writeDB } = require('./db');

const getAll = () => readDB().messages;

const create = (msg) => {
  const db = readDB();
  db.messages.push(msg);
  writeDB(db);
  return msg;
};

const markRead = (id) => {
  const db = readDB();
  const idx = db.messages.findIndex(m => m.id === id);
  if (idx === -1) return null;
  db.messages[idx].unread = false;
  writeDB(db);
  return db.messages[idx];
};

module.exports = { getAll, create, markRead };
