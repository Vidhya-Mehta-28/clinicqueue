const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 5000;
const JWT_SECRET = 'your-secret-key'; // Change this in production

app.use(cors());
app.use(bodyParser.json());

// In-memory storage (replace with database in production)
let users = [];
let patients = [];
let userIdCounter = 1;
let patientIdCounter = 1;

// Middleware to verify JWT
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({ message: 'Invalid token' });
    }
    req.user = decoded;
    next();
  });
};

// Routes

// Register
app.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    return res.status(400).json({ message: 'User already exists' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = {
    id: userIdCounter++,
    name,
    email,
    password: hashedPassword,
    role: 'admin' // Assuming all registered users are admins
  };

  users.push(newUser);
  res.status(201).json({ message: 'User registered successfully' });
});

// Login
app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  const user = users.find(u => u.email === email);
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const isValidPassword = await bcrypt.compare(password, user.password);
  if (!isValidPassword) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '1h' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

// Verify token
app.get('/verify', verifyToken, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  if (!user) {
    return res.status(401).json({ message: 'User not found' });
  }
  res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

// Patients CRUD
app.get('/patients', verifyToken, (req, res) => {
  res.json(patients);
});

app.post('/patients', verifyToken, (req, res) => {
  const { name, email, phone, dob } = req.body;

  if (!name || !email || !phone || !dob) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  const newPatient = {
    id: patientIdCounter++,
    name,
    email,
    phone,
    dob
  };

  patients.push(newPatient);
  res.status(201).json(newPatient);
});

app.put('/patients/:id', verifyToken, (req, res) => {
  const { id } = req.params;
  const { name, email, phone, dob } = req.body;

  const patientIndex = patients.findIndex(p => p.id == id);
  if (patientIndex === -1) {
    return res.status(404).json({ message: 'Patient not found' });
  }

  patients[patientIndex] = { ...patients[patientIndex], name, email, phone, dob };
  res.json(patients[patientIndex]);
});

app.delete('/patients/:id', verifyToken, (req, res) => {
  const { id } = req.params;
  const patientIndex = patients.findIndex(p => p.id == id);
  if (patientIndex === -1) {
    return res.status(404).json({ message: 'Patient not found' });
  }

  patients.splice(patientIndex, 1);
  res.json({ message: 'Patient deleted successfully' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});