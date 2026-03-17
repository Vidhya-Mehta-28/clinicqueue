const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 5000;
const JWT_SECRET = 'your-secret-key'; // In production, use environment variable

// Middleware
app.use(cors());
app.use(express.json());

// In-memory storage (in production, use a database)
let users = [
  {
    id: uuidv4(),
    email: 'admin@clinic.com',
    password: bcrypt.hashSync('password', 10),
    role: 'admin',
    name: 'Admin User'
  }
];

let patients = [];

// Middleware to verify JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Routes

// Login
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Verify token
app.get('/verify', authenticateToken, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  if (!user) {
    return res.status(401).json({ message: 'User not found' });
  }

  res.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    }
  });
});

// User CRUD
app.get('/users', authenticateToken, (req, res) => {
  // Only admins can view all users
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied' });
  }

  const usersList = users.map(u => ({
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role
  }));
  res.json(usersList);
});

app.post('/users', authenticateToken, async (req, res) => {
  try {
    // Only admins can create users
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { email, password, name, role } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ message: 'Email, password, and name are required' });
    }

    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      id: uuidv4(),
      email,
      password: hashedPassword,
      name,
      role: role || 'user'
    };

    users.push(newUser);

    res.status(201).json({
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

app.put('/users/:id', authenticateToken, async (req, res) => {
  try {
    // Only admins can update users
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { id } = req.params;
    const { email, name, role } = req.body;

    const userIndex = users.findIndex(u => u.id === id);
    if (userIndex === -1) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update user
    if (email) users[userIndex].email = email;
    if (name) users[userIndex].name = name;
    if (role) users[userIndex].role = role;

    res.json({
      id: users[userIndex].id,
      email: users[userIndex].email,
      name: users[userIndex].name,
      role: users[userIndex].role
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

app.delete('/users/:id', authenticateToken, (req, res) => {
  // Only admins can delete users
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied' });
  }

  const { id } = req.params;
  const userIndex = users.findIndex(u => u.id === id);

  if (userIndex === -1) {
    return res.status(404).json({ message: 'User not found' });
  }

  users.splice(userIndex, 1);
  res.status(204).send();
});

// Patient CRUD
app.get('/patients', authenticateToken, (req, res) => {
  res.json(patients);
});

app.get('/patients/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const patient = patients.find(p => p.id === id);

  if (!patient) {
    return res.status(404).json({ message: 'Patient not found' });
  }

  res.json(patient);
});

app.post('/patients', authenticateToken, (req, res) => {
  try {
    const { name, email, phone, dob } = req.body;

    if (!name || !email || !phone || !dob) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const newPatient = {
      id: uuidv4(),
      name,
      email,
      phone,
      dob,
      createdAt: new Date().toISOString(),
      createdBy: req.user.id
    };

    patients.push(newPatient);
    res.status(201).json(newPatient);
  } catch (error) {
    console.error('Create patient error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

app.put('/patients/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, dob } = req.body;

    const patientIndex = patients.findIndex(p => p.id === id);
    if (patientIndex === -1) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Update patient
    if (name) patients[patientIndex].name = name;
    if (email) patients[patientIndex].email = email;
    if (phone) patients[patientIndex].phone = phone;
    if (dob) patients[patientIndex].dob = dob;

    res.json(patients[patientIndex]);
  } catch (error) {
    console.error('Update patient error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

app.delete('/patients/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const patientIndex = patients.findIndex(p => p.id === id);

  if (patientIndex === -1) {
    return res.status(404).json({ message: 'Patient not found' });
  }

  patients.splice(patientIndex, 1);
  res.status(204).send();
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log('Default admin credentials:');
  console.log('Email: admin@clinic.com');
  console.log('Password: password');
});