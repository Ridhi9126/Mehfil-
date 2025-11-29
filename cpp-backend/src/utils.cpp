#include "data_structures.h"
#include <random>
#include <sstream>
#include <iomanip>
#include <ctime>
#include <algorithm>   // ⭐ REQUIRED for std::transform
#include <cctype>      // for std::tolower
#include <cmath>       // ⭐ REQUIRED for std::sqrt
#include <stdexcept>   // for std::invalid_argument
#include <vector>

namespace MehfilUtils {

class StringUtils {
public:
    static std::string toLowerCase(const std::string& str) {
        std::string result = str;
        std::transform(result.begin(), result.end(), result.begin(), ::tolower);
        return result;
    }
    
    static std::string trim(const std::string& str) {
        size_t start = str.find_first_not_of(" \t\n\r");
        size_t end = str.find_last_not_of(" \t\n\r");
        
        if (start == std::string::npos) {
            return "";
        }
        
        return str.substr(start, end - start + 1);
    }
    
    static std::vector<std::string> split(const std::string& str, char delimiter) {
        std::vector<std::string> tokens;
        std::stringstream ss(str);
        std::string token;
        
        while (std::getline(ss, token, delimiter)) {
            if (!token.empty()) {
                tokens.push_back(trim(token));
            }
        }
        
        return tokens;
    }
    
    static bool contains(const std::string& str, const std::string& substring) {
        return str.find(substring) != std::string::npos;
    }
    
    static std::string join(const std::vector<std::string>& strings, const std::string& delimiter) {
        std::string result;
        
        for (size_t i = 0; i < strings.size(); ++i) {
            if (i > 0) {
                result += delimiter;
            }
            result += strings[i];
        }
        
        return result;
    }
};

class DateUtils {
public:
    static std::string getCurrentDate() {
        auto now = std::time(nullptr);
        auto tm = *std::localtime(&now);
        std::ostringstream oss;
        oss << std::put_time(&tm, "%Y-%m-%d");
        return oss.str();
    }
    
    static std::string getCurrentDateTime() {
        auto now = std::time(nullptr);
        auto tm = *std::localtime(&now);
        std::ostringstream oss;
        oss << std::put_time(&tm, "%Y-%m-%d %H:%M:%S");
        return oss.str();
    }
    
    static int getDaysDifference(const std::string& date1, const std::string& date2) {
        try {
            std::tm tm1 = {}, tm2 = {};
            std::istringstream ss1(date1), ss2(date2);
            
            ss1 >> std::get_time(&tm1, "%Y-%m-%d");
            ss2 >> std::get_time(&tm2, "%Y-%m-%d");
            
            if (ss1.fail() || ss2.fail()) {
                return -1;
            }
            
            auto time1 = std::mktime(&tm1);
            auto time2 = std::mktime(&tm2);
            
            double difference = std::difftime(time2, time1);
            return static_cast<int>(difference / (60 * 60 * 24));
            
        } catch (...) {
            return -1;
        }
    }
    
    static bool isDateInRange(const std::string& date, const std::string& start_date, const std::string& end_date) {
        int diff_start = getDaysDifference(start_date, date);
        int diff_end = getDaysDifference(date, end_date);
        
        return diff_start >= 0 && diff_end >= 0;
    }
};

class RandomUtils {
private:
    static std::mt19937& getGenerator() {
        static std::random_device rd;
        static std::mt19937 gen(rd());
        return gen;
    }
    
public:
    static int getRandomInt(int min, int max) {
        std::uniform_int_distribution<> dis(min, max);
        return dis(getGenerator());
    }
    
    static double getRandomDouble(double min, double max) {
        std::uniform_real_distribution<> dis(min, max);
        return dis(getGenerator());
    }
    
    static bool getRandomBool(double probability = 0.5) {
        std::bernoulli_distribution dis(probability);
        return dis(getGenerator());
    }
    
    template<typename T>
    static const T& getRandomElement(const std::vector<T>& elements) {
        if (elements.empty()) {
            throw std::invalid_argument("Cannot get random element from empty vector");
        }
        
        std::uniform_int_distribution<> dis(0, elements.size() - 1);
        return elements[dis(getGenerator())];
    }
};

class ValidationUtils {
public:
    static bool isValidEmail(const std::string& email) {
        size_t at_pos = email.find('@');
        size_t dot_pos = email.find('.', at_pos);
        
        return at_pos != std::string::npos && 
               dot_pos != std::string::npos &&
               at_pos > 0 &&
               dot_pos > at_pos + 1 &&
               dot_pos < email.length() - 1;
    }
    
    static bool isValidName(const std::string& name) {
        if (name.empty() || name.length() > 50) {
            return false;
        }
        
        for (char c : name) {
            if (!std::isalpha(c) && c != ' ' && c != '-' && c != '\'' && c != '.') {
                return false;
            }
        }
        
        return true;
    }
    
    static bool isValidAge(int age) {
        return age >= 13 && age <= 120;
    }
    
    static bool isValidInterest(const std::string& interest) {
        return !interest.empty() && interest.length() <= 30 &&
               interest.find(',') == std::string::npos;
    }
    
    static bool isValidMoodScore(int score) {
        return score >= 1 && score <= 10;
    }
    
    static bool isValidHabitName(const std::string& habit_name) {
        return !habit_name.empty() && habit_name.length() <= 50 &&
               habit_name.find(',') == std::string::npos;
    }
};

class MathUtils {
public:
    static double calculateAverage(const std::vector<int>& values) {
        if (values.empty()) return 0.0;
        
        double sum = 0.0;
        for (int value : values) {
            sum += value;
        }
        
        return sum / values.size();
    }
    
    static double calculateStandardDeviation(const std::vector<int>& values) {
        if (values.size() < 2) return 0.0;
        
        double mean = calculateAverage(values);
        double sum_squared_diff = 0.0;
        
        for (int value : values) {
            double diff = value - mean;
            sum_squared_diff += diff * diff;
        }
        
        return std::sqrt(sum_squared_diff / values.size());
    }
    
    static double calculateCorrelation(const std::vector<int>& x, const std::vector<int>& y) {
        if (x.size() != y.size() || x.size() < 2) {
            return 0.0;
        }
        
        double mean_x = calculateAverage(x);
        double mean_y = calculateAverage(y);
        
        double numerator = 0.0;
        double denominator_x = 0.0;
        double denominator_y = 0.0;
        
        for (size_t i = 0; i < x.size(); ++i) {
            double diff_x = x[i] - mean_x;
            double diff_y = y[i] - mean_y;
            
            numerator += diff_x * diff_y;
            denominator_x += diff_x * diff_x;
            denominator_y += diff_y * diff_y;
        }
        
        if (denominator_x == 0.0 || denominator_y == 0.0) {
            return 0.0;
        }
        
        return numerator / std::sqrt(denominator_x * denominator_y);
    }
    
    static int calculatePercentile(const std::vector<int>& values, int value) {
        if (values.empty()) return 0;
        
        int count_below = 0;
        for (int v : values) {
            if (v < value) {
                count_below++;
            }
        }
        
        return static_cast<int>((static_cast<double>(count_below) / values.size()) * 100);
    }
};

} // namespace MehfilUtils
