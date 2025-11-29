#include "data_structures.h"
#include <algorithm>
#include <queue>
#include <vector>
#include <ctime>

namespace MehfilDS {

// =====================================
//       HabitBST IMPLEMENTATION
// =====================================

HabitBST::HabitBST() : root(nullptr) {}

HabitBST::~HabitBST() {
    clear(root);
}

void HabitBST::clear(Node* node) {
    if (!node) return;
    clear(node->left);
    clear(node->right);
    delete node;
}

HabitBST::Node* HabitBST::insert(Node* node, const std::string& habit_name) {
    if (!node) return new Node(habit_name);

    if (habit_name < node->habit_name)
        node->left = insert(node->left, habit_name);
    else if (habit_name > node->habit_name)
        node->right = insert(node->right, habit_name);

    return node;
}

void HabitBST::addHabit(const std::string& habit_name) {
    root = insert(root, habit_name);
}

HabitBST::Node* HabitBST::find(Node* node, const std::string& habit_name) const {
    if (!node) return nullptr;
    if (habit_name == node->habit_name) return node;

    if (habit_name < node->habit_name)
        return find(node->left, habit_name);

    return find(node->right, habit_name);
}

bool HabitBST::habitExists(const std::string& habit_name) const {
    return find(root, habit_name) != nullptr;
}

void HabitBST::incrementStreak(const std::string& habit_name) {
    Node* node = find(root, habit_name);
    if (node) node->streak++;
}

int HabitBST::getStreak(const std::string& habit_name) const {
    Node* node = find(root, habit_name);
    return node ? node->streak : 0;
}

void HabitBST::inOrderTraversal(Node* node, std::vector<std::string>& result) const {
    if (!node) return;
    inOrderTraversal(node->left, result);
    result.push_back(node->habit_name);
    inOrderTraversal(node->right, result);
}

std::vector<std::string> HabitBST::getAllHabits() const {
    std::vector<std::string> result;
    inOrderTraversal(root, result);
    return result;
}


// =====================================
//        User Graph IMPLEMENTATION
// =====================================

void UserGraph::addUser(int user_id, const std::vector<std::string>& interests) {
    adjacency_list[user_id] = {};
    user_interests[user_id] = interests;
}

void UserGraph::addConnection(int user1, int user2) {
    adjacency_list[user1].push_back(user2);
    adjacency_list[user2].push_back(user1);
}

void UserGraph::removeConnection(int user1, int user2) {
    auto& list1 = adjacency_list[user1];
    list1.erase(std::remove(list1.begin(), list1.end(), user2), list1.end());

    auto& list2 = adjacency_list[user2];
    list2.erase(std::remove(list2.begin(), list2.end(), user1), list2.end());
}

std::vector<int> UserGraph::getConnections(int user_id) const {
    if (!adjacency_list.count(user_id)) return {};
    return adjacency_list.at(user_id);
}

bool UserGraph::areConnected(int user1, int user2) const {
    if (!adjacency_list.count(user1)) return false;
    const auto& vec = adjacency_list.at(user1);
    return std::find(vec.begin(), vec.end(), user2) != vec.end();
}

std::vector<int> UserGraph::findCommonConnections(int user1, int user2) const {
    std::vector<int> common;
    if (!adjacency_list.count(user1) || !adjacency_list.count(user2)) return common;

    const auto& a = adjacency_list.at(user1);
    const auto& b = adjacency_list.at(user2);

    for (int x : a)
        if (std::find(b.begin(), b.end(), x) != b.end())
            common.push_back(x);

    return common;
}

std::vector<int> UserGraph::suggestConnections(int user_id, int max_suggestions) const {
    std::vector<int> suggestions;

    if (!user_interests.count(user_id)) return suggestions;

    const auto& interests = user_interests.at(user_id);

    for (const auto& entry : user_interests) {
        int other_id = entry.first;
        if (other_id == user_id) continue;

        const auto& other_interests = entry.second;

        // skip already connected
        if (areConnected(user_id, other_id)) continue;

        // count common interests
        int common = 0;
        for (const auto& interest : interests)
            if (std::find(other_interests.begin(), other_interests.end(), interest) != other_interests.end())
                common++;

        if (common > 0)
            suggestions.push_back(other_id);

        if ((int)suggestions.size() >= max_suggestions)
            break;
    }

    return suggestions;
}


// =====================================
//      Achievement Queue
// =====================================

void AchievementQueue::push(const std::string& name, int priority) {
    queue.push({name, priority, time(nullptr)});
}

std::string AchievementQueue::pop() {
    if (queue.empty()) return "";
    std::string name = queue.top().name;
    queue.pop();
    return name;
}

bool AchievementQueue::isEmpty() const {
    return queue.empty();
}

size_t AchievementQueue::size() const {
    return queue.size();
}

} // namespace MehfilDS