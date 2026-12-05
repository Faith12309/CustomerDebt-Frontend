// Turns an API error into one readable sentence for a toast or message box
export const getApiErrorMessage = (error, fallback) => {
    const data = error?.response?.data;

    if (!error?.response) return "Unable to connect to the server.";
    if (typeof data === "string" && data) return data;
    if (data?.message) return data.message;
    if (data?.errors && typeof data.errors === "object") {
        const first = Object.values(data.errors)[0];
        if (Array.isArray(first) && first[0]) return first[0];
    }
    if (data?.title) return data.title;

    return fallback;
};
