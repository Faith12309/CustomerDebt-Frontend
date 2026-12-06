import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    Users,
    UserCog,
    Wallet,
    FileText,
    Package,
    Tags,
    ShoppingCart,
    LogOut,
    Store,
    Building2,
    X
} from "lucide-react";
import LogoutModal from "./LogoutModal";

function Sidebar({ isOpen, onClose }) {
    const navigate = useNavigate();
    const role = localStorage.getItem("role");
    const storeName = localStorage.getItem("storeName");
    const isSuperadmin = role === "Superadmin";
    const [showLogout, setShowLogout] = useState(false);

    function handleLogout() {
        localStorage.removeItem("token");
        localStorage.removeItem("username");
        localStorage.removeItem("role");
        localStorage.removeItem("storeName");
        localStorage.removeItem("mustChangePassword");
        navigate("/login");
    }

    const navStyle = ({ isActive }) =>
        `relative flex items-center gap-3 px-3 py-2.5 rounded-control text-sm transition-colors duration-200
        ${isActive
            ? "bg-gradient-to-r from-brand-600/35 to-brand-600/5 text-white font-semibold ring-1 ring-inset ring-white/5"
            : "text-slate-400 hover:bg-white/5 hover:text-white"
        }`;

    // The Superadmin only manages stores. The store pages belong to each store.
    const SUPERADMIN_SECTIONS = [
        {
            label: "Platform",
            items: [{ to: "/stores", label: "Stores", icon: Building2 }],
        },
    ];

    const STORE_SECTIONS = [
        // Dashboard and Reports are for the Admin (store owner) only
        ...(role === "Admin"
            ? [
                {
                    label: "Overview",
                    items: [
                        { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
                    ],
                },
            ]
            : []),
        // Inventory comes first. Customers and Debts are one separate section.
        {
            label: "Inventory",
            items: [
                { to: "/products", label: "Products", icon: Package },
                ...(role === "Admin"
                    ? [{ to: "/categories", label: "Categories", icon: Tags }]
                    : []),
                { to: "/sales", label: "Sales", icon: ShoppingCart },
            ],
        },
        {
            label: "Customer credit",
            items: [
                { to: "/customers", label: "Customers", icon: Users },
                { to: "/debts", label: "Debts", icon: Wallet },
            ],
        },
        ...(role === "Admin"
            ? [
                {
                    label: "Insights",
                    items: [
                        { to: "/reports", label: "Reports", icon: FileText },
                    ],
                },
            ]
            : []),
        ...(role === "Admin"
            ? [
                {
                    label: "Administration",
                    items: [
                        { to: "/users", label: "User Accounts", icon: UserCog },
                    ],
                },
            ]
            : []),
    ];

    const NAV_SECTIONS = isSuperadmin ? SUPERADMIN_SECTIONS : STORE_SECTIONS;

    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={onClose}
                />
            )}

            <aside
                className={`
                    fixed lg:static inset-y-0 left-0 z-50
                    w-64 h-full bg-gradient-to-b from-ink-950 to-ink-900 border-r border-white/5 shadow-[4px_0_24px_rgba(7,20,43,0.15)]
                    flex flex-col shrink-0
                    transform transition-transform duration-300 ease-in-out
                    ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
                `}
            >
                {/* Logo + Close button (mobile) */}
                <div className="px-5 py-5 border-b border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-control bg-gradient-to-br from-brand-500 to-brand-700 shadow-[0_6px_16px_rgba(15,98,214,0.45)] ring-1 ring-white/20 flex items-center justify-center shrink-0">
                            <Store size={20} className="text-white" />
                        </div>
                        <div className="min-w-0">
                            <h1 className="text-white font-bold text-sm leading-tight tracking-tight truncate">
                                {isSuperadmin ? "TindaTrack" : storeName || "TindaTrack"}
                            </h1>
                            <p className="text-slate-500 text-xs mt-0.5">
                                {isSuperadmin ? "Main Admin" : "TindaTrack"}
                            </p>
                        </div>
                    </div>

                    {/* Close button - mobile only */}
                    <button
                        onClick={onClose}
                        className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-3 py-5 space-y-6 overflow-y-auto">
                    {NAV_SECTIONS.map((section) => (
                        <div key={section.label}>
                            <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                                {section.label}
                            </p>
                            <div className="space-y-1">
                                {section.items.map(({ to, label, icon: Icon }) => (
                                    <NavLink
                                        key={to}
                                        to={to}
                                        className={navStyle}
                                        onClick={onClose} // close sidebar when clicking a link on mobile
                                    >
                                        {({ isActive }) => (
                                            <>
                                                {isActive && (
                                                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-brand-500" />
                                                )}
                                                <Icon
                                                    size={18}
                                                    className={isActive ? "text-brand-100" : ""}
                                                />
                                                {label}
                                            </>
                                        )}
                                    </NavLink>
                                ))}
                            </div>
                        </div>
                    ))}
                </nav>

                {/* Logout */}
                <div className="p-3 border-t border-white/5">
                    <button
                        onClick={() => setShowLogout(true)}
                        className="flex items-center gap-3 w-full rounded-control px-3 py-2.5 text-sm text-slate-400 hover:bg-red-500/10 hover:text-red-300 transition-colors duration-200"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Outside the sidebar, so it covers the whole screen */}
            <LogoutModal
                isOpen={showLogout}
                onClose={() => setShowLogout(false)}
                onConfirm={handleLogout}
            />
        </>
    );
}

export default Sidebar;