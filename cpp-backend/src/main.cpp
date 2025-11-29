// main.cpp – persistent EXE controller (simple, clean student-friendly version)

#include <iostream>
#include <fstream>
#include <string>
#include <vector>
#include <sstream>
#include <cstring>
#include <ctime>
#include "../include/mehfil_core.h"

using namespace std;

// ------------------------
// Utility: split strings
// ------------------------
vector<string> split(const string &s, char delim = ',') {
    vector<string> out;
    string token;
    stringstream ss(s);
    while (getline(ss, token, delim)) out.push_back(token);
    return out;
}

// ------------------------
// Load moods from file
// Format: date,score,"notes"
// ------------------------
vector<CMoodEntry> load_moods() {
    vector<CMoodEntry> moods;
    ifstream in("../../data/moods.txt");
    string line;

    while (getline(in, line)) {
        if (line.empty()) continue;

        string date, scoreStr, notes;
        stringstream ss(line);

        if (!getline(ss, date, ',')) continue;
        if (!getline(ss, scoreStr, ',')) continue;
        if (!getline(ss, notes)) notes = "";

        CMoodEntry m{};
        strncpy(m.date, date.c_str(), sizeof(m.date)-1);
        m.score = stoi(scoreStr);

        if (notes.size() >= 2 && notes.front() == '"' && notes.back() == '"')
            notes = notes.substr(1, notes.size() - 2);

        m.notes = strdup(notes.c_str());
        moods.push_back(m);
    }

    return moods;
}

// ------------------------
// Save moods to file
// ------------------------
void save_moods(const vector<CMoodEntry>& moods) {
    ofstream out("../../data/moods.txt");

    for (const auto& m : moods) {
        out << m.date << "," << m.score << ",\"" << (m.notes ? m.notes : "") << "\"\n";
    }
}

// ------------------------
// Load habits from file
// Format: name,streak,total,last_completed
// ------------------------
vector<CHabit> load_habits() {
    vector<CHabit> habits;
    ifstream in("../../data/habits.txt");
    string line;

    while (getline(in, line)) {
        if (line.empty()) continue;

        vector<string> parts = split(line, ',');
        if (parts.size() < 4) continue;

        CHabit h{};
        h.name = strdup(parts[0].c_str());
        h.streak = stoi(parts[1]);
        h.total_completions = stoi(parts[2]);
        h.last_completed = stol(parts[3]);
        h.completed_today = false;

        habits.push_back(h);
    }

    return habits;
}

// ------------------------
// Save habits to file
// ------------------------
void save_habits(const vector<CHabit>& habits) {
    ofstream out("../../data/habits.txt");

    for (const auto& h : habits) {
        out << (h.name ? h.name : "") << ","
            << h.streak << ","
            << h.total_completions << ","
            << h.last_completed << "\n";
    }
}

int main(int argc, char* argv[]) {

    if (argc < 2) {
        cout << "{\"status\":\"error\",\"message\":\"No command provided\"}";
        return 0;
    }

    string cmd = argv[1];

    // ------------------------------------------------
    // create_user
    // ------------------------------------------------
    if (cmd == "create_user") {
        if (argc < 8) {
            cout << "{\"status\":\"error\",\"message\":\"Usage: create_user name email gender age role interests\"}";
            return 0;
        }

        string name = argv[2];
        string email = argv[3];
        string gender = argv[4];
        int age = atoi(argv[5]);
        string role = argv[6];
        vector<string> ints = split(argv[7]);

        char** cint = new char*[ints.size()];
        for (size_t i = 0; i < ints.size(); i++) {
            cint[i] = strdup(ints[i].c_str());
        }

        CUser* u = create_user(name.c_str(), email.c_str(), gender.c_str(),
                               age, role.c_str(),
                               (const char**)cint, ints.size());

        save_user_data(u, "../../data/user.txt");

        cout << "{\"status\":\"success\",\"message\":\"User created\",\"user\":{\"id\":" << u->id
             << ",\"name\":\"" << u->name << "\",\"email\":\"" << u->email
             << "\",\"gender\":\"" << u->gender << "\",\"age\":" << u->age
             << ",\"role\":\"" << u->role << "\"}}";

        return 0;
    }

    // ------------------------------------------------
    // add_mood DATE SCORE NOTES
    // ------------------------------------------------
    if (cmd == "add_mood") {
        if (argc < 5) {
            cout << "{\"status\":\"error\",\"message\":\"Usage: add_mood date score notes\"}";
            return 0;
        }

        vector<CMoodEntry> moods = load_moods();

        CMoodEntry e{};
        strncpy(e.date, argv[2], sizeof(e.date)-1);
        e.score = atoi(argv[3]);
        e.notes = strdup(argv[4]);

        moods.push_back(e);
        save_moods(moods);

        cout << "{\"status\":\"success\",\"message\":\"Mood added\"}";
        return 0;
    }

    // ------------------------------------------------
    // average_mood DAYS
    // ------------------------------------------------
    if (cmd == "average_mood") {
        vector<CMoodEntry> moods = load_moods();

        if (moods.empty()) {
            cout << "{\"status\":\"error\",\"message\":\"No mood data\"}";
            return 0;
        }

        int days = atoi(argv[2]);
        int count = min((int)moods.size(), max(1, days));
        double sum = 0;

        for (int i = moods.size()-count; i < moods.size(); i++)
            sum += moods[i].score;

        double avg = sum / count;

        cout << "{\"status\":\"success\",\"average\":" << avg << "}";
        return 0;
    }

    // ------------------------------------------------
    // add_habit NAME
    // ------------------------------------------------
    if (cmd == "add_habit") {
        vector<CHabit> habits = load_habits();

        CHabit h{};
        h.name = strdup(argv[2]);
        h.streak = 0;
        h.total_completions = 0;
        h.last_completed = 0;
        h.completed_today = false;

        habits.push_back(h);
        save_habits(habits);

        cout << "{\"status\":\"success\",\"message\":\"Habit added\"}";
        return 0;
    }

    // ------------------------------------------------
    // complete_habit NAME
    // ------------------------------------------------
    if (cmd == "complete_habit") {
        string name = argv[2];
        vector<CHabit> habits = load_habits();

        time_t now = time(nullptr);
        bool found = false;

        for (auto &h : habits) {
            if (h.name && name == h.name) {
                found = true;

                if (h.last_completed == 0 || difftime(now, h.last_completed) >= 24*3600)
                    h.streak++;

                h.total_completions++;
                h.last_completed = now;
                break;
            }
        }

        save_habits(habits);

        if (!found) {
            cout << "{\"status\":\"error\",\"message\":\"Habit not found\"}";
            return 0;
        }

        cout << "{\"status\":\"success\",\"message\":\"Habit completed\"}";
        return 0;
    }

    // ------------------------------------------------
    // affirmation
    // ------------------------------------------------
    if (cmd == "affirmation") {
        const char* a = generate_affirmation();
        cout << "{\"status\":\"success\",\"affirmation\":\"" << a << "\"}";
        return 0;
    }

    // ------------------------------------------------
    // achievements
    // ------------------------------------------------
    if (cmd == "achievements") {
        void* ach = create_achievement_system();
        int count = 0;

        CAchievement* arr = check_achievements(ach, nullptr, &count);

        cout << "{\"status\":\"success\",\"achievements\":[";

        for (int i = 0; i < count; i++) {
            cout << "{\"name\":\"" << arr[i].name
                 << "\",\"description\":\"" << arr[i].description << "\"}";
            if (i < count-1) cout << ",";
        }

        cout << "]}";

        free_achievements(arr, count);
        return 0;
    }

    // DEFAULT
    cout << "{\"status\":\"error\",\"message\":\"Unknown command\"}";
    return 0;
}
