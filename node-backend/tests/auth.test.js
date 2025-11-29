import request from 'supertest';
import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { createSession, destroySession } from '../middleware/auth.js';

// Mock the server
const BASE_URL = 'http://localhost:3001';

describe('Authentication API', () => {
    let testUser = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'Password123',
        gender: 'male',
        age: 25,
        role: 'Software Developer',
        interests: ['programming', 'music']
    };

    let authToken = '';

    beforeEach(async () => {
        // Clean up any existing test data
        // In a real test, you'd reset the test database
    });

    afterEach(async () => {
        // Cleanup after tests
        if (authToken) {
            destroySession(authToken);
        }
    });

    describe('POST /api/auth/signup', () => {
        it('should create a new user successfully', async () => {
            const response = await request(BASE_URL)
                .post('/api/auth/signup')
                .send(testUser)
                .expect(201);

            expect(response.body).toHaveProperty('message', 'User created successfully');
            expect(response.body).toHaveProperty('user');
            expect(response.body).toHaveProperty('token');
            expect(response.body.user).toHaveProperty('id');
            expect(response.body.user).toHaveProperty('name', testUser.name);
            expect(response.body.user).toHaveProperty('email', testUser.email);
            expect(response.body.user).not.toHaveProperty('password');

            authToken = response.body.token;
        });

        it('should reject signup with invalid email', async () => {
            const invalidUser = { ...testUser, email: 'invalid-email' };
            
            const response = await request(BASE_URL)
                .post('/api/auth/signup')
                .send(invalidUser)
                .expect(400);

            expect(response.body).toHaveProperty('error', 'Validation failed');
            expect(response.body.details).toBeInstanceOf(Array);
        });

        it('should reject signup with short password', async () => {
            const invalidUser = { ...testUser, password: '123' };
            
            const response = await request(BASE_URL)
                .post('/api/auth/signup')
                .send(invalidUser)
                .expect(400);

            expect(response.body).toHaveProperty('error', 'Validation failed');
        });

        it('should reject signup with duplicate email', async () => {
            // First signup
            await request(BASE_URL)
                .post('/api/auth/signup')
                .send(testUser);

            // Second signup with same email
            const response = await request(BASE_URL)
                .post('/api/auth/signup')
                .send(testUser)
                .expect(409);

            expect(response.body).toHaveProperty('error', 'User already exists with this email');
        });

        it('should reject signup with invalid age', async () => {
            const invalidUser = { ...testUser, age: 12 }; // Below minimum age
            
            const response = await request(BASE_URL)
                .post('/api/auth/signup')
                .send(invalidUser)
                .expect(400);

            expect(response.body).toHaveProperty('error', 'Validation failed');
        });
    });

    describe('POST /api/auth/login', () => {
        beforeEach(async () => {
            // Create a user first
            await request(BASE_URL)
                .post('/api/auth/signup')
                .send(testUser);
        });

        it('should login successfully with valid credentials', async () => {
            const response = await request(BASE_URL)
                .post('/api/auth/login')
                .send({
                    email: testUser.email,
                    password: testUser.password
                })
                .expect(200);

            expect(response.body).toHaveProperty('message', 'Login successful');
            expect(response.body).toHaveProperty('user');
            expect(response.body).toHaveProperty('token');
            expect(response.body.user.email).toBe(testUser.email);

            authToken = response.body.token;
        });

        it('should reject login with invalid email', async () => {
            const response = await request(BASE_URL)
                .post('/api/auth/login')
                .send({
                    email: 'nonexistent@example.com',
                    password: testUser.password
                })
                .expect(401);

            expect(response.body).toHaveProperty('error', 'Invalid credentials');
        });

        it('should reject login with wrong password', async () => {
            const response = await request(BASE_URL)
                .post('/api/auth/login')
                .send({
                    email: testUser.email,
                    password: 'WrongPassword123'
                })
                .expect(401);

            expect(response.body).toHaveProperty('error', 'Invalid credentials');
        });

        it('should reject login with missing credentials', async () => {
            const response = await request(BASE_URL)
                .post('/api/auth/login')
                .send({})
                .expect(400);

            expect(response.body).toHaveProperty('error', 'Validation failed');
        });
    });

    describe('POST /api/auth/logout', () => {
        beforeEach(async () => {
            // Create user and login
            const signupResponse = await request(BASE_URL)
                .post('/api/auth/signup')
                .send(testUser);
            authToken = signupResponse.body.token;
        });

        it('should logout successfully', async () => {
            const response = await request(BASE_URL)
                .post('/api/auth/logout')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('message', 'Logout successful');

            // Verify token is invalidated by trying to use it
            const protectedResponse = await request(BASE_URL)
                .get('/api/users/profile')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(401);
        });

        it('should handle logout without token gracefully', async () => {
            const response = await request(BASE_URL)
                .post('/api/auth/logout')
                .expect(200);

            expect(response.body).toHaveProperty('message', 'Logout successful');
        });
    });

    describe('POST /api/auth/forgot-password', () => {
        beforeEach(async () => {
            await request(BASE_URL)
                .post('/api/auth/signup')
                .send(testUser);
        });

        it('should process forgot password with valid security answer', async () => {
            const response = await request(BASE_URL)
                .post('/api/auth/forgot-password')
                .send({
                    email: testUser.email,
                    securityAnswer: 'pet' // Simple verification from our implementation
                })
                .expect(200);

            expect(response.body).toHaveProperty('message');
            expect(response.body.message).toContain('Password reset instructions');
        });

        it('should reject forgot password with invalid security answer', async () => {
            const response = await request(BASE_URL)
                .post('/api/auth/forgot-password')
                .send({
                    email: testUser.email,
                    securityAnswer: 'wrong answer'
                })
                .expect(400);

            expect(response.body).toHaveProperty('error', 'Security answer incorrect');
        });

        it('should handle non-existent email gracefully', async () => {
            const response = await request(BASE_URL)
                .post('/api/auth/forgot-password')
                .send({
                    email: 'nonexistent@example.com',
                    securityAnswer: 'pet'
                })
                .expect(400);

            expect(response.body).toHaveProperty('error', 'Security answer incorrect');
        });
    });

    describe('Session Management', () => {
        it('should create and validate sessions', () => {
            const userId = 'test-user-123';
            const token = createSession(userId, { name: 'Test User' });

            expect(token).toBeDefined();
            expect(typeof token).toBe('string');
            expect(token.length).toBeGreaterThan(0);
        });

        it('should destroy sessions', () => {
            const userId = 'test-user-123';
            const token = createSession(userId);

            // Verify session exists
            const session = require('../middleware/auth.js').getSession(token);
            expect(session).toBeDefined();

            // Destroy session
            destroySession(token);

            // Verify session is destroyed
            const destroyedSession = require('../middleware/auth.js').getSession(token);
            expect(destroyedSession).toBeUndefined();
        });
    });
});