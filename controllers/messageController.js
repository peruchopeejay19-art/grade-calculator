const { v4: uuidv4 } = require('uuid');
const MessageModel = require('../models/messageModel');

const getAll = (req, res) => {
  try {
    res.json(MessageModel.getAll());
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const create = (req, res) => {
  try {
    const { name, initials, text, color } = req.body;
    if (!name || !text) return res.status(400).json({ message: 'Name and text are required.' });
    const msg = MessageModel.create({
      id: uuidv4(),
      name,
      initials: initials || name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2),
      text,
      color: color || '#1f7a5a',
      time: new Date().toISOString(),
      unread: true
    });
    res.status(201).json(msg);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

const markRead = (req, res) => {
  try {
    const msg = MessageModel.markRead(req.params.id);
    if (!msg) return res.status(404).json({ message: 'Message not found.' });
    res.json(msg);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

module.exports = { getAll, create, markRead };
