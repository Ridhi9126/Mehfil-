import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:5000/api",
    withCredentials: true
});

/* -------------------------
   🔐 AUTH
--------------------------*/
export const authAPI = {
    login: (email, password) => API.post("/auth/login", { email, password }),
    signup: (payload) => API.post("/auth/signup", payload),
    logout: () => API.post("/auth/logout")
};

/* -------------------------
   🌤 AFFIRMATION
--------------------------*/
export const affirmationsAPI = {
    getDaily: () => API.get("/affirmation")
};

/* -------------------------
   👥 USERS / STATS / SUGGESTIONS / CONNECTION
--------------------------*/
export const usersAPI = {
    // 🌟 Get suggestions based on interests
    getSuggestions: (email) => API.get(`/suggestions?email=${email}`),

    // 🌟 Dashboard stats
    getStats: (email) => API.get(`/user/stats?email=${email}`),

    // 🌟 Profile operations
    getProfile: () => API.get("/user/profile"),
    updateProfile: (payload) => API.post("/user/update", payload),
    create: (payload) => API.post("/createUser", payload),

    // 🌟 CONNECT USERS (Follow)
    connect: (userEmail, targetEmail) =>
        API.post("/connect", { userEmail, targetEmail }),

    // 🌟 GET LIST OF YOUR CONNECTIONS
    getConnections: (email) =>
        API.get(`/connections?email=${email}`)
};


/* -------------------------
   🏆 ACHIEVEMENTS
--------------------------*/
export const achievementsAPI = {
    getAchievements: () => API.get("/achievements")
};

/* -------------------------
   😊 MOOD
--------------------------*/
export const moodAPI = {
    addMood: (payload) => API.post("/mood/add", payload),
    getAverage: (days) => API.get(`/mood/average/${days}`)
};

/* -------------------------
   📋 HABITS
--------------------------*/
export const habitsAPI = {
    addHabit: (email, name) => API.post("/habit/add", { email, name }),
    completeHabit: (email, name) => API.post("/habit/complete", { email, name }),
    list: (email) => API.get(`/habit/list/${email}`)
};

/* -------------------------
   🎯 GOALS
--------------------------*/
export const goalsAPI = {
    addGoal: (email, title) => API.post("/goal/add", { email, title }),
    completeGoal: (email, title) => API.post("/goal/complete", { email, title }),
    list: (email) => API.get(`/goal/list/${email}`)
};

/* -------------------------
   🔥 STREAK
--------------------------*/
export const streakAPI = {
    updateStreak: (email) => API.post("/user/loginday", { email })
};

/* -------------------------
   💬 CHAT
--------------------------*/
export const chatAPI = {
    getConversations: () => API.get("/chat/conversations"),
    getMessages: (conversationId) => API.get(`/chat/messages/${conversationId}`),
    sendMessage: (conversationId, text) =>
        API.post(`/chat/messages/${conversationId}`, { text })
};

export default API;
