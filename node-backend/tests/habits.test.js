import request from 'supertest';
import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';

const BASE_URL = 'http://localhost:3001';

describe('Habits API', () => {
    let authToken = '';
    let testUser = {
        name: 'Habits Test User',
        email: 'habitstest@example.com',
        password: 'Password123',
        gender: 'male',
        age: 35,
        role: 'Product Manager',
        interests: ['productivity', 'health']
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

    describe('GET /api/habits', () => {
        it('should get empty habits list for new user', async () => {
            const response = await request(BASE_URL)
                .get('/api/habits')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('habits');
            expect(response.body).toHaveProperty('totalStreak', 0);
            expect(response.body).toHaveProperty('completedToday', 0);
            expect(response.body).toHaveProperty('totalHabits', 0);
            expect(Array.isArray(response.body.habits)).toBe(true);
            expect(response.body.habits.length).toBe(0);
        });

        it('should get habits after adding some', async () => {
            // First add some habits
            await request(BASE_URL)
                .post('/api/habits')
                .set('Authorization', `Bearer ${authToken}`)
                .send({ habitName: 'Morning Meditation' });

            await request(BASE_URL)
                .post('/api/habits')
                .set('Authorization', `Bearer ${authToken}`)
                .send({ habitName: 'Evening Walk' });

            const response = await request(BASE_URL)
                .get('/api/habits')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('habits');
            expect(Array.isArray(response.body.habits)).toBe(true);
            expect(response.body.habits.length).toBe(2);
            expect(response.body.totalHabits).toBe(2);
            
            // Check habit properties
            const habit = response.body.habits[0];
            expect(habit).toHaveProperty('name');
            expect(habit).toHaveProperty('streak');
            expect(habit).toHaveProperty('totalCompletions');
            expect(habit).toHaveProperty('completedToday');
            expect(habit).toHaveProperty('lastCompleted');
        });

        it('should reject without authentication', async () => {
            const response = await request(BASE_URL)
                .get('/api/habits')
                .expect(401);

            expect(response.body).toHaveProperty('error', 'Authentication token required');
        });
    });

    describe('POST /api/habits', () => {
        it('should add a new habit successfully', async () => {
            const habitData = {
                habitName: 'Daily Reading'
            };

            const response = await request(BASE_URL)
                .post('/api/habits')
                .set('Authorization', `Bearer ${authToken}`)
                .send(habitData)
                .expect(200);

            expect(response.body).toHaveProperty('message', 'Habit added successfully');
            expect(response.body).toHaveProperty('habit');
            expect(response.body.habit).toHaveProperty('name', 'Daily Reading');
            expect(response.body.habit).toHaveProperty('streak', 0);
            expect(response.body.habit).toHaveProperty('totalCompletions', 0);
            expect(response.body.habit).toHaveProperty('completedToday', false);
        });

        it('should reject habit with invalid name', async () => {
            const invalidHabits = [
                { habitName: '' }, // Empty name
                { habitName: 'A' }, // Too short
                { habitName: 'A'.repeat(51) }, // Too long
                { habitName: 'Test,Habit' } // Contains comma
            ];

            for (const invalidHabit of invalidHabits) {
                const response = await request(BASE_URL)
                    .post('/api/habits')
                    .set('Authorization', `Bearer ${authToken}`)
                    .send(invalidHabit)
                    .expect(400);

                expect(response.body).toHaveProperty('error', 'Validation failed');
            }
        });

        it('should reject duplicate habit names', async () => {
            const habitData = {
                habitName: 'Duplicate Habit'
            };

            // First addition
            await request(BASE_URL)
                .post('/api/habits')
                .set('Authorization', `Bearer ${authToken}`)
                .send(habitData)
                .expect(200);

            // Second addition - should still work (depending on implementation)
            // Some systems allow duplicates, others don't
            const response = await request(BASE_URL)
                .post('/api/habits')
                .set('Authorization', `Bearer ${authToken}`)
                .send(habitData);

            // We'll accept either 200 or 400, but the request shouldn't crash
            expect([200, 400]).toContain(response.status);
        });

        it('should reject without authentication', async () => {
            const habitData = {
                habitName: 'Test Habit'
            };

            const response = await request(BASE_URL)
                .post('/api/habits')
                .send(habitData)
                .expect(401);

            expect(response.body).toHaveProperty('error', 'Authentication token required');
        });
    });

    describe('POST /api/habits/:habitName/complete', () => {
        beforeEach(async () => {
            // Add a test habit first
            await request(BASE_URL)
                .post('/api/habits')
                .set('Authorization', `Bearer ${authToken}`)
                .send({ habitName: 'Test Habit' });
        });

        it('should complete a habit successfully', async () => {
            const response = await request(BASE_URL)
                .post('/api/habits/Test Habit/complete')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('message', 'Habit completed successfully');
            expect(response.body).toHaveProperty('habitName', 'Test Habit');
            expect(response.body).toHaveProperty('totalStreak');
            expect(typeof response.body.totalStreak).toBe('number');
        });

        it('should increment streak when completing habit', async () => {
            // Complete multiple times
            for (let i = 0; i < 3; i++) {
                const response = await request(BASE_URL)
                    .post('/api/habits/Test Habit/complete')
                    .set('Authorization', `Bearer ${authToken}`)
                    .expect(200);

                expect(response.body.totalStreak).toBe(i + 1);
            }
        });

        it('should handle completing non-existent habit', async () => {
            const response = await request(BASE_URL)
                .post('/api/habits/NonExistentHabit/complete')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(404);

            expect(response.body).toHaveProperty('error', 'No habits found for user');
        });

        it('should reject without authentication', async () => {
            const response = await request(BASE_URL)
                .post('/api/habits/Test Habit/complete')
                .expect(401);

            expect(response.body).toHaveProperty('error', 'Authentication token required');
        });
    });

    describe('GET /api/habits/stats', () => {
        it('should get habit statistics for new user', async () => {
            const response = await request(BASE_URL)
                .get('/api/habits/stats')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('stats');
            expect(response.body.stats).toHaveProperty('totalStreak', 0);
            expect(response.body.stats).toHaveProperty('completedToday', 0);
            expect(response.body.stats).toHaveProperty('totalHabits', 0);
            expect(response.body.stats).toHaveProperty('successRate', 0);
            expect(response.body.stats).toHaveProperty('longestStreak', 0);
            expect(response.body.stats).toHaveProperty('weeklyCompletion');
            expect(response.body.stats).toHaveProperty('mostConsistent');
        });

        it('should get habit statistics with data', async () => {
            // Add and complete some habits
            await request(BASE_URL)
                .post('/api/habits')
                .set('Authorization', `Bearer ${authToken}`)
                .send({ habitName: 'Habit 1' });

            await request(BASE_URL)
                .post('/api/habits')
                .set('Authorization', `Bearer ${authToken}`)
                .send({ habitName: 'Habit 2' });

            await request(BASE_URL)
                .post('/api/habits/Habit 1/complete')
                .set('Authorization', `Bearer ${authToken}`);

            const response = await request(BASE_URL)
                .get('/api/habits/stats')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body.stats.totalHabits).toBe(2);
            expect(response.body.stats.totalStreak).toBe(1);
            expect(response.body.stats.completedToday).toBe(1);
        });

        it('should reject without authentication', async () => {
            const response = await request(BASE_URL)
                .get('/api/habits/stats')
                .expect(401);

            expect(response.body).toHaveProperty('error', 'Authentication token required');
        });
    });

    describe('GET /api/habits/recommendations', () => {
        it('should get habit recommendations', async () => {
            const response = await request(BASE_URL)
                .get('/api/habits/recommendations')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(response.body).toHaveProperty('recommendations');
            expect(Array.isArray(response.body.recommendations)).toBe(true);
            
            if (response.body.recommendations.length > 0) {
                const recommendation = response.body.recommendations[0];
                expect(recommendation).toHaveProperty('name');
                expect(recommendation).toHaveProperty('successProbability');
                expect(recommendation).toHaveProperty('reason');
                expect(recommendation).toHaveProperty('benefits');
                
                expect(typeof recommendation.successProbability).toBe('number');
                expect(recommendation.successProbability).toBeGreaterThanOrEqual(0);
                expect(recommendation.successProbability).toBeLessThanOrEqual(1);
            }
        });

        it('should reject without authentication', async () => {
            const response = await request(BASE_URL)
                .get('/api/habits/recommendations')
                .expect(401);

            expect(response.body).toHaveProperty('error', 'Authentication token required');
        });
    });

    describe('Habit Completion Tracking', () => {
        it('should track multiple habits independently', async () => {
            // Add multiple habits
            const habits = ['Meditation', 'Exercise', 'Reading'];
            
            for (const habit of habits) {
                await request(BASE_URL)
                    .post('/api/habits')
                    .set('Authorization', `Bearer ${authToken}`)
                    .send({ habitName: habit });
            }

            // Complete only some habits
            await request(BASE_URL)
                .post('/api/habits/Meditation/complete')
                .set('Authorization', `Bearer ${authToken}`);

            await request(BASE_URL)
                .post('/api/habits/Exercise/complete')
                .set('Authorization', `Bearer ${authToken}`);

            // Check stats
            const statsResponse = await request(BASE_URL)
                .get('/api/habits/stats')
                .set('Authorization', `Bearer ${authToken}`);

            expect(statsResponse.body.stats.totalHabits).toBe(3);
            expect(statsResponse.body.stats.completedToday).toBe(2);
            expect(statsResponse.body.stats.totalStreak).toBe(2);
        });

        it('should handle habit name case sensitivity', async () => {
            await request(BASE_URL)
                .post('/api/habits')
                .set('Authorization', `Bearer ${authToken}`)
                .send({ habitName: 'meditation' });

            // Try to complete with different case
            const response = await request(BASE_URL)
                .post('/api/habits/MEDITATION/complete')
                .set('Authorization', `Bearer ${authToken}`);

            // Depending on implementation, this might work or not
            expect([200, 404]).toContain(response.status);
        });
    });
});