import { Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/Login";
import ForgotPassword from "../pages/ForgotPassword";
import ResetPassword from "../pages/ResetPassword";
import ChangePassword from "../pages/ChangePassword";
import Dashboard from "../pages/Dashboard";
import Customers from "../pages/Customers";
import Debts from "../pages/Debts";
import Reports from "../pages/Reports";
import Products from "../pages/Products";
import Sales from "../pages/Sales";
import Users from "../pages/Users";
import Categories from "../pages/Categories";

import MainLayout from "../layouts/MainLayout";
import { homePath } from "../utils/homePath";

// Admin-only route guard. Staff are sent to their own home page (Debts).
function AdminRoute({ children }) {
    const role = localStorage.getItem("role");

    if (role !== "Admin") {
        return <Navigate to={homePath()} replace />;
    }

    return children;
}

// Blocks the app while the user still has a temporary password
function RequirePasswordChange({ children }) {
    if (localStorage.getItem("mustChangePassword") === "true") {
        return <Navigate to="/change-password" replace />;
    }

    return children;
}

function AppRoutes() {
    return (
        <Routes>
            {/* Login */}
            <Route path="/" element={<Navigate to="/login" />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/change-password" element={<ChangePassword />} />

            {/* Main Layout */}
            <Route
                element={
                    <RequirePasswordChange>
                        <MainLayout />
                    </RequirePasswordChange>
                }
            >
                {/* Admin only - Dashboard and Reports are hidden from Staff */}
                <Route
                    path="/dashboard"
                    element={
                        <AdminRoute>
                            <Dashboard />
                        </AdminRoute>
                    }
                />
                <Route path="/customers" element={<Customers />} />
                <Route path="/products" element={<Products />} />
                <Route path="/debts" element={<Debts />} />
                <Route
                    path="/reports"
                    element={
                        <AdminRoute>
                            <Reports />
                        </AdminRoute>
                    }
                />
                <Route path="/sales" element={<Sales />} />

                {/* Admin only - Staff cannot open these even by typing the URL */}
                <Route
                    path="/categories"
                    element={
                        <AdminRoute>
                            <Categories />
                        </AdminRoute>
                    }
                />
                <Route
                    path="/users"
                    element={
                        <AdminRoute>
                            <Users />
                        </AdminRoute>
                    }
                />
            </Route>
        </Routes>
    );
}

export default AppRoutes;