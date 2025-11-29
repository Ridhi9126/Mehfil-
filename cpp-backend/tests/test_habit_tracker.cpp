#include <iostream>
#include <cassert>
#include <vector>
#include <string>
#include "../include/data_structures.h"

using namespace MehfilDS;

void testHabitBST() {
    std::cout << "Testing Habit BST...\n";
    
    HabitBST bst;
    
    // Test adding habits
    bst.addHabit("Morning Meditation");
    bst.addHabit("Evening Walk");
    bst.addHabit("Reading");
    bst.addHabit("Exercise");
    bst.addHabit("Journaling");
    
    // Test habit existence
    assert(bst.habitExists("Morning Meditation") == true);
    assert(bst.habitExists("Evening Walk") == true);
    assert(bst.habitExists("NonExistent") == false);
    
    // Test getting all habits
    auto allHabits = bst.getAllHabits();
    assert(allHabits.size() == 5);
    
    // Test alphabetical order
    assert(allHabits[0] == "Evening Walk");
    assert(allHabits[1] == "Exercise");
    assert(allHabits[2] == "Journaling");
    assert(allHabits[3] == "Morning Meditation");
    assert(allHabits[4] == "Reading");
    
    // Test streak functionality
    assert(bst.getStreak("Morning Meditation") == 0);
    bst.incrementStreak("Morning Meditation");
    bst.incrementStreak("Morning Meditation");
    bst.incrementStreak("Morning Meditation");
    assert(bst.getStreak("Morning Meditation") == 3);
    
    // Test non-existent habit streak
    assert(bst.getStreak("NonExistent") == 0);
    
    // Test incrementing non-existent habit (should do nothing)
    bst.incrementStreak("NonExistent");
    
    std::cout << "Habit BST tests passed!\n";
}

void testCircularBuffer() {
    std::cout << "Testing Circular Buffer...\n";
    
    CircularBuffer<int, 5> buffer;
    
    // Test basic operations
    assert(buffer.isEmpty() == true);
    assert(buffer.isFull() == false);
    assert(buffer.size() == 0);
    
    // Test pushing elements
    assert(buffer.push(1) == true);
    assert(buffer.push(2) == true);
    assert(buffer.push(3) == true);
    assert(buffer.push(4) == true);
    assert(buffer.push(5) == true);
    
    assert(buffer.isEmpty() == false);
    assert(buffer.isFull() == true);
    assert(buffer.size() == 5);
    
    // Test pushing when full
    assert(buffer.push(6) == false); // Should fail
    
    // Test popping elements
    assert(buffer.pop() == 1);
    assert(buffer.pop() == 2);
    assert(buffer.size() == 3);
    assert(buffer.isFull() == false);
    
    // Test pushing after popping
    assert(buffer.push(6) == true);
    assert(buffer.push(7) == true);
    
    // Test toVector
    auto elements = buffer.toVector();
    assert(elements.size() == 5);
    assert(elements[0] == 3);
    assert(elements[1] == 4);
    assert(elements[2] == 5);
    assert(elements[3] == 6);
    assert(elements[4] == 7);
    
    // Test peek
    assert(buffer.peek() == 3);
    
    std::cout << "Circular Buffer tests passed!\n";
}

void testUserGraph() {
    std::cout << "Testing User Graph...\n";
    
    UserGraph graph;
    
    // Add users with interests
    graph.addUser(1, {"reading", "music", "hiking"});
    graph.addUser(2, {"music", "photography", "travel"});
    graph.addUser(3, {"reading", "art", "writing"});
    graph.addUser(4, {"sports", "gaming"});
    
    // Test adding connections
    graph.addConnection(1, 2);
    graph.addConnection(1, 3);
    graph.addConnection(2, 3);
    graph.addConnection(3, 4);
    
    // Test getting connections
    auto connections1 = graph.getConnections(1);
    assert(connections1.size() == 2);
    assert(std::find(connections1.begin(), connections1.end(), 2) != connections1.end());
    assert(std::find(connections1.begin(), connections1.end(), 3) != connections1.end());
    
    auto connections2 = graph.getConnections(2);
    assert(connections2.size() == 2);
    
    auto connections4 = graph.getConnections(4);
    assert(connections4.size() == 1);
    
    // Test connection existence
    assert(graph.areConnected(1, 2) == true);
    assert(graph.areConnected(1, 4) == false);
    assert(graph.areConnected(3, 4) == true);
    
    // Test common connections
    auto common = graph.findCommonConnections(1, 2);
    assert(common.size() == 1);
    assert(common[0] == 3);
    
    // Test suggestion algorithm (basic)
    auto suggestions = graph.suggestConnections(1, 2);
    // User 1 is already connected to 2 and 3, so should suggest 4
    assert(suggestions.size() <= 2);
    
    std::cout << "User Graph tests passed!\n";
}

void testAchievementQueue() {
    std::cout << "Testing Achievement Queue...\n";
    
    AchievementQueue queue;
    
    // Test basic operations
    assert(queue.isEmpty() == true);
    assert(queue.size() == 0);
    
    // Test pushing achievements
    queue.push("First Login", 1);
    queue.push("Week Streak", 5);
    queue.push("Month Streak", 10);
    queue.push("First Entry", 2);
    
    assert(queue.isEmpty() == false);
    assert(queue.size() == 4);
    
    // Test popping (should be in priority order)
    assert(queue.pop() == "Month Streak"); // Highest priority
    assert(queue.pop() == "Week Streak");
    assert(queue.pop() == "First Entry");
    assert(queue.pop() == "First Login");
    
    assert(queue.isEmpty() == true);
    
    std::cout << "Achievement Queue tests passed!\n";
}

int main() {
    std::cout << "Running Mehfil Data Structures Tests...\n\n";
    
    try {
        testHabitBST();
        testCircularBuffer();
        testUserGraph();
        testAchievementQueue();
        
        std::cout << "\n🎉 All data structure tests passed successfully!\n";
        return 0;
        
    } catch (const std::exception& e) {
        std::cerr << "Test failed: " << e.what() << std::endl;
        return 1;
    }
}