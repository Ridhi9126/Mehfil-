#ifndef FILE_HANDLING_H
#define FILE_HANDLING_H

#include <string>
#include <vector>
#include <fstream>
#include <sstream>
#include "data_structures.h"

namespace MehfilFile
{

    class FileHandler
    {
    private:
        std::string base_path;

    public:
        FileHandler(const std::string &path = "./data");
        bool ensureDirectoryExists(const std::string &path);

        // User data operations
        bool saveUserData(const MehfilDS::User &user, const std::string &filename);
        std::vector<MehfilDS::User> loadUserData(const std::string &filename);

        // Mood data operations
        bool saveMoodData(const std::vector<MehfilDS::MoodEntry> &moods, const std::string &filename);
        std::vector<MehfilDS::MoodEntry> loadMoodData(const std::string &filename);

        // Habit data operations
        bool saveHabitData(const std::vector<MehfilDS::Habit> &habits, const std::string &filename);
        std::vector<MehfilDS::Habit> loadHabitData(const std::string &filename);

        // Achievement data operations
        bool saveAchievementData(const std::vector<MehfilDS::Achievement> &achievements, const std::string &filename);
        std::vector<MehfilDS::Achievement> loadAchievementData(const std::string &filename);

        // Utility functions
        std::string getCurrentTimestamp();
        std::string generateFilename(const std::string &prefix, int user_id);
    };

    class CSVExporter
    {
    public:
        static bool exportMoodDataToCSV(const std::vector<MehfilDS::MoodEntry> &moods, const std::string &filename);
        static bool exportHabitDataToCSV(const std::vector<MehfilDS::Habit> &habits, const std::string &filename);
        static bool exportUserDataToCSV(const std::vector<MehfilDS::User> &users, const std::string &filename);
    };

    class DataValidator
    {
    public:
        static bool validateEmail(const std::string &email);
        static bool validateAge(int age);
        static bool validateMoodScore(int score);
        static bool validateDate(const std::string &date);
        static bool validateHabitName(const std::string &habit_name);
    };

} // namespace MehfilFile

#endif
