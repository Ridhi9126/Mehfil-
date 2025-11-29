#ifndef MEHFIL_CORE_H
#define MEHFIL_CORE_H

#include <string>
#include <vector>
#include <map>
#include <ctime>

// =============================
// DLL EXPORT MACRO (FINAL)
// =============================
#if defined(_WIN32) || defined(_WIN64)
    #if defined(MEHFIL_EXPORTS)
        #define MEHFIL_API __declspec(dllexport)
    #else
        #define MEHFIL_API __declspec(dllimport)
    #endif
#else
    #define MEHFIL_API
#endif

#ifdef __cplusplus
extern "C" {
#endif

// ===============================
//   C API STRUCT DEFINITIONS
// ===============================

// User (C-compatible)
typedef struct {
    int id;
    char* name;
    char* email;
    char* gender;
    int age;
    char* role;
    char** interests;
    int interests_count;
    time_t created_at;
} CUser;

// Mood Entry
typedef struct {
    char date[11];  // YYYY-MM-DD
    int score;      // 1–10
    char* notes;
} CMoodEntry;

// Habit
typedef struct {
    char* name;
    int streak;
    int total_completions;
    bool completed_today;
    time_t last_completed;
} CHabit;

// Achievement
typedef struct {
    char* name;
    char* description;
    char* badge_url;
    bool unlocked;
    time_t unlocked_at;
} CAchievement;


// ========================================
//        FUNCTION EXPORTS (DLL API)
// ========================================

// ---------- User Management ----------
MEHFIL_API CUser* create_user(const char* name, const char* email, const char* gender,
                              int age, const char* role, const char** interests, int interests_count);

MEHFIL_API void free_user(CUser* user);

// ---------- Mood Tracking ----------
MEHFIL_API void* create_mood_tracker();
MEHFIL_API void add_mood_entry(void* tracker, const char* date, int score, const char* notes);
MEHFIL_API double get_average_mood(void* tracker, int days);
MEHFIL_API CMoodEntry* get_recent_moods(void* tracker, int count);
MEHFIL_API void free_mood_entries(CMoodEntry* entries, int count);

// ---------- Habit Tracking ----------
MEHFIL_API void* create_habit_tracker();
MEHFIL_API void add_habit(void* tracker, const char* habit_name);
MEHFIL_API void complete_habit(void* tracker, const char* habit_name);
MEHFIL_API int get_total_streak(void* tracker);
MEHFIL_API CHabit* get_all_habits(void* tracker, int* count);
MEHFIL_API void free_habits(CHabit* habits, int count);

// ---------- Affirmations / Prompts ----------
MEHFIL_API const char* generate_affirmation();
MEHFIL_API const char* get_journal_prompt();
MEHFIL_API const char* get_mood_insight(int average_mood);

// ---------- Achievement System ----------
MEHFIL_API void* create_achievement_system();
MEHFIL_API CAchievement* check_achievements(void* achievement_sys, void* user_data, int* count);
MEHFIL_API int get_achievement_count(void* achievement_sys);
MEHFIL_API void free_achievements(CAchievement* arr, int count);

// ---------- Utility ----------
MEHFIL_API int calculate_streak(const char** dates, int count);
MEHFIL_API double calculate_growth_rate(const int* values, int count);
MEHFIL_API char** find_common_interests(const char** interests1, int count1,
                                        const char** interests2, int count2, int* result_count);
MEHFIL_API void free_string_array(char** array, int count);

// ---------- File Operations ----------
MEHFIL_API int save_user_data(const CUser* user, const char* filename);
MEHFIL_API CUser* load_user_data(const char* filename, int* user_count);
MEHFIL_API int export_mood_data(void* tracker, const char* filename);

#ifdef __cplusplus
}
#endif

#endif // MEHFIL_CORE_H
