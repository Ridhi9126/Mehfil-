import { body, validationResult } from "express-validator";

/**
 * Helper: sends validation errors in clean format
 */
function sendValidationErrors(req, res, next) {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            error: "Validation failed",
            details: errors.array().map(e => ({
                field: e.param,
                message: e.msg
            }))
        });
    }
    next();
}

/* ============================================================
   SIGNUP VALIDATION
   ============================================================ */
export const validateSignup = [
    body("name")
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage("Name must be between 2 and 50 characters")
        .matches(/^[a-zA-Z\s\-'.]+$/)
        .withMessage("Name can only contain letters, spaces, hyphens, apostrophes and periods"),

    body("email")
        .isEmail()
        .normalizeEmail()
        .withMessage("Please provide a valid email address"),

    body("gender")
        .isIn(["male", "female", "other"])
        .withMessage("Gender must be male, female, or other"),

    body("age")
        .isInt({ min: 13, max: 120 })
        .withMessage("Age must be between 13 and 120"),

    body("role")
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage("Role/Goals must be between 2 and 50 characters"),

    body("interests")
        .isArray({ min: 1, max: 10 })
        .withMessage("Please select between 1 and 10 interests"),

    body("interests.*")
        .trim()
        .isLength({ min: 2, max: 30 })
        .withMessage("Each interest must be between 2 and 30 characters"),

    body("password")
        .isLength({ min: 6 })
        .withMessage("Password must be at least 6 characters long")
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
        .withMessage("Password must contain at least one lowercase letter, one uppercase letter, and one number"),

    sendValidationErrors
];

/* ============================================================
   LOGIN VALIDATION
   ============================================================ */
export const validateLogin = [
    body("email")
        .isEmail()
        .normalizeEmail()
        .withMessage("Please provide a valid email address"),

    body("password")
        .notEmpty()
        .withMessage("Password is required"),

    sendValidationErrors
];

/* ============================================================
   MOOD ENTRY VALIDATION
   ============================================================ */
export const validateMoodEntry = [
    body("score")
        .isInt({ min: 1, max: 10 })
        .withMessage("Mood score must be between 1 and 10"),

    body("date")
        .optional()
        .isISO8601()
        .withMessage("Date must be in valid format (YYYY-MM-DD)"),

    body("notes")
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage("Notes cannot exceed 500 characters"),

    sendValidationErrors
];

/* ============================================================
   HABIT VALIDATION
   ============================================================ */
export const validateHabit = [
    body("habitName")
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage("Habit name must be between 2 and 50 characters")
        .matches(/^[a-zA-Z0-9\s\-_]+$/)
        .withMessage("Habit name can only contain letters, numbers, spaces, hyphens, and underscores"),

    sendValidationErrors
];

/* ============================================================
   PROFILE UPDATE VALIDATION
   ============================================================ */
export const validateProfileUpdate = [
    body("name")
        .optional()
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage("Name must be between 2 and 50 characters"),

    body("age")
        .optional()
        .isInt({ min: 13, max: 120 })
        .withMessage("Age must be between 13 and 120"),

    body("interests")
        .optional()
        .isArray({ min: 1, max: 10 })
        .withMessage("Please select between 1 and 10 interests"),

    body("interests.*")
        .optional()
        .trim()
        .isLength({ min: 2, max: 30 })
        .withMessage("Each interest must be between 2 and 30 characters"),

    sendValidationErrors
];
