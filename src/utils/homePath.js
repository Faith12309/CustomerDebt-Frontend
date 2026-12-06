// Where a user lands after login.
// Superadmin (app owner) only manages stores. Admin starts on the Dashboard.
// Staff have no Dashboard, so they start on Products (the first item in their menu).
export function homePath() {
    const role = localStorage.getItem("role");
    if (role === "Superadmin") return "/stores";
    return role === "Admin" ? "/dashboard" : "/products";
}
