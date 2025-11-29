#include <iostream>
#include <cassert>
#include <vector>
#include <algorithm>
#include "../include/data_structures.h"

using namespace MehfilDS;

void testUserGraphConnections() {
    std::cout << "Testing User Graph Connections...\n";
    
    UserGraph graph;
    
    // Create a social network
    graph.addUser(1, {"programming", "music", "reading"});
    graph.addUser(2, {"music", "sports", "travel"});
    graph.addUser(3, {"programming", "gaming", "art"});
    graph.addUser(4, {"reading", "writing", "photography"});
    graph.addUser(5, {"sports", "music", "travel"});
    
    // Create connections
    graph.addConnection(1, 2); // Shared: music
    graph.addConnection(1, 3); // Shared: programming
    graph.addConnection(2, 5); // Shared: music, sports, travel
    graph.addConnection(3, 4); // Shared: art? (none actually)
    graph.addConnection(4, 1); // Shared: reading
    
    // Test direct connections
    assert(graph.areConnected(1, 2) == true);
    assert(graph.areConnected(1, 4) == true);
    assert(graph.areConnected(1, 5) == false); // Not directly connected
    
    // Test connection lists
    auto conn1 = graph.getConnections(1);
    assert(conn1.size() == 3); // Connected to 2, 3, 4
    assert(std::find(conn1.begin(), conn1.end(), 2) != conn1.end());
    assert(std::find(conn1.begin(), conn1.end(), 3) != conn1.end());
    assert(std::find(conn1.begin(), conn1.end(), 4) != conn1.end());
    
    auto conn2 = graph.getConnections(2);
    assert(conn2.size() == 2); // Connected to 1, 5
    
    // Test mutual connections
    auto mutual12 = graph.findCommonConnections(1, 2);
    assert(mutual12.empty()); // No mutual friends between directly connected users
    
    auto mutual15 = graph.findCommonConnections(1, 5);
    assert(mutual15.size() == 1);
    assert(mutual15[0] == 2); // User 2 is mutual friend of 1 and 5
    
    std::cout << "User Graph Connections tests passed!\n";
}

void testUserGraphSuggestions() {
    std::cout << "Testing User Graph Suggestions...\n";
    
    UserGraph graph;
    
    // Create users with diverse interests
    graph.addUser(1, {"python", "javascript", "react", "music"});
    graph.addUser(2, {"javascript", "nodejs", "music", "gaming"});
    graph.addUser(3, {"python", "data-science", "reading"});
    graph.addUser(4, {"react", "vue", "typescript", "gaming"});
    graph.addUser(5, {"music", "gaming", "sports"});
    graph.addUser(6, {"reading", "writing", "photography"});
    
    // Create existing connections
    graph.addConnection(1, 2); // Shared: javascript, music
    graph.addConnection(1, 3); // Shared: python
    graph.addConnection(2, 4); // Shared: gaming
    graph.addConnection(2, 5); // Shared: music, gaming
    
    // Test suggestions for user 1
    auto suggestions = graph.suggestConnections(1, 3);
    
    // User 1 is connected to 2, 3
    // Possible suggestions: 4 (through 2), 5 (through 2)
    // User 6 has no common interests or connections
    
    assert(suggestions.size() <= 3);
    
    // User 4 should be suggested (connected to user 2, shares gaming interest)
    bool found4 = std::find(suggestions.begin(), suggestions.end(), 4) != suggestions.end();
    bool found5 = std::find(suggestions.begin(), suggestions.end(), 5) != suggestions.end();
    
    assert(found4 == true || found5 == true); // At least one should be suggested
    
    // User 6 should not be suggested (no common interests or connections)
    bool found6 = std::find(suggestions.begin(), suggestions.end(), 6) != suggestions.end();
    assert(found6 == false);
    
    std::cout << "User Graph Suggestions tests passed!\n";
}

void testUserGraphEdgeCases() {
    std::cout << "Testing User Graph Edge Cases...\n";
    
    UserGraph graph;
    
    // Test empty graph
    auto emptyConnections = graph.getConnections(1);
    assert(emptyConnections.empty());
    
    auto emptySuggestions = graph.suggestConnections(1, 5);
    assert(emptySuggestions.empty());
    
    // Test single user
    graph.addUser(1, {"reading"});
    auto singleConnections = graph.getConnections(1);
    assert(singleConnections.empty());
    
    auto singleSuggestions = graph.suggestConnections(1, 5);
    assert(singleSuggestions.empty());
    
    // Test self-connection (should be handled gracefully)
    graph.addConnection(1, 1);
    auto selfConnections = graph.getConnections(1);
    // Self-connection might be filtered or not, depending on implementation
    // For this test, we just ensure no crash
    
    // Test duplicate connections
    graph.addUser(2, {"music"});
    graph.addConnection(1, 2);
    graph.addConnection(1, 2); // Duplicate
    graph.addConnection(2, 1); // Reverse duplicate
    
    auto connections = graph.getConnections(1);
    assert(connections.size() == 1); // Should have only one connection to user 2
    
    // Test non-existent users
    assert(graph.areConnected(99, 100) == false);
    auto nonExistentConnections = graph.getConnections(99);
    assert(nonExistentConnections.empty());
    
    std::cout << "User Graph Edge Cases tests passed!\n";
}

void testUserGraphPerformance() {
    std::cout << "Testing User Graph Performance...\n";
    
    UserGraph graph;
    
    // Create a larger network for performance testing
    const int NUM_USERS = 100;
    const int CONNECTIONS_PER_USER = 5;
    
    // Add users
    for (int i = 1; i <= NUM_USERS; ++i) {
        std::vector<std::string> interests = {
            "interest_" + std::to_string(i % 10),
            "hobby_" + std::to_string(i % 5),
            "skill_" + std::to_string(i % 3)
        };
        graph.addUser(i, interests);
    }
    
    // Create connections (small-world network)
    for (int i = 1; i <= NUM_USERS; ++i) {
        for (int j = 1; j <= CONNECTIONS_PER_USER; ++j) {
            int friendId = (i + j) % NUM_USERS + 1;
            if (friendId != i) {
                graph.addConnection(i, friendId);
            }
        }
    }
    
    // Test performance of operations
    auto start = std::chrono::high_resolution_clock::now();
    
    // Perform multiple operations
    for (int i = 1; i <= 10; ++i) {
        auto connections = graph.getConnections(i);
        auto suggestions = graph.suggestConnections(i, 5);
        bool connected = graph.areConnected(i, (i + 1) % NUM_USERS + 1);
    }
    
    auto end = std::chrono::high_resolution_clock::now();
    auto duration = std::chrono::duration_cast<std::chrono::milliseconds>(end - start);
    
    std::cout << "Performance test completed in " << duration.count() << "ms\n";
    assert(duration.count() < 1000); // Should complete in under 1 second
    
    std::cout << "User Graph Performance tests passed!\n";
}

int main() {
    std::cout << "Running Mehfil User Graph Tests...\n\n";
    
    try {
        testUserGraphConnections();
        testUserGraphSuggestions();
        testUserGraphEdgeCases();
        testUserGraphPerformance();
        
        std::cout << "\n🎉 All User Graph tests passed successfully!\n";
        return 0;
        
    } catch (const std::exception& e) {
        std::cerr << "Test failed: " << e.what() << std::endl;
        return 1;
    }
}