import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { validateProfileUpdate } from '../middleware/validation.js';

const router = express.Router();

// Temporary in-memory stores
const users = new Map();
const userProfiles = new Map();

// -----------------------------
// GET USER PROFILE
// -----------------------------
router.get('/profile', authenticate, (req, res) => {
    try {
        const { userId } = req.user;
        const user = users.get(userId);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const profile = userProfiles.get(userId) || {};

        res.json({
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                gender: user.gender,
                age: user.age,
                role: user.role,
                interests: user.interests,
                createdAt: user.createdAt
            },
            profile: {
                bio: profile.bio || '',
                location: profile.location || '',
                avatar: profile.avatar || '',
                theme: profile.theme || 'light',
                ...profile
            }
        });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ error: 'Failed to get user profile' });
    }
});

// -----------------------------
// UPDATE USER PROFILE
// -----------------------------
router.put('/profile', authenticate, validateProfileUpdate, (req, res) => {
    try {
        const { userId } = req.user;
        const { name, age, interests, bio, location, avatar, theme } = req.body;

        const user = users.get(userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Update user info
        if (name) user.name = name;
        if (age) user.age = age;
        if (interests) user.interests = interests;

        // Get or create profile
        let profile = userProfiles.get(userId);
        if (!profile) {
            profile = {};
            userProfiles.set(userId, profile);
        }

        if (bio !== undefined) profile.bio = bio;
        if (location !== undefined) profile.location = location;
        if (avatar !== undefined) profile.avatar = avatar;
        if (theme !== undefined) profile.theme = theme;

        res.json({
            message: 'Profile updated successfully',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                gender: user.gender,
                age: user.age,
                role: user.role,
                interests: user.interests
            },
            profile
        });

    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

// -----------------------------
// GET CONNECTIONS
// -----------------------------
router.get('/connections', authenticate, (req, res) => {
    try {
        // These are mock connections
        const connections = [
            {
                id: '2',
                name: 'Priya Sharma',
                avatar: '',
                commonInterests: ['Reading', 'Music'],
                connectedSince: '2024-01-15'
            },
            {
                id: '3',
                name: 'Rahul Kumar',
                avatar: '',
                commonInterests: ['Sports', 'Travel'],
                connectedSince: '2024-01-20'
            }
        ];

        res.json({
            connections,
            totalCount: connections.length
        });
    } catch (error) {
        console.error('Get connections error:', error);
        res.status(500).json({ error: 'Failed to get connections' });
    }
});

// -----------------------------
// GET SUGGESTIONS
// -----------------------------
router.get('/suggestions', authenticate, (req, res) => {
    try {
        const { userId } = req.user;
        const user = users.get(userId);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const allUsers = Array.from(users.values()).filter(u => u.id !== userId);

        // Simple match-making based on interest overlap
        const suggestions = allUsers
            .map(otherUser => {
                const commonInterests = user.interests.filter(i =>
                    otherUser.interests.includes(i)
                );

                return {
                    id: otherUser.id,
                    name: otherUser.name,
                    age: otherUser.age,
                    role: otherUser.role,
                    commonInterests,
                    matchScore: Math.min(commonInterests.length * 20, 100)
                };
            })
            .filter(s => s.commonInterests.length > 0)
            .sort((a, b) => b.matchScore - a.matchScore)
            .slice(0, 5);

        res.json({ suggestions });

    } catch (error) {
        console.error('Get suggestions error:', error);
        res.status(500).json({ error: 'Failed to get suggestions' });
    }
});

// -----------------------------
// ADD CONNECTION
// -----------------------------
router.post('/connections/:friendId', authenticate, (req, res) => {
    try {
        const { userId } = req.user;
        const { friendId } = req.params;

        const friendUser = users.get(friendId);
        if (!friendUser) {
            return res.status(404).json({ error: 'User not found' });
        }

        // In real application, add to DB
        res.json({
            message: 'Connection added successfully',
            friend: {
                id: friendUser.id,
                name: friendUser.name,
                email: friendUser.email
            }
        });

    } catch (error) {
        console.error('Add connection error:', error);
        res.status(500).json({ error: 'Failed to add connection' });
    }
});

// -----------------------------
// GET USER STATS
// -----------------------------
router.get('/stats', authenticate, (req, res) => {
    try {
        // Mock stats
        const stats = {
            mood: {
                currentStreak: 7,
                averageScore: 7.5,
                entriesCount: 25
            },
            habits: {
                totalHabits: 5,
                completedToday: 3,
                longestStreak: 14
            },
            social: {
                connections: 12,
                communities: 3,
                messagesSent: 45
            },
            achievements: {
                unlocked: 8,
                total: 15,
                recentUnlocks: ['7-Day Streak', 'Social Butterfly']
            }
        };

        res.json({ stats });

    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ error: 'Failed to get user statistics' });
    }
});

export default router;
