import request from 'supertest';
import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';

const BASE_URL = 'http://localhost:3001';

describe('Mood Tracking API', () => {
    let authToken = '';
    let testUser = {
        name: 'Mood Test User',
        email: 'moodtest@example.com',
        password: 'Password123',
        gender: 'female',
        age: 30,
        role: 'Tester',
        interests: ['testing', 'wellness']
    };

    beforeEach(async () => {
        // Create test user and login
        await request(BASE_URL)
            .post('/api/auth/signup')
            .send(testUser);

        const loginResponse = await request(BASE_URL)
            .post('/api/auth/login')
            .send({
                email: testUser.email,
                password: testUser.password
            });

        authToken = loginResponse.body.token;
    });

    afterEach(async () => {
        // Cleanup
        if (authToken) {
            await request(BASE_URL)
                .post('/api/auth/logout')
                .set('Authorization', `Bearer ${authToken}`);
        }
    });

    describe('POST /api/mood/entry', () => {
        it('should add a mood entry successfully', async () => {
            const moodEntry = {
                score: 8,
                notes: 'Feeling great today!',
                date: '2024-01-15'
            };

            const response = await request(BASE_URL)
                .post('/api/mood/entry')
                .set('Authorization', `Bearer ${authToken}`)
                .send(moodEntry)
                .expect(200);

            expect(response.body).toHaveProperty('message', 'Mood entry added successfully');
            expect(response.body).toHaveProperty('averageMood');
            expect(response.body).toHaveProperty('insight');
            expect(typeof response.body.averageMood).toBe('number');
        });

        it('should add mood entry without notes', async () => {
            const moodEntry = {
                score: 5,
                date: '2024-01-15'
            };

            const response = await request(BASE_URL)
                .post('/api/mood/entry')
                .set('Authorization', `Bearer ${authToken}`)
                .send(moodEntry)
                .expect(200);

            expect(response.body).toHaveProperty('message', 'Mood entry added successfully');
        });

        it('should reject mood entry with invalid score', async () => {
            const moodEntry = {
                score: 15, // Invalid: should be 1-10
                notes: 'Test entry'
            };

            const response = await request(BASE_URL)
                .post('/api/mood/entry')
                .set('Authorization', `Bearer ${authToken}`)
                .send(moodEntry)
                .expect(400);

            expect(response.body).toHaveProperty('error', 'Mood score must be between 1 and 10');
        });

        it('should reject mood entry with score below 1', async () => {
            const moodEntry = {
                score: 0,
                notes: 'Test entry'
            };

            const response = await request(BASE_URL)
                .post('/api/mood/entry')
                .set('Authorization', `Bearer ${authToken}`)
                .send(moodEntry)
                .expect(400);

            expect(response.body).toHaveProperty('error', 'Mood score must be between 1 and 10');
        });

        it('should reject mood entry without authentication', async () => {
            const moodEntry = {
                score: 7,
                notes: 'Test entry'
            };

            const response = await request(BASE_URL)
                .post('/api/mood/entry')
                .send(moodEntry)
                .expect(401);

            expect(response.body).toHaveProperty('error', 'Authentication token required');
        });
    });

    describe('GET /api/mood/stats', () => {
        beforeEach(async () => {
            // Add some mood entries first
            const entries = [
                { score: 8, notes: 'Great day', date: '2024-01-15' },
                { score: 7, notes: 'Good day', date: '2024-01-14' },
                { score: 6, notes: 'Okay day', date: '2024-01-13' },
                { score: 9, notes: 'Excellent day', date: '2024-01-12' }
            ];

            for (const entry of entries) {
                await request(BASE_URL)
                    .post('/api/mood/entry')
                    .set('Authorization', `Bearer ${authToken}`)
                    .send(entry);
            }
        });

        it('should get mood statistics', async () => {
            const response = await request(BASE_URL)
                .get('/api/mood/stats')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('averageMood');
            expect(response.body).toHaveProperty('entriesCount');
            expect(response.body).toHaveProperty('streak');
            expect(response.body).toHaveProperty('insight');
            expect(response.body).toHaveProperty('recentMoods');

            expect(typeof response.body.averageMood).toBe('number');
            expect(response.body.averageMood).toBeGreaterThanOrEqual(1);
            expect(response.body.averageMood).toBeLessThanOrEqual(10);
            expect(response.body.entriesCount).toBeGreaterThan(0);
            expect(Array.isArray(response.body.recentMoods)).toBe(true);
        });

        it('should get mood statistics for specific days', async () => {
            const response = await request(BASE_URL)
                .get('/api/mood/stats?days=3')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('averageMood');
            expect(response.body).toHaveProperty('entriesCount');
        });

        it('should handle user with no mood entries', async () => {
            // Create a new user with no mood entries
            const newUser = {
                name: 'New Mood User',
                email: 'newmood@example.com',
                password: 'Password123',
                gender: 'male',
                age: 25,
                role: 'Developer',
                interests: ['coding']
            };

            await request(BASE_URL)
                .post('/api/auth/signup')
                .send(newUser);

            const loginResponse = await request(BASE_URL)
                .post('/api/auth/login')
                .send({
                    email: newUser.email,
                    password: newUser.password
                });

            const newAuthToken = loginResponse.body.token;

            const response = await request(BASE_URL)
                .get('/api/mood/stats')
                .set('Authorization', `Bearer ${newAuthToken}`)
                .expect(200);

            expect(response.body.averageMood).toBe(0);
            expect(response.body.entriesCount).toBe(0);
            expect(response.body.streak).toBe(0);
        });

        it('should reject without authentication', async () => {
            const response = await request(BASE_URL)
                .get('/api/mood/stats')
                .expect(401);

            expect(response.body).toHaveProperty('error', 'Authentication token required');
        });
    });

    describe('GET /api/mood/history', () => {
        beforeEach(async () => {
            // Add multiple mood entries
            for (let i = 0; i < 15; i++) {
                await request(BASE_URL)
                    .post('/api/mood/entry')
                    .set('Authorization', `Bearer ${authToken}`)
                    .send({
                        score: Math.floor(Math.random() * 10) + 1,
                        notes: `Test entry ${i}`,
                        date: `2024-01-${10 + i}`
                    });
            }
        });

        it('should get mood history with default limit', async () => {
            const response = await request(BASE_URL)
                .get('/api/mood/history')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('moods');
            expect(Array.isArray(response.body.moods)).toBe(true);
            expect(response.body.moods.length).toBeLessThanOrEqual(50);
        });

        it('should get mood history with custom limit', async () => {
            const response = await request(BASE_URL)
                .get('/api/mood/history?limit=5')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('moods');
            expect(Array.isArray(response.body.moods)).toBe(true);
            expect(response.body.moods.length).toBeLessThanOrEqual(5);
        });

        it('should return empty array for user with no mood entries', async () => {
            const newUser = {
                name: 'No Mood User',
                email: 'nomood@example.com',
                password: 'Password123',
                gender: 'female',
                age: 28,
                role: 'Designer',
                interests: ['art']
            };

            await request(BASE_URL)
                .post('/api/auth/signup')
                .send(newUser);

            const loginResponse = await request(BASE_URL)
                .post('/api/auth/login')
                .send({
                    email: newUser.email,
                    password: newUser.password
                });

            const newAuthToken = loginResponse.body.token;

            const response = await request(BASE_URL)
                .get('/api/mood/history')
                .set('Authorization', `Bearer ${newAuthToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('moods');
            expect(Array.isArray(response.body.moods)).toBe(true);
            expect(response.body.moods.length).toBe(0);
        });

        it('should reject without authentication', async () => {
            const response = await request(BASE_URL)
                .get('/api/mood/history')
                .expect(401);

            expect(response.body).toHaveProperty('error', 'Authentication token required');
        });
    });

    describe('Mood Entry Validation', () => {
        it('should validate mood score boundaries', async () => {
            const testCases = [
                { score: 1, shouldPass: true },
                { score: 5, shouldPass: true },
                { score: 10, shouldPass: true },
                { score: 0, shouldPass: false },
                { score: 11, shouldPass: false },
                { score: -1, shouldPass: false }
            ];

            for (const testCase of testCases) {
                const moodEntry = {
                    score: testCase.score,
                    notes: 'Test entry'
                };

                if (testCase.shouldPass) {
                    await request(BASE_URL)
                        .post('/api/mood/entry')
                        .set('Authorization', `Bearer ${authToken}`)
                        .send(moodEntry)
                        .expect(200);
                } else {
                    await request(BASE_URL)
                        .post('/api/mood/entry')
                        .set('Authorization', `Bearer ${authToken}`)
                        .send(moodEntry)
                        .expect(400);
                }
            }
        });

        it('should handle long notes appropriately', async () => {
            const longNotes = 'A'.repeat(500); // Max allowed length

            const moodEntry = {
                score: 7,
                notes: longNotes
            };

            const response = await request(BASE_URL)
                .post('/api/mood/entry')
                .set('Authorization', `Bearer ${authToken}`)
                .send(moodEntry)
                .expect(200);

            expect(response.body).toHaveProperty('message', 'Mood entry added successfully');
        });
    });
});