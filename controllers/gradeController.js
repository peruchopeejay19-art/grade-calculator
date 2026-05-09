const { v4: uuidv4 } = require('uuid');
const GradeModel = require('../models/gradeModel');
const StudentModel = require('../models/studentModel');
const SubjectModel = require('../models/subjectModel');

function computeGrade(components) {
  const totalWeight = components.reduce((sum, c) => sum + Number(c.weight), 0);
  if (Math.abs(totalWeight - 100) > 0.01)
    throw new Error('Component weights must total exactly 100%.');

  const finalGrade = components.reduce((sum, c) => {
    const pct = (Number(c.score) / Number(c.maxScore)) * 100;
    return sum + (pct * Number(c.weight) / 100);
  }, 0);

  let gpa, status;
  if (finalGrade >= 97)      { gpa = 1.0;  status = 'Passed'; }
  else if (finalGrade >= 94) { gpa = 1.25; status = 'Passed'; }
  else if (finalGrade >= 91) { gpa = 1.5;  status = 'Passed'; }
  else if (finalGrade >= 88) { gpa = 1.75; status = 'Passed'; }
  else if (finalGrade >= 85) { gpa = 2.0;  status = 'Passed'; }
  else if (finalGrade >= 82) { gpa = 2.25; status = 'Passed'; }
  else if (finalGrade >= 79) { gpa = 2.5;  status = 'Passed'; }
  else if (finalGrade >= 76) { gpa = 2.75; status = 'Passed'; }
  else if (finalGrade >= 75) { gpa = 3.0;  status = 'Passed'; }
  else                       { gpa = 5.0;  status = 'Failed'; }

  return { finalGrade: Math.round(finalGrade * 100) / 100, gpa, status };
}

const getAll = (req, res) => {
  const grades   = GradeModel.getAll();
  const students = StudentModel.getAll();
  const subjects = SubjectModel.getAll();
  const enriched = grades.map(g => ({
    ...g,
    studentName: students.find(s => s.id === g.studentId)?.name || 'Unknown',
    studentNo:   students.find(s => s.id === g.studentId)?.studentId || '',
    subjectName: subjects.find(s => s.id === g.subjectId)?.name || 'Unknown',
    subjectCode: subjects.find(s => s.id === g.subjectId)?.code || ''
  }));
  res.json(enriched);
};

const getOne = (req, res) => {
  const grade = GradeModel.findById(req.params.id);
  if (!grade) return res.status(404).json({ message: 'Grade not found.' });
  res.json(grade);
};

const create = (req, res) => {
  const { studentId, subjectId, components } = req.body;
  if (!studentId || !subjectId || !Array.isArray(components) || !components.length)
    return res.status(400).json({ message: 'studentId, subjectId, and components are required.' });

  for (const c of components) {
    if (!c.name || c.score === undefined || !c.maxScore || !c.weight)
      return res.status(400).json({ message: `Component "${c.name || '?'}" is missing fields.` });
    if (Number(c.score) < 0 || Number(c.score) > Number(c.maxScore))
      return res.status(400).json({ message: `Score for "${c.name}" is out of range.` });
  }

  if (!StudentModel.findById(studentId)) return res.status(404).json({ message: 'Student not found.' });
  if (!SubjectModel.findById(subjectId)) return res.status(404).json({ message: 'Subject not found.' });

  try {
    const { finalGrade, gpa, status } = computeGrade(components);
    const grade = GradeModel.create({
      id: uuidv4(), studentId, subjectId, components,
      finalGrade, gpa, status,
      createdAt: new Date().toISOString()
    });
    res.status(201).json(grade);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const update = (req, res) => {
  const existing = GradeModel.findById(req.params.id);
  if (!existing) return res.status(404).json({ message: 'Grade not found.' });

  const { studentId, subjectId, components } = req.body;
  if (!Array.isArray(components) || !components.length)
    return res.status(400).json({ message: 'Components are required.' });

  try {
    const { finalGrade, gpa, status } = computeGrade(components);
    const updated = GradeModel.update(req.params.id, {
      studentId: studentId || existing.studentId,
      subjectId: subjectId || existing.subjectId,
      components, finalGrade, gpa, status
    });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const remove = (req, res) => {
  const deleted = GradeModel.remove(req.params.id);
  if (!deleted) return res.status(404).json({ message: 'Grade not found.' });
  res.json({ message: 'Grade deleted successfully.' });
};

module.exports = { getAll, getOne, create, update, remove };
