const { readDB, writeDB } = require('./db');

const getAll = () => readDB().students;

const findById = (id) => readDB().students.find(s => s.id === id) || null;

const create = (student) => {
  const db = readDB();
  db.students.push(student);
  writeDB(db);
  return student;
};

const update = (id, data) => {
  const db = readDB();
  const idx = db.students.findIndex(s => s.id === id);
  if (idx === -1) return null;
  db.students[idx] = { ...db.students[idx], ...data };
  writeDB(db);
  return db.students[idx];
};

const remove = (id) => {
  const db = readDB();
  const idx = db.students.findIndex(s => s.id === id);
  if (idx === -1) return false;
  db.students.splice(idx, 1);
  // cascade delete grades
  db.grades = db.grades.filter(g => g.studentId !== id);
  writeDB(db);
  return true;
};

module.exports = { getAll, findById, create, update, remove };
