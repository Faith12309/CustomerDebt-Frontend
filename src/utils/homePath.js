// Where a user lands after login.
// Admin starts on the Dashboard. Staff have no Dashboard, so they start on Products
// (the first item in their menu).
export function homePath() {
    return localStorage.getItem("role") === "Admin" ? "/dashboard" : "/products";
}
