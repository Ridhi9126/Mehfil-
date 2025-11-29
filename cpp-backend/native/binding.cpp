// binding.cpp
#include <napi.h>
#include <string>
#include <vector>
#include <map>
#include <mutex>
#include <sstream>
#include "../include/mehfil_core.h"  // adjust path if your include folder differs

// NOTE: mehfil_core.h declares CUser and create_user(...) etc.

using namespace Napi;

static std::mutex g_users_mutex;
static std::map<std::string, CUser*> g_users;
static unsigned long long g_next_id = 1;

// Helper: convert CUser* -> Napi::Object
Napi::Object CUserToNapiObject(Napi::Env env, CUser* u, const std::string& id) {
    Napi::Object obj = Napi::Object::New(env);
    obj.Set("id", id);
    obj.Set("name", u->name ? Napi::String::New(env, u->name) : env.Null());
    obj.Set("email", u->email ? Napi::String::New(env, u->email) : env.Null());
    obj.Set("gender", u->gender ? Napi::String::New(env, u->gender) : env.Null());
    obj.Set("age", u->age);
    obj.Set("role", u->role ? Napi::String::New(env, u->role) : env.Null());
    obj.Set("created_at", (double)u->created_at);

    Napi::Array interests = Napi::Array::New(env, u->interests_count);
    for (int i = 0; i < u->interests_count; ++i) {
        interests.Set(i, u->interests[i] ? Napi::String::New(env, u->interests[i]) : env.Null());
    }
    obj.Set("interests", interests);

    return obj;
}

// createUser(name, email, gender, age, role, interestsArray)
Napi::Value CreateUserWrapped(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();

    if (info.Length() < 6) {
        Napi::TypeError::New(env, "createUser expects 6 args").ThrowAsJavaScriptException();
        return env.Null();
    }

    std::string name = info[0].As<Napi::String>().Utf8Value();
    std::string email = info[1].As<Napi::String>().Utf8Value();
    std::string gender = info[2].As<Napi::String>().Utf8Value();
    int age = info[3].As<Napi::Number>().Int32Value();
    std::string role = info[4].As<Napi::String>().Utf8Value();

    if (!info[5].IsArray()) {
        Napi::TypeError::New(env, "interests must be an array").ThrowAsJavaScriptException();
        return env.Null();
    }

    Napi::Array arr = info[5].As<Napi::Array>();
    uint32_t len = arr.Length();

    // Keep C++ strings alive until we call create_user (create_user duplicates strings with strdup)
    std::vector<std::string> interestStrings;
    interestStrings.reserve(len);
    std::vector<const char*> interestPtrs;
    interestPtrs.reserve(len);

    for (uint32_t i = 0; i < len; ++i) {
        Napi::Value v = arr.Get(i);
        std::string s = v.IsString() ? v.As<Napi::String>().Utf8Value() : "";
        interestStrings.push_back(s);
    }
    for (auto &s : interestStrings) interestPtrs.push_back(s.c_str());

    // call underlying C API
    CUser* u = create_user(name.c_str(), email.c_str(), gender.c_str(), age, role.c_str(),
                           (const char**) (interestPtrs.empty() ? nullptr : interestPtrs.data()), (int)interestPtrs.size());

    if (!u) {
        return env.Null();
    }

    std::lock_guard<std::mutex> lock(g_users_mutex);
    // create a simple numeric id
    std::ostringstream ss;
    ss << "u" << g_next_id++;
    std::string id = ss.str();
    g_users[id] = u;

    Napi::Object result = CUserToNapiObject(env, u, id);
    return result;
}

// getUserByEmail(email)
Napi::Value GetUserByEmailWrapped(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();

    if (info.Length() < 1) {
        Napi::TypeError::New(env, "getUserByEmail expects 1 arg").ThrowAsJavaScriptException();
        return env.Null();
    }
    std::string email = info[0].As<Napi::String>().Utf8Value();

    std::lock_guard<std::mutex> lock(g_users_mutex);
    for (auto &p : g_users) {
        CUser* u = p.second;
        if (u && u->email && email == std::string(u->email)) {
            return CUserToNapiObject(env, u, p.first);
        }
    }
    return env.Null();
}

// getUserById(id)
Napi::Value GetUserByIdWrapped(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();
    if (info.Length() < 1) {
        Napi::TypeError::New(env, "getUserById expects 1 arg").ThrowAsJavaScriptException();
        return env.Null();
    }
    std::string id = info[0].As<Napi::String>().Utf8Value();

    std::lock_guard<std::mutex> lock(g_users_mutex);
    auto it = g_users.find(id);
    if (it == g_users.end()) return env.Null();
    return CUserToNapiObject(env, it->second, id);
}

// deleteUser(id)
Napi::Value DeleteUserWrapped(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();
    if (info.Length() < 1) {
        Napi::TypeError::New(env, "deleteUser expects 1 arg").ThrowAsJavaScriptException();
        return env.Null();
    }
    std::string id = info[0].As<Napi::String>().Utf8Value();

    std::lock_guard<std::mutex> lock(g_users_mutex);
    auto it = g_users.find(id);
    if (it == g_users.end()) {
        return Napi::Boolean::New(env, false);
    }

    // Free the CUser memory properly using C API free_user if available
    // If you have free_user(CUser*) implemented, use that. Otherwise free manually.
    #ifdef free_user
        free_user(it->second);
    #else
        // best-effort: try to free allocated memory (mirror create_user's strdup/new behaviour)
        CUser* u = it->second;
        if (u) {
            if (u->name) free(u->name);
            if (u->email) free(u->email);
            if (u->gender) free(u->gender);
            if (u->role) free(u->role);
            if (u->interests) {
                for (int i = 0; i < u->interests_count; ++i) if (u->interests[i]) free(u->interests[i]);
                delete [] u->interests;
            }
            delete u;
        }
    #endif

    g_users.erase(it);
    return Napi::Boolean::New(env, true);
}

// listUsers()
Napi::Value ListUsersWrapped(const Napi::CallbackInfo& info) {
    Napi::Env env = info.Env();
    Napi::Array arr = Napi::Array::New(env, g_users.size());
    std::lock_guard<std::mutex> lock(g_users_mutex);
    uint32_t idx = 0;
    for (auto &p : g_users) {
        arr.Set(idx++, CUserToNapiObject(env, p.second, p.first));
    }
    return arr;
}

Napi::Object Init(Napi::Env env, Napi::Object exports) {
    exports.Set("createUser", Napi::Function::New(env, CreateUserWrapped));
    exports.Set("getUserByEmail", Napi::Function::New(env, GetUserByEmailWrapped));
    exports.Set("getUserById", Napi::Function::New(env, GetUserByIdWrapped));
    exports.Set("deleteUser", Napi::Function::New(env, DeleteUserWrapped));
    exports.Set("listUsers", Napi::Function::New(env, ListUsersWrapped));
    return exports;
}

NODE_API_MODULE(mehfil_addon, Init)
