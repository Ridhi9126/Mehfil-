#ifndef DATA_STRUCTURES_H
#define DATA_STRUCTURES_H

#include <vector>
#include <string>
#include <queue>
#include <map>
#include <ctime>

namespace MehfilDS {

    // ==========================
    //       USER MODEL
    // ==========================
    struct User {
        int id;
        std::string name;
        std::string gender;
        int age;
        std::string email;
        std::string role;
        long created_at;
        std::vector<std::string> interests;
    };

    // ==========================
    //       MOOD MODEL
    // ==========================
    struct MoodEntry {
        int user_id;
        int score;
        std::string notes;     // <- correct field
        std::string date;
    };

    // ==========================
    //       HABIT MODEL
    // ==========================
    struct Habit {
        int user_id;
        std::string name;
        int streak;
        bool completed_today;
    };

    // ==========================
    //    ACHIEVEMENT MODEL
    // ==========================
    struct Achievement {
        int user_id;
        std::string title;
        std::string description;
        std::string date;
    };

    // ==========================
    //   Circular Buffer Template
    // ==========================
    template<typename T, int Capacity>
    class CircularBuffer {
    private:
        T buffer[Capacity];
        int head = 0;
        int tail = 0;
        int count = 0;

    public:
        CircularBuffer() {}

        bool push(const T& item) {
            if (isFull()) {
                buffer[tail] = item;
                tail = (tail + 1) % Capacity;
                head = tail;
            } else {
                buffer[tail] = item;
                tail = (tail + 1) % Capacity;
                count++;
            }
            return true;
        }

        T pop() {
            if (isEmpty()) return T();
            T item = buffer[head];
            head = (head + 1) % Capacity;
            count--;
            return item;
        }

        T peek() const {
            if (isEmpty()) return T();
            return buffer[head];
        }

        bool isFull() const { return count == Capacity; }
        bool isEmpty() const { return count == 0; }
        int size() const { return count; }

        std::vector<T> toVector() const {
            std::vector<T> result;
            result.reserve(count);

            int idx = head;
            for (int i = 0; i < count; i++) {
                result.push_back(buffer[idx]);
                idx = (idx + 1) % Capacity;
            }
            return result;
        }
    };

    // ==========================
    //       Habit BST
    // ==========================
    class HabitBST {
    private:
        struct Node {
            std::string habit_name;
            int streak;
            Node* left;
            Node* right;

            Node(const std::string& n)
                : habit_name(n), streak(0), left(nullptr), right(nullptr) {}
        };

        Node* root;

        Node* insert(Node* node, const std::string& habit_name);
        Node* find(Node* node, const std::string& habit_name) const;
        void inOrderTraversal(Node* node, std::vector<std::string>& result) const;
        void clear(Node* node);

    public:
        HabitBST();
        ~HabitBST();
        void addHabit(const std::string& habit_name);
        void incrementStreak(const std::string& habit_name);
        int getStreak(const std::string& habit_name) const;
        std::vector<std::string> getAllHabits() const;
        bool habitExists(const std::string& habit_name) const;
    };

    // ==========================
    //        User Graph
    // ==========================
    class UserGraph {
    private:
        std::map<int, std::vector<int>> adjacency_list;
        std::map<int, std::vector<std::string>> user_interests;

    public:
        void addUser(int user_id, const std::vector<std::string>& interests);
        void addConnection(int user1, int user2);
        void removeConnection(int user1, int user2);
        std::vector<int> getConnections(int user_id) const;
        std::vector<int> suggestConnections(int user_id, int max_suggestions = 5) const;
        bool areConnected(int user1, int user2) const;
        std::vector<int> findCommonConnections(int user1, int user2) const;
    };

    // ==========================
    //     Achievement Queue
    // ==========================
    class AchievementQueue {
    private:
        struct AchievementItem {
            std::string name;
            int priority;
            time_t timestamp;

            bool operator<(const AchievementItem& other) const {
                return priority < other.priority;
            }
        };

        std::priority_queue<AchievementItem> queue;

    public:
        void push(const std::string& name, int priority);
        std::string pop();
        bool isEmpty() const;
        size_t size() const;
    };

}

#endif
