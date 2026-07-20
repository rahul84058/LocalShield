const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const User = require('../models/User');

describe('Auth & Neighborhood Integration Tests', () => {
  beforeAll(async () => {
    // Connect to a test database
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/hyperlocal_test';
    await mongoose.connect(mongoUri);
    await User.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  let token = '';

  it('should register a new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        role: 'Resident',
        location: {
          type: 'Point',
          coordinates: [-122.4194, 37.7749]
        }
      });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('token');
    token = res.body.token;
  });

  it('should not allow duplicate registration', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test2 User2',
        email: 'test@example.com',
        password: 'password123',
        role: 'Resident',
        location: {
          type: 'Point',
          coordinates: [-122.4194, 37.7749]
        }
      });
    expect(res.statusCode).toEqual(400);
  });

  it('should fetch user profile', async () => {
    const res = await request(app)
      .get('/api/auth/profile')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toEqual(200);
    expect(res.body.email).toEqual('test@example.com');
  });
});
