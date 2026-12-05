import axios from "axios";

const api = axios.create({
    // Set VITE_API_URL in .env.development to test against a local API.
    // If it is not set (like on Vercel), the live API is used.
    baseURL:
        import.meta.env.VITE_API_URL ||
        "https://customerdebtsystem.runasp.net/api"
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// NEW response interceptor catches expired/invalid sessions (401)
// and sends the user back to login instead of leaving them on a
// page with silently-failed, empty data.
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // The API says the password must be changed first
        if (
            error.response &&
            error.response.status === 403 &&
            error.response.data?.code === "PASSWORD_CHANGE_REQUIRED"
        ) {
            localStorage.setItem("mustChangePassword", "true");
            if (window.location.pathname !== "/change-password") {
                window.location.href = "/change-password";
            }
        }

        if (error.response && error.response.status === 401) {
            localStorage.removeItem("token");
            // full page redirect safe to call from outside the React tree,
            // and guarantees a clean reset of app state.
            if (window.location.pathname !== "/login") {
                window.location.href = "/login";
            }
        }
        return Promise.reject(error);
    }
);

export default api;