#include <iostream>
#include <cassert>
#include "../include/data_structures.h"
#include "../src/algorithms.cpp"

using namespace MehfilDS;
using namespace MehfilAlgo;

void testCircularBuffer() {
    std::cout << "Testing Circular Buffer...\n";
    
    CircularBuffer<int, 5> buffer;
    
    // Test pushing elements
    assert(buffer.push(1) == true);
    assert(buffer.push(2) == true);
    assert(buffer.push(3) == true);
    assert(buffer.push(4) == true);
    assert(buffer.push(5) == true);
    assert(buffer.push(6) == false); // Should fail when full
    
    assert(buffer.size() == 5);
    assert(buffer.isFull() == true);
    assert(buffer.isEmpty() == false);
    
    // Test popping elements
    assert(buffer.pop() == 1);
    assert(buffer.pop() == 2);
    assert(buffer.size() == 3);
    
    // Test pushing after popping
    assert(buffer.push(6) == true);
    assert(buffer.push(7) == true);
    
    auto elements = buffer.toVector();
    assert(elements.size() == 5);
    assert(elements[0] == 3);
    assert(elements[4] == 7);
    
    std::cout << "Circular Buffer tests passed!\n";
}

void testMoodAnalyzer() {
    std::cout << "Testing Mood Analyzer...\n";
    
    std::vector<MoodEntry> test_moods = {
        {"2024-01-01", 8, "Great start to the year"},
        {"2024-01-02", 7, "Good day"},
        {"2024-01-03", 6, "Okay day"},
        {"2024-01-04", 9, "Excellent day"},
        {"2024-01-05", 5, "Challenging day"},
        {"2024-01-06", 8, "Recovered well"},
        {"2024-01-07", 7, "Stable day"}
    };
    
    MoodPattern pattern = MoodAnalyzer::analyzeMoodPattern(test_moods, 7);
    
    assert(pattern.weekly_avg > 0.0);
    assert(pattern.monthly_avg > 0.0);
    assert(pattern.volatility >= 0.0);
    assert(!pattern.trend.empty());
    assert(pattern.best_days.size() <= 3);
    
    // Test mood insights
    std::string insight1 = MoodAnalyzer::getMoodInsight(8.5);
    std::string insight2 = MoodAnalyzer::getMoodInsight(5.5);
    std::string insight3 = MoodAnalyzer::getMoodInsight(3.5);
    
    assert(!insight1.empty());
    assert(!insight2.empty());
    assert(!insight3.empty());
    
    std::cout << "Mood Analyzer tests passed!\n";
}

void testHabitOptimizer() {
    std::cout << "Testing Habit Optimizer...\n";
    
    std::vector<Habit> test_habits = {
        {"Morning walk", 5, 15, true, 1704067200},
        {"Reading", 3, 10, false, 1703980800}
    };
    
    std::vector<MoodEntry> test_moods = {
        {"2024-01-01", 7, "Good"},
        {"2024-01-02", 8, "Better"},
        {"2024-01-03", 6, "Okay"}
    };
    
    auto recommendations = HabitOptimizer::recommendHabits(test_habits, test_moods);
    
    // Should recommend habits not already in the list
    for (const auto& rec : recommendations) {
        assert(rec.habit_name != "Morning walk");
        assert(rec.habit_name != "Reading");
        assert(rec.success_probability >= 0.0 && rec.success_probability <= 1.0);
        assert(!rec.reason.empty());
    }
    
    std::cout << "Habit Optimizer tests passed!\n";
}

void testUserGraph() {
    std::cout << "Testing User Graph...\n";
    
    UserGraph graph;
    
    // Add users with interests
    graph.addUser(1, {"reading", "hiking", "music"});
    graph.addUser(2, {"hiking", "photography", "travel"});
    graph.addUser(3, {"music", "art", "reading"});
    graph.addUser(4, {"sports", "gaming", "movies"});
    
    // Add connections
    graph.addConnection(1, 2);
    graph.addConnection(1, 3);
    graph.addConnection(2, 3);
    
    // Test connections
    auto connections1 = graph.getConnections(1);
    assert(connections1.size() == 2);
    
    auto connections2 = graph.getConnections(2);
    assert(connections2.size() == 2);
    
    // Test connection suggestions
    auto suggestions = graph.suggestConnections(1, 2);
    assert(suggestions.size() <= 2);
    
    std::cout << "User Graph tests passed!\n";
}

int main() {
    std::cout << "Running Mehfil C++ Tests...\n\n";
    
    try {
        testCircularBuffer();
        testMoodAnalyzer();
        testHabitOptimizer();
        testUserGraph();
        
        std::cout << "\n🎉 All tests passed successfully!\n";
        return 0;
        
    } catch (const std::exception& e) {
        std::cerr << "Test failed: " << e.what() << std::endl;
        return 1;
    }
}