const AdminCreateUserRequest = {
  name: { type: 'string', required: true },
  email: { type: 'string', required: true },
  password: { type: 'string', required: true },
  role: { type: 'string', required: true, enum: ['receptionist', 'doctor','patient'] },
  phone: { type: 'string', required: false }
};

module.exports = AdminCreateUserRequest;