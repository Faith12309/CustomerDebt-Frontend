// Same rules as the API: 8+ characters, upper, lower, number, special character.
export const getPasswordRules = (password = "") => [
    { label: "At least 8 characters", ok: password.length >= 8 },
    { label: "One uppercase letter (A-Z)", ok: /[A-Z]/.test(password) },
    { label: "One lowercase letter (a-z)", ok: /[a-z]/.test(password) },
    { label: "One number (0-9)", ok: /\d/.test(password) },
    { label: "One special character (!@#$%^&*)", ok: /[^A-Za-z0-9]/.test(password) },
];

export const isPasswordStrong = (password = "") =>
    getPasswordRules(password).every((rule) => rule.ok);

export const isValidEmail = (email = "") =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

// Kept here so older imports still work
export { getApiErrorMessage } from "./apiError";
