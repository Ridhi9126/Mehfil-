import request from 'supertest';
import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';

const BASE_URL = 'http://localhost:3001';

describe('Integration Tests - Complete User Journey', () => {
    let authToken = '';
    let testUser = {
        name: 'Integration Test User',
        email: 'integration@example.com',
        password: 'Password123',
        gender: 'other',
        age: 28,
        role: 'Quality Assurance',
        interests: ['testing', 'quality', 'automation']
    };

    beforeEach(async () => {
        // Clean slate - start fresh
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
        if (authToken) {
            await request(BASE_URL)
                .post('/api/auth/logout')
                .set('Authorization', `Bearer ${authToken}`);
        }
    });

    describe('Complete User Workflow', () => {
        it('should complete full user journey: signup → mood → habits → achievements → profile', async () => {
            // 1. Verify user can access profile
            const profileResponse = await request(BASE_URL)
                .get('/api/users/profile')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(profileResponse.body.user.email).toBe(testUser.email);
            expect(profileResponse.body.user.interests).toEqual(testUser.interests);

            // 2. Add mood entries
            const moodEntries = [
                { score: 8, notes: 'Great first day!' },
                { score: 7, notes: 'Feeling productive' },
                { score: 9, notes: 'Excellent mood today' }
            ];

            for (const entry of moodEntries) {
                await request(BASE_URL)
                    .post('/api/mood/entry')
                    .set('Authorization', `Bearer ${authToken}`)
                    .send(entry)
                    .expect(200);
            }

            // 3. Check mood statistics
            const moodStatsResponse = await request(BASE_URL)
                .get('/api/mood/stats')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(moodStatsResponse.body.averageMood).toBeGreaterThan(0);
            expect(moodStatsResponse.body.entriesCount).toBe(3);

            // 4. Add habits
            const habits = [
                'Morning Meditation',
                'Evening Walk',
                'Daily Reading'
            ];

            for (const habit of habits) {
                await request(BASE_URL)
                    .post('/api/habits')
                    .set('Authorization', `Bearer ${authToken}`)
                    .send({ habitName: habit })
                    .expect(200);
            }

            // 5. Complete some habits
            await request(BASE_URL)
                .post('/api/habits/Morning Meditation/complete')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            await request(BASE_URL)
                .post('/api/habits/Daily Reading/complete')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            // 6. Check habit statistics
            const habitStatsResponse = await request(BASE_URL)
                .get('/api/habits/stats')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(habitStatsResponse.body.stats.totalHabits).toBe(3);
            expect(habitStatsResponse.body.stats.completedToday).toBe(2);
            expect(habitStatsResponse.body.stats.totalStreak).toBe(2);

            // 7. Get achievement progress
            const achievementsResponse = await request(BASE_URL)
                .get('/api/achievements')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(achievementsResponse.body).toHaveProperty('achievements');
            expect(achievementsResponse.body).toHaveProperty('summary');

            // 8. Update user profile
            const updatedProfile = {
                bio: 'QA engineer passionate about testing and quality',
                location: 'Test City',
                theme: 'dark'
            };

            await request(BASE_URL)
                .put('/api/users/profile')
                .set('Authorization', `Bearer ${authToken}`)
                .send(updatedProfile)
                .expect(200);

            // 9. Verify profile update
            const updatedProfileResponse = await request(BASE_URL)
                .get('/api/users/profile')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(updatedProfileResponse.body.profile.bio).toBe(updatedProfile.bio);
            expect(updatedProfileResponse.body.profile.location).toBe(updatedProfile.location);

            // 10. Get user statistics
            const userStatsResponse = await request(BASE_URL)
                .get('/api/users/stats')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200);

            expect(userStatsResponse.body.stats.mood.entriesCount).toBe(3);
            expect(userStatsResponse.body.stats.habits.totalHabits).toBe(3);
        });

        it('should handle concurrent requests correctly', async () => {
            // Test parallel mood entries
            const moodPromises = [];
            for (let i = 0; i < 5; i++) {
                moodPromises.push(
                    request(BASE_URL)
                        .post('/api/mood/entry')
                        .set('Authorization', `Bearer ${authToken}`)
                        .send({ score: 6 + i, notes: `Concurrent test ${i}` })
                );
            }

            const moodResults = await Promise.all(moodPromises);
            moodResults.forEach(result => {
                expect(result.status).toBe(200);
            });

            // Test parallel habit operations
            const habitPromises = [];
            for (let i = 0; i < 3; i++) {
                habitPromises.push(
                    request(BASE_URL)
                        .post('/api/habits')
                        .set('Authorization', `Bearer ${authToken}`)
                        .send({ habitName: `Habit ${i}` })
                );
            }

            const habitResults = await Promise.all(habitPromises);
            habitResults.forEach(result => {
                expect(result.status).toBe(200);
            });
        });

        it('should maintain data consistency across different endpoints', async () => {
            // Add data through different endpoints
            await request(BASE_URL)
                .post('/api/mood/entry')
                .set('Authorization', `Bearer ${authToken}`)
                .send({ score: 8, notes: 'Consistency test' });

            await request(BASE_URL)
                .post('/api/habits')
                .set('Authorization', `Bearer ${authToken}`)
                .send({ habitName: 'Consistency Habit' });

            // Verify data appears correctly in different endpoints
            const [moodStats, habitStats, userStats] = await Promise.all([
                request(BASE_URL)
                    .get('/api/mood/stats')
                    .set('Authorization', `Bearer ${authToken}`),
                request(BASE_URL)
                    .get('/api/habits/stats')
                    .set('Authorization', `Bearer ${authToken}`),
                request(BASE_URL)
                    .get('/api/users/stats')
                    .set('Authorization', `Bearer ${authToken}`)
            ]);

            expect(moodStats.body.entriesCount).toBe(1);
            expect(habitStats.body.stats.totalHabits).toBe(1);
            expect(userStats.body.stats.mood.entriesCount).toBe(1);
            expect(userStats.body.stats.habits.totalHabits).toBe(1);
        });
    });

    describe('Error Handling and Edge Cases', () => {
        it('should handle malformed requests gracefully', async () => {
            const malformedRequests = [
                { method: 'POST', url: '/api/mood/entry', data: { invalid: 'data' } },
                { method: 'POST', url: '/api/habits', data: {} },
                { method: 'PUT', url: '/api/users/profile', data: { invalidField: 'value' } }
            ];

            for (const requestConfig of malformedRequests) {
                const response = await request(BASE_URL)
                    [requestConfig.method.toLowerCase()](requestConfig.url)
                    .set('Authorization', `Bearer ${authToken}`)
                    .send(requestConfig.data);

                // Should return 4xx status, not 5xx
                expect(response.status).toBeGreaterThanOrEqual(400);
                expect(response.status).toBeLessThan(500);
            }
        });

        it('should handle rate limiting if implemented', async () => {
            // Make multiple rapid requests
            const rapidRequests = [];
            for (let i = 0; i < 10; i++) {
                rapidRequests.push(
                    request(BASE_URL)
                        .get('/api/users/profile')
                        .set('Authorization', `Bearer ${authToken}`)
                );
            }

            const results = await Promise.all(rapidRequests);
            
            // All should succeed or some might be rate limited (429)
            const statusCodes = results.map(r => r.status);
            const allSuccessful = statusCodes.every(code => code === 200);
            const someRateLimited = statusCodes.some(code => code === 429);

            // Either all succeed or some are rate limited
            expect(allSuccessful || someRateLimited).toBe(true);
        });

        it('should handle large data payloads appropriately', async () => {
            const longBio = 'A'.repeat(1000); // Long bio
            const manyInterests = Array.from({ length: 10 }, (_, i) => `Interest ${i}`);

            const response = await request(BASE_URL)
                .put('/api/users/profile')
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    bio: longBio,
                    interests: manyInterests
                });

            // Should either accept or reject with proper error, not crash
            expect([200, 400]).toContain(response.status);
        });
    });

    describe('Data Persistence', () => {
        it('should persist data across sessions', async () => {
            // Create data in first session
            await request(BASE_URL)
                .post('/api/mood/entry')
                .set('Authorization', `Bearer ${authToken}`)
                .send({ score: 7, notes: 'Persistence test' });

            await request(BASE_URL)
                .post('/api/habits')
                .set('Authorization', `Bearer ${authToken}`)
                .send({ habitName: 'Persistent Habit' });

            // Logout
            await request(BASE_URL)
                .post('/api/auth/logout')
                .set('Authorization', `Bearer ${authToken}`);

            // Login again
            const loginResponse = await request(BASE_URL)
                .post('/api/auth/login')
                .send({
                    email: testUser.email,
                    password: testUser.password
                });

            const newAuthToken = loginResponse.body.token;

            // Verify data persists
            const [moodStats, habits] = await Promise.all([
                request(BASE_URL)
                    .get('/api/mood/stats')
                    .set('Authorization', `Bearer ${newAuthToken}`),
                request(BASE_URL)
                    .get('/api/habits')
                    .set('Authorization', `Bearer ${newAuthToken}`)
            ]);

            expect(moodStats.body.entriesCount).toBe(1);
            expect(habits.body.totalHabits).toBe(1);
            expect(habits.body.habits[0].name).toBe('Persistent Habit');
        });
    });

    describe('API Health and Performance', () => {
        it('should respond to health check', async () => {
            const response = await request(BASE_URL)
                .get('/api/health')
                .expect(200);

            expect(response.body).toHaveProperty('status', 'OK');
            expect(response.body).toHaveProperty('message', 'Mehfil backend is running');
            expect(response.body).toHaveProperty('timestamp');
        });

        it('should meet basic performance requirements', async () => {
            const endpointsToTest = [
                '/api/health',
                '/api/users/profile',
                '/api/mood/stats',
                '/api/habits/stats',
                '/api/achievements'
            ];

            for (const endpoint of endpointsToTest) {
                const start = Date.now();
                
                const response = await request(BASE_URL)
                    .get(endpoint)
                    .set('Authorization', `Bearer ${authToken}`);

                const duration = Date.now() - start;

                expect(response.status).toBe(200);
                expect(duration).toBeLessThan(1000); // Response in under 1 second
            }
        });
    });
});