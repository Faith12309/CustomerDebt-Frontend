// Same rules as the API (Services/IdRules.cs). The form warns while typing,
// and the server checks again when saving.
const OTHER = {
    regex: /^[A-Z0-9/]{5,30}$/,
    message: "ID number must be 5 to 30 letters or digits.",
    hint: "Enter the number shown on the ID",
};

export const ID_FORMATS = {
    "PhilSys National ID": {
        regex: /^\d{16}$/,
        message: "PhilSys ID number must be 16 digits.",
        hint: "16 digits, e.g. 1234-5678-9012-3456",
    },
    "Driver's License": {
        regex: /^[A-Z]\d{10}$/,
        message: "Driver's License number must look like N01-12-123456 (1 letter and 10 digits).",
        hint: "e.g. N01-12-123456",
    },
    Passport: {
        regex: /^([A-Z]\d{7}[A-Z]|[A-Z]{2}\d{7})$/,
        message: "Passport number must look like P1234567A (letter, 7 digits, letter).",
        hint: "e.g. P1234567A",
    },
    UMID: {
        regex: /^\d{12}$/,
        message: "UMID number (CRN) must be 12 digits.",
        hint: "12 digits (CRN)",
    },
    "SSS ID": {
        regex: /^\d{10}$/,
        message: "SSS number must be 10 digits.",
        hint: "10 digits, e.g. 34-1234567-8",
    },
    "PhilHealth ID": {
        regex: /^\d{12}$/,
        message: "PhilHealth number must be 12 digits.",
        hint: "12 digits, e.g. 12-345678901-2",
    },
    "TIN ID": {
        regex: /^\d{9}(\d{3})?$/,
        message: "TIN must be 9 or 12 digits.",
        hint: "9 or 12 digits, e.g. 123-456-789",
    },
    "Postal ID": OTHER,
    "Voter's ID": OTHER,
    "Senior Citizen ID": OTHER,
    "PWD ID": OTHER,
    "Student ID": {
        ...OTHER,
        hint: "Number shown on the school ID",
    },
    "Other valid ID": OTHER,
};

export const ID_TYPES = Object.keys(ID_FORMATS);

// "n01-12 123456" -> "N0112123456"
export const normalizeIdNumber = (value = "") =>
    value.trim().toUpperCase().replace(/[\s-]/g, "");

// Returns an error message, or "" when the number is fine
export const validateIdNumber = (idType, idNumber) => {
    const format = ID_FORMATS[idType];

    if (!format) return "";

    return format.regex.test(normalizeIdNumber(idNumber)) ? "" : format.message;
};

export const getIdHint = (idType) =>
    ID_FORMATS[idType]?.hint || "Choose the ID type first";
