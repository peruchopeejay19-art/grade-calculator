const { readDB, writeDB } = require('./db');

const getAll = () => readDB().grades;

const findById = (id) => readDB().grades.find(g => g.id === id) || null;

const create = (grade) => {
  const db = readDB();
  db.grades.push(grade);
  writeDB(db);
  return grade;
};

const update = (id, data) => {
  const db = readDB();
  const idx = db.grades.findIndex(g => g.id === id);
  if (idx === -1) return null;
  db.grades[idx] = { ...db.grades[idx], ...data };
  writeDB(db);
  return db.grades[idx];
};

const remove = (id) => {
  const db = readDB();
  const idx = db.grades.findIndex(g => g.id === id);
  if (idx === -1) return false;
  db.grades.splice(idx, 1);
  writeDB(db);
  return true;
};

module.exports = { getAll, findById, create, update, remove };
