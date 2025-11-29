#include "data_structures.h"
#include <algorithm>
#include <numeric>
#include <cmath>
#include <map>
#include <set>
#include <vector>
#include <string>
#include <iterator>


namespace MehfilAlgo {

class RecommendationEngine {
private:
    const MehfilDS::UserGraph& user_graph;
    
public:
    RecommendationEngine(const MehfilDS::UserGraph& graph) : user_graph(graph) {}
    
    std::vector<int> recommendConnections(int user_id, int max_recommendations = 5) {
        // Collaborative filtering based on common interests and connections
        std::vector<std::pair<int, double>> scores;
        
        auto user_connections = user_graph.getConnections(user_id);
        std::set<int> existing_connections(user_connections.begin(), user_connections.end());
        
        // For each potential connection, calculate a compatibility score
        for (int other_id = 1; other_id <= 1000; ++other_id) { // Assuming user IDs from 1-1000
            if (other_id == user_id || existing_connections.count(other_id)) {
                continue;
            }
            
            double score = calculateCompatibilityScore(user_id, other_id);
            if (score > 0.3) { // Threshold for recommendation
                scores.emplace_back(other_id, score);
            }
        }
        
        // Sort by score descending
        std::sort(scores.begin(), scores.end(), 
                 [](const auto& a, const auto& b) { return a.second > b.second; });
        
        // Return top recommendations
        std::vector<int> recommendations;
        for (int i = 0; i < std::min(static_cast<int>(scores.size()), max_recommendations); ++i) {
            recommendations.push_back(scores[i].first);
        }
        
        return recommendations;
    }
    
private:
    double calculateCompatibilityScore(int user1, int user2) {
        double score = 0.0;
        
        // Factor 1: Common connections (Jaccard similarity)
        auto connections1 = user_graph.getConnections(user1);
        auto connections2 = user_graph.getConnections(user2);
        
        std::set<int> set1(connections1.begin(), connections1.end());
        std::set<int> set2(connections2.begin(), connections2.end());
        
        std::vector<int> intersection;
        std::set_intersection(set1.begin(), set1.end(),
                             set2.begin(), set2.end(),
                             std::back_inserter(intersection));
        
        if (!set1.empty() && !set2.empty()) {
            double jaccard = static_cast<double>(intersection.size()) / 
                           (set1.size() + set2.size() - intersection.size());
            score += jaccard * 0.4;
        }
        
        // Factor 2: Common interests (could be enhanced with interest weights)
        // This would require access to user interests data
        
        // Factor 3: Connection distance (friends of friends)
        score += calculateConnectionDistanceScore(user1, user2) * 0.3;
        
        return score;
    }
    
    double calculateConnectionDistanceScore(int user1, int user2) {
        // Simple implementation: check if they have mutual friends
        auto friends1 = user_graph.getConnections(user1);
        auto friends2 = user_graph.getConnections(user2);
        
        std::set<int> mutual_friends;
        for (int friend_id : friends1) {
            if (std::find(friends2.begin(), friends2.end(), friend_id) != friends2.end()) {
                mutual_friends.insert(friend_id);
            }
        }
        
        return static_cast<double>(mutual_friends.size()) / 
               std::max(static_cast<size_t>(1), std::max(friends1.size(), friends2.size()));
    }
};

class MoodAnalyzer {
public:
    struct MoodPattern {
        double weekly_avg;
        double monthly_avg;
        double volatility;
        std::string trend; // "improving", "declining", "stable"
        std::vector<int> best_days;
    };
    
    static MoodPattern analyzeMoodPattern(const std::vector<MehfilDS::MoodEntry>& moods, int days = 30) {
        MoodPattern pattern;
        
        if (moods.empty()) {
            return pattern;
        }
        
        // Calculate averages
        auto recent_moods = getRecentMoods(moods, days);
        pattern.weekly_avg = calculateAverage(recent_moods, 7);
        pattern.monthly_avg = calculateAverage(recent_moods, days);
        
        // Calculate volatility (standard deviation)
        pattern.volatility = calculateVolatility(recent_moods);
        
        // Determine trend
        pattern.trend = determineTrend(recent_moods);
        
        // Find best days (days with highest mood scores)
        pattern.best_days = findBestDays(recent_moods, 3);
        
        return pattern;
    }
    
    static std::string getMoodInsight(double average_mood) {
        if (average_mood >= 8.0) return "You're doing great! Keep up the positive energy.";
        else if (average_mood >= 6.0) return "You're maintaining good balance. Well done!";
        else if (average_mood >= 4.0) return "You're managing through challenges. Stay strong!";
        else return "Remember to take care of yourself. You've got this!";
    }
    
private:
    static std::vector<MehfilDS::MoodEntry> getRecentMoods(const std::vector<MehfilDS::MoodEntry>& moods, int days) {
        int count = std::min(static_cast<int>(moods.size()), days);
        return std::vector<MehfilDS::MoodEntry>(moods.begin(), moods.begin() + count);
    }
    
    static double calculateAverage(const std::vector<MehfilDS::MoodEntry>& moods, int days) {
        if (moods.empty()) return 0.0;
        
        int count = std::min(static_cast<int>(moods.size()), days);
        double sum = 0.0;
        
        for (int i = 0; i < count; ++i) {
            sum += moods[i].score;
        }
        
        return sum / count;
    }
    
    static double calculateVolatility(const std::vector<MehfilDS::MoodEntry>& moods) {
        if (moods.size() < 2) return 0.0;
        
        double mean = calculateAverage(moods, moods.size());
        double sum_squared_diff = 0.0;
        
        for (const auto& mood : moods) {
            double diff = mood.score - mean;
            sum_squared_diff += diff * diff;
        }
        
        return std::sqrt(sum_squared_diff / moods.size());
    }
    
    static std::string determineTrend(const std::vector<MehfilDS::MoodEntry>& moods) {
        if (moods.size() < 5) return "stable";
        
        // Split into two halves and compare averages
        int mid = moods.size() / 2;
        double first_half_avg = calculateAverage(
            std::vector<MehfilDS::MoodEntry>(moods.begin(), moods.begin() + mid), mid);
        double second_half_avg = calculateAverage(
            std::vector<MehfilDS::MoodEntry>(moods.begin() + mid, moods.end()), moods.size() - mid);
        
        double difference = second_half_avg - first_half_avg;
        
        if (difference > 0.5) return "improving";
        else if (difference < -0.5) return "declining";
        else return "stable";
    }
    
    static std::vector<int> findBestDays(const std::vector<MehfilDS::MoodEntry>& moods, int count) {
        std::vector<std::pair<int, int>> scored_days; // index, score
        
        for (size_t i = 0; i < moods.size(); ++i) {
            scored_days.emplace_back(i, moods[i].score);
        }
        
        // Sort by score descending
        std::sort(scored_days.begin(), scored_days.end(),
                 [](const auto& a, const auto& b) { return a.second > b.second; });
        
        std::vector<int> best_days;
        for (int i = 0; i < std::min(static_cast<int>(scored_days.size()), count); ++i) {
            best_days.push_back(scored_days[i].first);
        }
        
        return best_days;
    }
};

class HabitOptimizer {
public:
    struct HabitRecommendation {
        std::string habit_name;
        double success_probability;
        std::string reason;
    };
    
    static std::vector<HabitRecommendation> recommendHabits(
        const std::vector<MehfilDS::Habit>& current_habits,
        const std::vector<MehfilDS::MoodEntry>& mood_history) {
        
        std::vector<HabitRecommendation> recommendations;
        
        // Common beneficial habits
        std::vector<std::string> potential_habits = {
            "Morning meditation", "Evening walk", "Reading", "Journaling",
            "Exercise", "Healthy eating", "Digital detox", "Gratitude practice"
        };
        
        // Filter out habits user already has
        std::set<std::string> current_habit_names;
        for (const auto& habit : current_habits) {
            current_habit_names.insert(habit.name);
        }
        
        for (const auto& habit_name : potential_habits) {
            if (current_habit_names.count(habit_name) == 0) {
                double probability = calculateSuccessProbability(habit_name, current_habits, mood_history);
                
                if (probability > 0.6) { // Only recommend high-probability habits
                    recommendations.push_back({
                        habit_name,
                        probability,
                        getHabitReason(habit_name)
                    });
                }
            }
        }
        
        // Sort by probability descending
        std::sort(recommendations.begin(), recommendations.end(),
                 [](const auto& a, const auto& b) { return a.success_probability > b.success_probability; });
        
        return recommendations;
    }
    
private:
    static double calculateSuccessProbability(const std::string& habit_name,
                                            const std::vector<MehfilDS::Habit>& current_habits,
                                            const std::vector<MehfilDS::MoodEntry>& mood_history) {
        double base_probability = 0.5;
        
        // Adjust based on current habit success
        if (!current_habits.empty()) {
            double current_success_rate = calculateCurrentSuccessRate(current_habits);
            base_probability += (current_success_rate - 0.5) * 0.3;
        }
        
        // Adjust based on mood stability
        if (!mood_history.empty()) {
            double mood_stability = calculateMoodStability(mood_history);
            base_probability += mood_stability * 0.2;
        }
        
        // Habit-specific adjustments
        if (habit_name == "Morning meditation" || habit_name == "Exercise") {
            base_probability += 0.1; // These are generally easier to adopt
        }
        
        return std::max(0.0, std::min(1.0, base_probability));
    }
    
    static double calculateCurrentSuccessRate(const std::vector<MehfilDS::Habit>& habits) {
        if (habits.empty()) return 0.5;
        
        double total_streak = 0.0;
        for (const auto& habit : habits) {
            total_streak += habit.streak;
        }
        
        return total_streak / (habits.size() * 10.0); // Normalize
    }
    
    static double calculateMoodStability(const std::vector<MehfilDS::MoodEntry>& moods) {
        if (moods.size() < 2) return 0.5;
        
        MoodAnalyzer::MoodPattern pattern = MoodAnalyzer::analyzeMoodPattern(moods);
        // Lower volatility = higher stability
        return std::max(0.0, 1.0 - pattern.volatility / 10.0);
    }
    
    static std::string getHabitReason(const std::string& habit_name) {
        static std::map<std::string, std::string> reasons = {
            {"Morning meditation", "Helps start your day with clarity and focus"},
            {"Evening walk", "Great for relaxation and physical activity"},
            {"Reading", "Expands knowledge and provides mental stimulation"},
            {"Journaling", "Excellent for self-reflection and emotional processing"},
            {"Exercise", "Boosts mood and energy levels"},
            {"Healthy eating", "Improves overall wellbeing and energy"},
            {"Digital detox", "Reduces stress and improves sleep quality"},
            {"Gratitude practice", "Increases happiness and life satisfaction"}
        };
        
        return reasons.count(habit_name) ? reasons[habit_name] : "Beneficial for personal growth";
    }
};

} // namespace MehfilAlgo