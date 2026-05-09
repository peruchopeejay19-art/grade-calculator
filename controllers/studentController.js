const { v4: uuidv4 } = require('uuid');
const StudentModel = require('../models/studentModel');

const getAll = (req, res) => {
  res.json(StudentModel.getAll());
};

const getOne = (req, res) => {
  const student = StudentModel.findById(req.params.id);
  if (!student) return res.status(404).json({ message: 'Student not found.' });
  res.json(student);
};

const create = (req, res) => {
  const { studentId, name, course, year, email } = req.body;
  if (!studentId || !name || !course || !year) {
    return res.status(400).json({ message: 'studentId, name, course, and year are required.' });
  }
  const student = StudentModel.create({
    id: uuidv4(),
    studentId,
    name,
    course,
    year,
    email: email || '',
    createdAt: new Date().toISOString()
  });
  res.status(201).json(student);
};

const update = (req, res) => {
  const updated = StudentModel.update(req.params.id, req.body);
  if (!updated) return res.status(404).json({ message: 'Student not found.' });
  res.json(updated);
};

const remove = (req, res) => {
  const deleted = StudentModel.remove(req.params.id);
  if (!deleted) return res.status(404).json({ message: 'Student not found.' });
  res.json({ message: 'Student deleted successfully.' });
};

module.exports = { getAll, getOne, create, update, remove };
