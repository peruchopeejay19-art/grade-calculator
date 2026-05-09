const { readDB, writeDB } = require('./db');

const getAll = () => readDB().subjects;

const findById = (id) => readDB().subjects.find(s => s.id === id) || null;

const create = (subject) => {
  const db = readDB();
  db.subjects.push(subject);
  writeDB(db);
  return subject;
};

const update = (id, data) => {
  const db = readDB();
  const idx = db.subjects.findIndex(s => s.id === id);
  if (idx === -1) return null;
  db.subjects[idx] = { ...db.subjects[idx], ...data };
  writeDB(db);
  return db.subjects[idx];
};

const remove = (id) => {
  const db = readDB();
  const idx = db.subjects.findIndex(s => s.id === id);
  if (idx === -1) return false;
  db.subjects.splice(idx, 1);
  db.grades = db.grades.filter(g => g.subjectId !== id);
  writeDB(db);
  return true;
};

module.exports = { getAll, findById, create, update, remove };
