// mehfil_core.cpp
// Simple, readable implementations of the C API declared in mehfil_core.h
// Style: student-friendly, easy to explain in viva.

#include "../include/mehfil_core.h"
#include <vector>
#include <string>
#include <cstring>
#include <cstdlib>
#include <ctime>
#include <fstream>
#include <sstream>
#include <algorithm>
#include <cmath>
#include <iomanip>

extern "C" {

// ---------------------------
// Internal helper types
// ---------------------------
struct MoodTracker {
    std::vector<CMoodEntry> entries;
};

struct HabitTracker {
    std::vector<CHabit> habits;
};

struct AchievementSys {
    std::vector<CAchievement> known;
};

// Simple storage path constants (adjust if you want)
static const char* DATA_USER_FILE = "../data/user.txt";
static const char* DATA_MOOD_FILE = "../data/moods.txt";
static const char* DATA_HABIT_FILE = "../data/habits.txt";
static const char* DATA_ACH_FILE  = "../data/achievements.txt";

// ---------------------------
// Small helpers
// ---------------------------
static char* duplicate_cstr(const char* s) {
    if (!s) return nullptr;
    size_t n = std::strlen(s);
    char* out = new char[n + 1];
    std::strcpy(out, s);
    return out;
}

static std::string now_date() {
    std::time_t t = std::time(nullptr);
    std::tm tm;
#if defined(_WIN32)
    localtime_s(&tm, &t);
#else
    localtime_r(&t, &tm);
#endif
    std::ostringstream ss;
    ss << std::put_time(&tm, "%Y-%m-%d");
    return ss.str();
}

// ---------------------------
// Global incremental id (simple)
// ---------------------------
static int g_next_user_id = 1;

// ---------------------------
// USER MANAGEMENT
// ---------------------------
MEHFIL_API CUser* create_user(const char* name, const char* email, const char* gender,
                              int age, const char* role, const char** interests, int interests_count) {
    CUser* user = new CUser();
    user->id = g_next_user_id++;
    user->name = duplicate_cstr(name);
    user->email = duplicate_cstr(email);
    user->gender = duplicate_cstr(gender);
    user->age = age;
    user->role = duplicate_cstr(role);

    user->interests_count = interests_count;
    if (interests_count > 0) {
        user->interests = new char*[interests_count];
        for (int i = 0; i < interests_count; ++i) {
            user->interests[i] = duplicate_cstr(interests[i]);
        }
    } else {
        user->interests = nullptr;
    }

    user->created_at = std::time(nullptr);
    return user;
}

MEHFIL_API void free_user(CUser* user) {
    if (!user) return;
    delete [] user->name;
    delete [] user->email;
    delete [] user->gender;
    delete [] user->role;
    if (user->interests) {
        for (int i = 0; i < user->interests_count; ++i) {
            delete [] user->interests[i];
        }
        delete [] user->interests;
    }
    delete user;
}

// ---------------------------
// MOOD TRACKER
// ---------------------------
MEHFIL_API void* create_mood_tracker() {
    return new MoodTracker();
}

MEHFIL_API void add_mood_entry(void* tracker, const char* date, int score, const char* notes) {
    if (!tracker) return;
    MoodTracker* t = reinterpret_cast<MoodTracker*>(tracker);
    CMoodEntry e;
    std::memset(e.date, 0, sizeof(e.date));
    std::string d = date ? date : now_date();
    std::strncpy(e.date, d.c_str(), sizeof(e.date)-1);
    e.score = score;
    e.notes = duplicate_cstr(notes ? notes : "");
    t->entries.push_back(e);

    // Append to file for persistent record (simple append)
    std::ofstream ofs(DATA_MOOD_FILE, std::ios::app);
    if (ofs) {
        ofs << e.date << "," << e.score << ",\"" << (notes ? notes : "") << "\"\n";
    }
}

MEHFIL_API double get_average_mood(void* tracker, int days) {
    if (!tracker) return 0.0;
    MoodTracker* t = reinterpret_cast<MoodTracker*>(tracker);
    if (t->entries.empty()) return 0.0;

    // For simplicity, average last 'days' entries (not calendar days)
    int count = std::min((int)t->entries.size(), std::max(1, days));
    double sum = 0;
    for (int i = (int)t->entries.size() - count; i < (int)t->entries.size(); ++i) {
        sum += t->entries[i].score;
    }
    return sum / count;
}

MEHFIL_API CMoodEntry* get_recent_moods(void* tracker, int count) {
    if (!tracker || count <= 0) return nullptr;
    MoodTracker* t = reinterpret_cast<MoodTracker*>(tracker);
    int n = (int)t->entries.size();
    if (n == 0) return nullptr;

    int take = std::min(count, n);
    CMoodEntry* arr = new CMoodEntry[take];
    for (int i = 0; i < take; ++i) {
        arr[i] = t->entries[n - take + i];
    }
    return arr;
}

MEHFIL_API void free_mood_entries(CMoodEntry* entries, int count) {
    if (!entries) return;
    // Free notes inside each CMoodEntry
    for (int i = 0; i < count; ++i) {
        delete [] entries[i].notes;
    }
    delete [] entries;
}

// ---------------------------
// HABIT TRACKER
// ---------------------------
MEHFIL_API void* create_habit_tracker() {
    return new HabitTracker();
}

MEHFIL_API void add_habit(void* tracker, const char* habit_name) {
    if (!tracker) return;
    HabitTracker* t = reinterpret_cast<HabitTracker*>(tracker);
    CHabit h;
    h.name = duplicate_cstr(habit_name ? habit_name : "");
    h.streak = 0;
    h.total_completions = 0;
    h.completed_today = false;
    h.last_completed = 0;
    t->habits.push_back(h);

    // Append habit to file
    std::ofstream ofs(DATA_HABIT_FILE, std::ios::app);
    if (ofs) {
        ofs << (habit_name ? habit_name : "") << "\n";
    }
}

MEHFIL_API void complete_habit(void* tracker, const char* habit_name) {
    if (!tracker) return;
    HabitTracker* t = reinterpret_cast<HabitTracker*>(tracker);
    time_t now = std::time(nullptr);
    for (auto &h : t->habits) {
        if (h.name && std::strcmp(h.name, habit_name ? habit_name : "") == 0) {
            // Very simple streak logic: if last_completed is zero or more than 24h, increment.
            double diff = difftime(now, h.last_completed);
            if (h.last_completed == 0 || diff >= 24*60*60) {
                h.streak += 1;
            }
            h.total_completions += 1;
            h.completed_today = true;
            h.last_completed = now;
            break;
        }
    }
}

MEHFIL_API int get_total_streak(void* tracker) {
    if (!tracker) return 0;
    HabitTracker* t = reinterpret_cast<HabitTracker*>(tracker);
    int best = 0;
    for (auto &h : t->habits) best = std::max(best, h.streak);
    return best;
}

MEHFIL_API CHabit* get_all_habits(void* tracker, int* count) {
    if (!tracker || !count) return nullptr;
    HabitTracker* t = reinterpret_cast<HabitTracker*>(tracker);
    int n = (int)t->habits.size();
    if (n == 0) {
        *count = 0;
        return nullptr;
    }
    CHabit* arr = new CHabit[n];
    for (int i = 0; i < n; ++i) {
        arr[i] = t->habits[i];
        // duplicate strings for safety - caller will free
        arr[i].name = duplicate_cstr(t->habits[i].name);
    }
    *count = n;
    return arr;
}

MEHFIL_API void free_habits(CHabit* habits, int count) {
    if (!habits) return;
    for (int i = 0; i < count; ++i) {
        delete [] habits[i].name;
    }
    delete [] habits;
}

// ---------------------------
// AFFIRMATIONS / PROMPTS
// ---------------------------
static const char* AFFS[] = {
    "You are capable of great things.",
    "Small progress is still progress.",
    "Focus on what you can control today."
};
static const char* PROMPTS[] = {
    "Write 3 things you are grateful for.",
    "What made you smile today?",
    "Describe one thing you want to improve tomorrow."
};

MEHFIL_API const char* generate_affirmation() {
    static int idx = 0;
    const char* out = AFFS[idx % (sizeof(AFFS)/sizeof(AFFS[0]))];
    idx++;
    return out;
}

MEHFIL_API const char* get_journal_prompt() {
    static int idx = 0;
    const char* out = PROMPTS[idx % (sizeof(PROMPTS)/sizeof(PROMPTS[0]))];
    idx++;
    return out;
}

MEHFIL_API const char* get_mood_insight(int average_mood) {
    if (average_mood >= 8) return "You're doing great — keep it up!";
    if (average_mood >= 5) return "Some ups and downs — stay consistent.";
    return "Consider reaching out to someone — low mood detected.";
}

// ---------------------------
// ACHIEVEMENTS
// ---------------------------
MEHFIL_API void* create_achievement_system() {
    AchievementSys* s = new AchievementSys();
    // Seed with empty list (we create on demand)
    return s;
}

// We will create a few simple rules (basic achievement set)
MEHFIL_API CAchievement* check_achievements(void* achievement_sys, void* user_data, int* count) {
    if (!achievement_sys || !count) return nullptr;
    AchievementSys* sys = reinterpret_cast<AchievementSys*>(achievement_sys);

    std::vector<CAchievement> results;

    // Basic rules: read files and evaluate small checks
    // 1) Mood Master: average of last 3 moods > 7
    {
        std::ifstream ifs(DATA_MOOD_FILE);
        std::string line;
        std::vector<int> scores;
        while (std::getline(ifs, line)) {
            if (line.empty()) continue;
            std::istringstream ss(line);
            std::string date, scoreStr, notes;
            if (!std::getline(ss, date, ',')) continue;
            if (!std::getline(ss, scoreStr, ',')) continue;
            int sc = std::stoi(scoreStr);
            scores.push_back(sc);
        }
        int n = (int)scores.size();
        if (n >= 1) {
            int take = std::min(3, n);
            double sum = 0;
            for (int i = n - take; i < n; ++i) sum += scores[i];
            double avg = sum / take;
            if (avg > 7.0) {
                CAchievement a;
                a.name = duplicate_cstr("Mood Master");
                a.description = duplicate_cstr("High recent average mood");
                a.badge_url = duplicate_cstr("");
                a.unlocked = true;
                a.unlocked_at = std::time(nullptr);
                results.push_back(a);
            }
        }
    }

    // 2) Habit Starter: at least one habit exists in file
    {
        std::ifstream ifs(DATA_HABIT_FILE);
        std::string line;
        if (std::getline(ifs, line)) {
            if (!line.empty()) {
                CAchievement a;
                a.name = duplicate_cstr("Habit Starter");
                a.description = duplicate_cstr("Added your first habit");
                a.badge_url = duplicate_cstr("");
                a.unlocked = true;
                a.unlocked_at = std::time(nullptr);
                results.push_back(a);
            }
        }
    }

    // 3) Daily Logger: at least 3 mood entries
    {
        std::ifstream ifs(DATA_MOOD_FILE);
        int lines = 0;
        std::string line;
        while (std::getline(ifs, line)) if (!line.empty()) ++lines;
        if (lines >= 3) {
            CAchievement a;
            a.name = duplicate_cstr("Daily Logger");
            a.description = duplicate_cstr("Logged mood multiple times");
            a.badge_url = duplicate_cstr("");
            a.unlocked = true;
            a.unlocked_at = std::time(nullptr);
            results.push_back(a);
        }
    }

    // Convert to C array
    int m = (int)results.size();
    if (m == 0) {
        *count = 0;
        return nullptr;
    }

    CAchievement* arr = new CAchievement[m];
    for (int i = 0; i < m; ++i) {
        arr[i] = results[i];
    }
    *count = m;
    return arr;
}

MEHFIL_API int get_achievement_count(void* achievement_sys) {
    // We don't maintain a persistent list of achievements; derive by reading files.
    // For simplicity, run check_achievements quickly (without returning array).
    int cnt = 0;
    int dummy = 0;
    CAchievement* arr = check_achievements(achievement_sys, nullptr, &dummy);
    if (arr) {
        cnt = dummy;
        for (int i = 0; i < dummy; ++i) {
            delete [] arr[i].name;
            delete [] arr[i].description;
            delete [] arr[i].badge_url;
        }
        delete [] arr;
    }
    return cnt;
}

MEHFIL_API void free_achievements(CAchievement* arr, int count) {
    if (!arr) return;
    for (int i = 0; i < count; ++i) {
        delete [] arr[i].name;
        delete [] arr[i].description;
        delete [] arr[i].badge_url;
    }
    delete [] arr;
}

// ---------------------------
// UTILITIES
// ---------------------------
MEHFIL_API int calculate_streak(const char** dates, int count) {
    // Very simple: return count (because we don't parse dates deeply here)
    return count;
}

MEHFIL_API double calculate_growth_rate(const int* values, int count) {
    if (!values || count < 2) return 0.0;
    // simple slope: (last - first)/first
    double first = (double)values[0];
    double last = (double)values[count-1];
    if (first == 0.0) return 0.0;
    return (last - first) / first;
}

MEHFIL_API char** find_common_interests(const char** interests1, int count1,
                                        const char** interests2, int count2, int* result_count) {
    std::vector<std::string> common;
    for (int i = 0; i < count1; ++i) {
        for (int j = 0; j < count2; ++j) {
            if (std::strcmp(interests1[i], interests2[j]) == 0) {
                common.push_back(interests1[i]);
            }
        }
    }
    if (common.empty()) {
        *result_count = 0;
        return nullptr;
    }
    char** arr = new char*[common.size()];
    for (size_t i = 0; i < common.size(); ++i) {
        arr[i] = duplicate_cstr(common[i].c_str());
    }
    *result_count = (int)common.size();
    return arr;
}

MEHFIL_API void free_string_array(char** array, int count) {
    if (!array) return;
    for (int i = 0; i < count; ++i) delete [] array[i];
    delete [] array;
}

// ---------------------------
// FILE OPERATIONS (very simple)
// ---------------------------
MEHFIL_API int save_user_data(const CUser* user, const char* filename) {
    if (!user || !filename) return 0;
    std::ofstream ofs(filename);
    if (!ofs) return 0;
    ofs << user->id << "\n";
    ofs << (user->name ? user->name : "") << "\n";
    ofs << (user->email ? user->email : "") << "\n";
    ofs << (user->gender ? user->gender : "") << "\n";
    ofs << user->age << "\n";
    ofs << (user->role ? user->role : "") << "\n";
    ofs << user->interests_count << "\n";
    for (int i = 0; i < user->interests_count; ++i) {
        ofs << (user->interests && user->interests[i] ? user->interests[i] : "") << "\n";
    }
    ofs << user->created_at << "\n";
    return 1;
}

MEHFIL_API CUser* load_user_data(const char* filename, int* user_count) {
    if (!filename || !user_count) return nullptr;
    std::ifstream ifs(filename);
    if (!ifs) {
        *user_count = 0;
        return nullptr;
    }
    // For simplicity, load up to one user
    int id = 0;
    if (!(ifs >> id)) { *user_count = 0; return nullptr; }
    std::string tmp;
    std::getline(ifs, tmp); // rest of line
    std::string name, email, gender, role;
    std::getline(ifs, name);
    std::getline(ifs, email);
    std::getline(ifs, gender);
    int age = 0;
    ifs >> age;
    std::getline(ifs, tmp); // rest
    std::getline(ifs, role);
    int interests_count = 0;
    ifs >> interests_count;
    std::getline(ifs, tmp);
    std::vector<std::string> interests;
    for (int i = 0; i < interests_count; ++i) {
        std::string s;
        std::getline(ifs, s);
        interests.push_back(s);
    }
    long created = 0;
    ifs >> created;

    CUser* user = new CUser();
    user->id = id;
    user->name = duplicate_cstr(name.c_str());
    user->email = duplicate_cstr(email.c_str());
    user->gender = duplicate_cstr(gender.c_str());
    user->age = age;
    user->role = duplicate_cstr(role.c_str());
    user->interests_count = interests_count;
    if (interests_count > 0) {
        user->interests = new char*[interests_count];
        for (int i = 0; i < interests_count; ++i) user->interests[i] = duplicate_cstr(interests[i].c_str());
    } else user->interests = nullptr;
    user->created_at = created;
    *user_count = 1;
    return user;
}

MEHFIL_API int export_mood_data(void* tracker, const char* filename) {
    if (!filename) return 0;
    std::ofstream ofs(filename);
    if (!ofs) return 0;
    if (tracker) {
        MoodTracker* t = reinterpret_cast<MoodTracker*>(tracker);
        for (const auto &e : t->entries) {
            ofs << e.date << "," << e.score << ",\"" << (e.notes ? e.notes : "") << "\"\n";
        }
    } else {
        // If no tracker passed, export from file (simple copy)
        std::ifstream ifs(DATA_MOOD_FILE);
        ofs << ifs.rdbuf();
    }
    return 1;
}

} // extern "C"
