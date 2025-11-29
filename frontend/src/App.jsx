import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { AppProvider } from "./contexts/AppContext";

import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";
import Dashboard from "./pages/Dashboard";
import ProfilePage from "./pages/ProfilePage";
import MoodPage from "./pages/MoodPage";
import AchievementsPage from "./pages/AchievementsPage";
import ChatPage from "./pages/ChatPage";
import SelfHelpPage from "./pages/SelfHelpPage";
import HabitsPage from "./pages/HabitsPage";
import UserPage from "./pages/UserPage";

function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/login" element={<LoginPage />} />

          <Route path="/dashboard" element={<Dashboard />}>
            <Route index element={<HomePage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="mood" element={<MoodPage />} />
            <Route path="achievements" element={<AchievementsPage />} />
            <Route path="chat" element={<ChatPage />} />
            <Route path="self-help" element={<SelfHelpPage />} />
            <Route path="habits" element={<HabitsPage />} />
            <Route path="user" element={<UserPage />} />
          </Route>
        </Routes>
      </AppProvider>
    </AuthProvider>
  );
}

export default App;
