// A size is a weight or volume: a number and a unit, for example 24g, 300g, 1L, 500ml.
// Counts like "6pcs" are not sizes, because the stock already counts pieces.
// Returns an error message, or "" when the size is fine (or empty).
const SIZE_PATTERN = /^(\d+(?:\.\d+)?)\s*(mg|g|kg|ml|l|oz|lb)$/i;

export const SIZE_HINT = "Weight or volume only, like 24g, 300g, 1L or 500ml.";

export function validateSize(size) {
    const text = (size || "").trim();
    if (!text) return "";

    const match = text.match(SIZE_PATTERN);
    if (!match || Number(match[1]) <= 0) {
        return `Size must be a number and a unit, for example 24g, 300g, 1L or 500ml.`;
    }

    return "";
}

// Same word spelled with extra spaces or different case = same product
export const productKey = (text) =>
    (text || "").trim().toLowerCase().replace(/\s+/g, "");
