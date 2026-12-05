import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    UserRound,
    Package,
    TrendingUp,
    Loader2,
    ArrowRight,
    Wallet,
    PackageX,
    CheckCircle2,
} from "lucide-react";

import {
    getDashboard,
    getLatestDebts,
    getDueAlerts,
    getSalesSummary,
    getRecentSales,
    getLowStock,
} from "../services/dashboardService";
import { sortAlerts } from "../utils/sortAlerts";
import RecentSales from "../components/RecentSales";
import DashboardCharts from "../components/DashboardCharts";

const peso = (value) =>
    Number(value ?? 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
        maximumFractionDigits: 0,
    });

/* Status colors: same meaning on every page */
const STATUS_STYLES = {
    Paid: { chip: "bg-emerald-50 text-emerald-700", dot: "bg-status-paid" },
    "Partial Paid": { chip: "bg-amber-50 text-amber-700", dot: "bg-status-partial" },
    Unpaid: { chip: "bg-orange-50 text-orange-700", dot: "bg-status-unpaid" },
    Overdue: { chip: "bg-red-50 text-red-700", dot: "bg-status-overdue" },
};

function StatusBadge({ status }) {
    const s = STATUS_STYLES[status] || {
        chip: "bg-slate-100 text-slate-600",
        dot: "bg-slate-400",
    };
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${s.chip}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
            {status}
        </span>
    );
}

const TONES = {
    brand: "bg-brand-50 text-brand-600",
    slate: "bg-slate-100 text-slate-600",
    green: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-600",
};

function StatCard({ icon: Icon, label, value, hint, tone = "brand", hintTone = "muted" }) {
    return (
        <div className="lift rounded-card border border-surface-line bg-white p-5 shadow-card">
            <div className="flex items-center justify-between gap-3">
                <p className="truncate text-[13px] font-medium text-slate-500">{label}</p>
                <span
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-control ${TONES[tone]}`}
                >
                    <Icon size={18} />
                </span>
            </div>
            <p className="mt-3 truncate text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {value}
            </p>
            {hint && (
                <p
                    className={`mt-1 truncate text-xs ${hintTone === "danger"
                        ? "font-semibold text-red-600"
                        : hintTone === "warn"
                            ? "font-semibold text-amber-600"
                            : "text-slate-500"
                        }`}
                >
                    {hint}
                </p>
            )}
        </div>
    );
}

/* A titled card used for the "needs attention" and "recent" sections */
function Panel({ title, subtitle, badge, badgeTone = "red", linkTo, linkLabel, children }) {
    const badgeCls =
        badgeTone === "amber"
            ? "bg-amber-50 text-amber-700"
            : "bg-red-50 text-red-600";

    return (
        <section className="flex h-full flex-col overflow-hidden rounded-card border border-surface-line bg-white shadow-card">
            <div className="flex items-center justify-between gap-3 border-b border-surface-line px-6 py-4">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="min-w-0">
                        <h2 className="font-semibold text-slate-900">{title}</h2>
                        {subtitle && (
                            <p className="text-xs text-slate-500">{subtitle}</p>
                        )}
                    </div>
                    {badge !== undefined && badge > 0 && (
                        <span
                            className={`grid h-6 min-w-[24px] place-items-center rounded-full px-1.5 text-xs font-bold ${badgeCls}`}
                        >
                            {badge}
                        </span>
                    )}
                </div>

                {linkTo && (
                    <Link
                        to={linkTo}
                        className="flex shrink-0 items-center gap-1 text-sm font-medium text-brand-600 transition-colors hover:text-brand-700"
                    >
                        {linkLabel}
                        <ArrowRight size={14} />
                    </Link>
                )}
            </div>
            <div className="flex-1">{children}</div>
        </section>
    );
}

function AllClear({ text }) {
    return (
        <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
            <span className="mb-2 grid h-10 w-10 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={20} />
            </span>
            <p className="text-sm font-medium text-slate-700">All clear</p>
            <p className="mt-0.5 text-xs text-slate-500">{text}</p>
        </div>
    );
}

function Dashboard() {
    const [dashboard, setDashboard] = useState(null);
    const [latestDebts, setLatestDebts] = useState([]);
    const [dueAlerts, setDueAlerts] = useState([]);
    const [salesSummary, setSalesSummary] = useState(null);
    const [recentSales, setRecentSales] = useState([]);
    const [lowStock, setLowStock] = useState([]);

    async function loadDashboard() {
        try {
            const data = await getDashboard();
            setDashboard(data);
        } catch (error) {
            console.error(error);
        }
    }

    async function loadLatestDebts() {
        try {
            const data = await getLatestDebts();
            setLatestDebts(data);
        } catch (error) {
            console.error(error);
        }
    }

    async function loadDueAlerts() {
        try {
            const data = await getDueAlerts();
            setDueAlerts(sortAlerts(data));
        } catch (error) {
            console.error(error);
        }
    }

    async function loadSalesSummary() {
        try {
            const data = await getSalesSummary();
            setSalesSummary(data);
        } catch (error) {
            console.error(error);
        }
    }

    async function loadRecentSales() {
        try {
            const data = await getRecentSales();
            setRecentSales(data);
        } catch (error) {
            console.error(error);
        }
    }

    async function loadLowStock() {
        try {
            const data = await getLowStock();
            setLowStock(data);
        } catch (error) {
            console.error(error);
        }
    }

    useEffect(() => {
        async function loadData() {
            await Promise.all([
                loadDashboard(),
                loadLatestDebts(),
                loadDueAlerts(),
                loadSalesSummary(),
                loadRecentSales(),
                loadLowStock(),
            ]);
        }

        loadData();
    }, []);

    if (!dashboard) {
        return (
            <div className="flex flex-col items-center justify-center py-24 text-slate-400">
                <Loader2 size={28} className="animate-spin mb-3" />
                <p className="text-sm">Loading dashboard...</p>
            </div>
        );
    }

    const username = localStorage.getItem("username");
    const overdue = dashboard.overdueDebts ?? 0;
    const topAlerts = dueAlerts.slice(0, 5);
    const topStock = lowStock.slice(0, 6);

    return (
        <div className="space-y-6">

            {/* Title */}
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-[28px] leading-9 font-bold tracking-tight text-slate-900">
                        Dashboard
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Welcome back{username ? `, ${username}` : ""}. Here is how the store is doing.
                    </p>
                </div>
            </div>

            {/* Key numbers */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    icon={Wallet}
                    label="Outstanding debt"
                    value={peso(dashboard.outstandingDebt)}
                    hint={
                        overdue > 0
                            ? `${overdue} ${overdue === 1 ? "debt is" : "debts are"} overdue`
                            : "No overdue debts"
                    }
                    hintTone={overdue > 0 ? "danger" : "muted"}
                    tone={overdue > 0 ? "red" : "brand"}
                />
                <StatCard
                    icon={TrendingUp}
                    label="Today's sales"
                    value={peso(salesSummary?.todaySales)}
                    hint={`Total sales ${peso(salesSummary?.totalSales)}`}
                    tone="green"
                />
                <StatCard
                    icon={UserRound}
                    label="Customers"
                    value={dashboard.totalCustomers}
                    hint={`${dashboard.customersWithDebt ?? 0} with unpaid debt`}
                    tone="brand"
                />
                <StatCard
                    icon={Package}
                    label="Products"
                    value={dashboard.totalProducts}
                    hint={
                        lowStock.length > 0
                            ? `${lowStock.length} low or out of stock`
                            : "Stock levels are fine"
                    }
                    hintTone={lowStock.length > 0 ? "warn" : "muted"}
                    tone={lowStock.length > 0 ? "amber" : "slate"}
                />
            </div>

            {/* Needs attention */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                <Panel
                    title="Due date alerts"
                    subtitle="Overdue and due within 3 days"
                    badge={dueAlerts.length}
                    linkTo="/debts"
                    linkLabel="View debts"
                >
                    {topAlerts.length === 0 ? (
                        <AllClear text="No overdue or upcoming debts." />
                    ) : (
                        <ul className="divide-y divide-surface-line">
                            {topAlerts.map((alert) => {
                                const isOverdue = alert.alertType.startsWith("Overdue");

                                return (
                                    <li
                                        key={alert.id}
                                        className="flex items-center justify-between gap-4 px-6 py-3.5"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <span
                                                className={`h-9 w-1 shrink-0 rounded-full ${isOverdue ? "bg-status-overdue" : "bg-status-partial"}`}
                                            />
                                            <div className="min-w-0">
                                                <p className="truncate font-medium text-slate-900">
                                                    {alert.customerName}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    {alert.alertType}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="shrink-0 text-right">
                                            <p className="font-semibold tabular-nums text-slate-900">
                                                {peso(alert.remainingBalance)}
                                            </p>
                                            <span
                                                className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${isOverdue ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}
                                            >
                                                {isOverdue ? "Overdue" : "Due soon"}
                                            </span>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </Panel>

                <Panel
                    title="Low stock"
                    subtitle="10 or fewer left"
                    badge={lowStock.length}
                    badgeTone="amber"
                    linkTo="/products"
                    linkLabel="View products"
                >
                    {topStock.length === 0 ? (
                        <AllClear text="Every product has enough stock." />
                    ) : (
                        <ul className="divide-y divide-surface-line">
                            {topStock.map((item) => {
                                const out = item.stock <= 0;

                                return (
                                    <li
                                        key={item.id}
                                        className="flex items-center justify-between gap-4 px-6 py-3.5"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <span
                                                className={`grid h-9 w-9 shrink-0 place-items-center rounded-control ${out ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-600"}`}
                                            >
                                                <PackageX size={16} />
                                            </span>
                                            <p className="truncate font-medium text-slate-900">
                                                {item.name}
                                            </p>
                                        </div>

                                        <span
                                            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${out ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}
                                        >
                                            {out ? "Out of stock" : `${item.stock} ${item.unit || "left"} left`}
                                        </span>
                                    </li>
                                );
                            })}
                            {lowStock.length > topStock.length && (
                                <li className="px-6 py-3 text-center text-xs text-slate-500">
                                    +{lowStock.length - topStock.length} more
                                </li>
                            )}
                        </ul>
                    )}
                </Panel>
            </div>

            {/* Charts */}
            <DashboardCharts dashboard={dashboard} salesSummary={salesSummary} />

            {/* Recent activity */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                <RecentSales sales={recentSales} />

                <Panel
                    title="Latest debts"
                    linkTo="/debts"
                    linkLabel="View all"
                >
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-surface-line bg-surface-muted/60">
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500">
                                        Customer
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500">
                                        Remaining
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500">
                                        Status
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {latestDebts.length > 0 ? (
                                    latestDebts.map((debt, index) => (
                                        <tr
                                            key={debt.id}
                                            className={`transition-colors hover:bg-surface-muted/70 ${index !== latestDebts.length - 1
                                                ? "border-b border-surface-line"
                                                : ""
                                                }`}
                                        >
                                            <td className="px-6 py-4 font-medium text-slate-900">
                                                {debt.customerName}
                                            </td>
                                            <td className="px-6 py-4 text-right font-semibold tabular-nums text-slate-900">
                                                {peso(debt.remainingBalance)}
                                            </td>
                                            <td className="px-6 py-4">
                                                <StatusBadge status={debt.status} />
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="3"
                                            className="py-10 text-center text-sm text-slate-400"
                                        >
                                            No recent debts found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </Panel>
            </div>
        </div>
    );
}

export default Dashboard;
