const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Routes
app.use('/auth', require('./routes/authRoutes'));
app.use('/students', require('./routes/studentRoutes'));
app.use('/subjects', require('./routes/subjectRoutes'));
app.use('/grades', require('./routes/gradeRoutes'));
app.use('/messages', require('./routes/messageRoutes'));

// Serve frontend pages
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/dashboard', (req, res) => res.sendFile(path.join(__dirname, 'public', 'dashboard.html')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`GradeWise server running on http://localhost:${PORT}`));
