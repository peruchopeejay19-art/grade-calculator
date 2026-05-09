const { v4: uuidv4 } = require('uuid');
const SubjectModel = require('../models/subjectModel');

const getAll = (req, res) => res.json(SubjectModel.getAll());

const getOne = (req, res) => {
  const subject = SubjectModel.findById(req.params.id);
  if (!subject) return res.status(404).json({ message: 'Subject not found.' });
  res.json(subject);
};

const create = (req, res) => {
  const { code, name, units, description } = req.body;
  if (!code || !name || !units) {
    return res.status(400).json({ message: 'code, name, and units are required.' });
  }
  const subject = SubjectModel.create({
    id: uuidv4(),
    code,
    name,
    units: parseInt(units),
    description: description || '',
    createdAt: new Date().toISOString()
  });
  res.status(201).json(subject);
};

const update = (req, res) => {
  const updated = SubjectModel.update(req.params.id, req.body);
  if (!updated) return res.status(404).json({ message: 'Subject not found.' });
  res.json(updated);
};

const remove = (req, res) => {
  const deleted = SubjectModel.remove(req.params.id);
  if (!deleted) return res.status(404).json({ message: 'Subject not found.' });
  res.json({ message: 'Subject deleted successfully.' });
};

module.exports = { getAll, getOne, create, update, remove };
