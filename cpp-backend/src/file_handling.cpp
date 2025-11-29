#include "file_handling.h"
#include <iostream>
#include <filesystem>
#include <ctime>
#include <iomanip>
#include <algorithm>

namespace MehfilFile {

FileHandler::FileHandler(const std::string& path) : base_path(path) {
    ensureDirectoryExists(base_path);
    ensureDirectoryExists(base_path + "/users");
    ensureDirectoryExists(base_path + "/moods");
    ensureDirectoryExists(base_path + "/habits");
    ensureDirectoryExists(base_path + "/achievements");
}

bool FileHandler::ensureDirectoryExists(const std::string& path) {
    try {
        if (!std::filesystem::exists(path)) {
            return std::filesystem::create_directories(path);
        }
        return true;
    } catch (const std::exception& e) {
        std::cerr << "Error creating directory: " << e.what() << std::endl;
        return false;
    }
}

bool FileHandler::saveUserData(const MehfilDS::User& user, const std::string& filename) {
    try {
        std::string full_path = base_path + "/users/" + filename;
        std::ofstream file(full_path);
        
        if (!file.is_open()) {
            return false;
        }
        
        file << user.id << "," << user.name << "," << user.email << ","
             << user.gender << "," << user.age << "," << user.role << ","
             << user.created_at << "\n";
        
        // Save interests
        for (const auto& interest : user.interests) {
            file << interest << ",";
        }
        file << "\n";
        
        file.close();
        return true;
        
    } catch (const std::exception& e) {
        std::cerr << "Error saving user data: " << e.what() << std::endl;
        return false;
    }
}

std::vector<MehfilDS::User> FileHandler::loadUserData(const std::string& filename) {
    std::vector<MehfilDS::User> users;
    
    try {
        std::string full_path = base_path + "/users/" + filename;
        std::ifstream file(full_path);
        
        if (!file.is_open()) {
            return users;
        }
        
        std::string line;
        while (std::getline(file, line)) {
            if (line.empty()) continue;
            
            std::stringstream ss(line);
            std::string token;
            std::vector<std::string> tokens;
            
            while (std::getline(ss, token, ',')) {
                tokens.push_back(token);
            }
            
            if (tokens.size() >= 7) {
                MehfilDS::User user;
                user.id = std::stoi(tokens[0]);
                user.name = tokens[1];
                user.email = tokens[2];
                user.gender = tokens[3];
                user.age = std::stoi(tokens[4]);
                user.role = tokens[5];
                user.created_at = std::stol(tokens[6]);
                
                // Read interests from next line
                if (std::getline(file, line)) {
                    std::stringstream interest_ss(line);
                    std::string interest;
                    while (std::getline(interest_ss, interest, ',')) {
                        if (!interest.empty()) {
                            user.interests.push_back(interest);
                        }
                    }
                }
                
                users.push_back(user);
            }
        }
        
        file.close();
        
    } catch (const std::exception& e) {
        std::cerr << "Error loading user data: " << e.what() << std::endl;
    }
    
    return users;
}

bool FileHandler::saveMoodData(const std::vector<MehfilDS::MoodEntry>& moods, const std::string& filename) {
    try {
        std::string full_path = base_path + "/moods/" + filename;
        std::ofstream file(full_path);
        
        if (!file.is_open()) {
            return false;
        }
        
        // Write header
        file << "date,score,notes\n";
        
        for (const auto& mood : moods) {
            file << mood.date << "," << mood.score << "," << mood.notes << "\n";
        }
        
        file.close();
        return true;
        
    } catch (const std::exception& e) {
        std::cerr << "Error saving mood data: " << e.what() << std::endl;
        return false;
    }
}

std::vector<MehfilDS::MoodEntry> FileHandler::loadMoodData(const std::string& filename) {
    std::vector<MehfilDS::MoodEntry> moods;
    
    try {
        std::string full_path = base_path + "/moods/" + filename;
        std::ifstream file(full_path);
        
        if (!file.is_open()) {
            return moods;
        }
        
        std::string line;
        bool first_line = true;
        
        while (std::getline(file, line)) {
            if (line.empty() || first_line) {
                first_line = false;
                continue;
            }
            
            std::stringstream ss(line);
            std::string token;
            std::vector<std::string> tokens;
            
            while (std::getline(ss, token, ',')) {
                tokens.push_back(token);
            }
            
            if (tokens.size() >= 3) {
                MehfilDS::MoodEntry mood;
                mood.date = tokens[0];
                mood.score = std::stoi(tokens[1]);
                mood.notes = tokens[2];
                moods.push_back(mood);
            }
        }
        
        file.close();
        
    } catch (const std::exception& e) {
        std::cerr << "Error loading mood data: " << e.what() << std::endl;
    }
    
    return moods;
}

// Similar implementations for habit and achievement data operations...

std::string FileHandler::getCurrentTimestamp() {
    auto now = std::time(nullptr);
    auto tm = *std::localtime(&now);
    std::ostringstream oss;
    oss << std::put_time(&tm, "%Y-%m-%d %H:%M:%S");
    return oss.str();
}

std::string FileHandler::generateFilename(const std::string& prefix, int user_id) {
    auto now = std::time(nullptr);
    auto tm = *std::localtime(&now);
    std::ostringstream oss;
    oss << prefix << "_" << user_id << "_" << std::put_time(&tm, "%Y%m%d_%H%M%S") << ".dat";
    return oss.str();
}

// CSVExporter implementations
bool CSVExporter::exportMoodDataToCSV(const std::vector<MehfilDS::MoodEntry>& moods, const std::string& filename) {
    try {
        std::ofstream file(filename);
        
        if (!file.is_open()) {
            return false;
        }
        
        file << "Date,Score,Notes\n";
        
        for (const auto& mood : moods) {
            file << "\"" << mood.date << "\","
                 << mood.score << ","
                 << "\"" << mood.notes << "\"\n";
        }
        
        file.close();
        return true;
        
    } catch (const std::exception& e) {
        std::cerr << "Error exporting mood data to CSV: " << e.what() << std::endl;
        return false;
    }
}

// DataValidator implementations
bool DataValidator::validateEmail(const std::string& email) {
    // Simple email validation
    return email.find('@') != std::string::npos && 
           email.find('.') != std::string::npos &&
           email.length() > 5;
}

bool DataValidator::validateAge(int age) {
    return age >= 13 && age <= 120;
}

bool DataValidator::validateMoodScore(int score) {
    return score >= 1 && score <= 10;
}

bool DataValidator::validateDate(const std::string& date) {
    // Simple date validation (YYYY-MM-DD)
    if (date.length() != 10) return false;
    if (date[4] != '-' || date[7] != '-') return false;
    
    try {
        int year = std::stoi(date.substr(0, 4));
        int month = std::stoi(date.substr(5, 2));
        int day = std::stoi(date.substr(8, 2));
        
        return year >= 2020 && year <= 2030 &&
               month >= 1 && month <= 12 &&
               day >= 1 && day <= 31;
    } catch (...) {
        return false;
    }
}

} // namespace MehfilFile