// The category and unit lists come only from the products saved in the store.
// Nothing is hard-coded: add a product with a new category or unit and it
// shows up in the list for the next product. (Kept empty on purpose.)
export const DEFAULT_CATEGORIES = [];
export const DEFAULT_UNITS = [];

// Build the list from the values already saved in the products. Same word in a different case ("snacks" / "Snacks") is one option.
export function buildOptions(products, key, defaults, lastItem) {
    const seen = new Map();

    [...defaults, ...(products || []).map((p) => p?.[key])].forEach((value) => {
        const text = (value || "").trim().replace(/\s+/g, " ");
        if (!text) return;

        const lower = text.toLowerCase();
        if (!seen.has(lower)) seen.set(lower, text);
    });

    const list = [...seen.values()].sort((a, b) =>
        a.localeCompare(b, undefined, { sensitivity: "base", numeric: true })
    );

    // Keep "Others" at the bottom of the list
    if (lastItem) {
        const index = list.findIndex(
            (item) => item.toLowerCase() === lastItem.toLowerCase()
        );

        if (index !== -1) list.push(list.splice(index, 1)[0]);
    }

    return list;
}
