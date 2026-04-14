const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const session = require('express-session');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(session({
  secret: process.env.SESSION_SECRET || 'bootcamp-feedback-secret-key-2024',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 24 }
}));

const DATA_FILE = path.join(__dirname, 'submissions.json');

// Hardcoded admin credentials
const ADMIN_CREDENTIALS = {
  username: 'unorobotics',
  password: 'suraj@unorobotics'
};

// Helper functions
function readSubmissions() {
  try {
    if (!fs.existsSync(DATA_FILE)) return [];
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading file:', err);
    return [];
  }
}

function writeSubmissions(submissions) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(submissions, null, 2));
}

// Authentication middleware
function requireAuth(req, res, next) {
  if (req.session && req.session.isAuthenticated) {
    return next();
  }
  res.redirect('/login.html');
}

// API: submit feedback
app.post('/api/feedback', (req, res) => {
  const submission = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    ...req.body
  };
  const submissions = readSubmissions();
  submissions.push(submission);
  writeSubmissions(submissions);
  res.status(201).json({ success: true, id: submission.id });
});

// API: get all feedback (protected)
app.get('/api/feedback', requireAuth, (req, res) => {
  const submissions = readSubmissions();
  res.json(submissions);
});

// Login page
app.get('/login.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Login POST
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
    req.session.isAuthenticated = true;
    res.json({ success: true, redirect: '/admin' });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

// Logout
app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/login.html');
});

// Admin page (protected)
app.get('/admin', requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});