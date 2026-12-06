import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
    Store,
    Lock,
    Eye,
    EyeOff,
    CheckCircle2,
    AlertTriangle,
    Check,
} from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import api from "../api/api";

const getRules = (password) => [
    { label: "At least 8 characters", ok: password.length >= 8 },
    { label: "One uppercase letter", ok: /[A-Z]/.test(password) },
    { label: "One lowercase letter", ok: /[a-z]/.test(password) },
    { label: "One number", ok: /\d/.test(password) },
    { label: "One special character (!@#$%^&*)", ok: /[^A-Za-z0-9]/.test(password) },
];

function ResetPassword() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token") || "";

    // checking -> valid | invalid -> done
    const [status, setStatus] = useState("checking");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    // Check the link first, so the user does not type a password for nothing
    useEffect(() => {
        if (!token) {
            setStatus("invalid");
            return;
        }

        api
            .get("/Auth/reset-password/validate", { params: { token } })
            .then(() => setStatus("valid"))
            .catch(() => setStatus("invalid"));
    }, [token]);

    const rules = getRules(password);
    const allRulesOk = rules.every((r) => r.ok);
    const matches = password.length > 0 && password === confirm;

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!allRulesOk || !matches) return;

        setLoading(true);

        try {
            await api.post("/Auth/reset-password", {
                token,
                newPassword: password,
            });

            setStatus("done");
        } catch (error) {
            if (error.response) {
                const data = error.response.data;
                toast.error(
                    typeof data === "string" && data
                        ? data
                        : "Unable to change the password. Please try again."
                );
            } else {
                toast.error("Unable to connect to the server.");
            }
        } finally {
            setLoading(false);
        }
    };

    const inputCls =
        "w-full h-11 rounded-control border border-surface-line bg-surface-muted pl-10 pr-11 text-slate-800 placeholder-slate-400 outline-none transition focus:bg-white focus:border-brand-600 focus:ring-4 focus:ring-brand-600/10";

    return (
        <>
            <Toaster
                position="top-right"
                toastOptions={{
                    style: {
                        background: "#ffffff",
                        color: "#0F172A",
                        border: "1px solid #E6E8F0",
                        fontFamily: '"Plus Jakarta Sans", sans-serif',
                    },
                }}
            />

            <div className="min-h-screen flex flex-col items-center justify-center bg-surface-muted px-6 py-10">
                {/* Brand */}
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 rounded-control bg-brand-600 flex items-center justify-center">
                        <Store size={20} className="text-white" />
                    </div>
                    <div>
                        <p className="font-bold tracking-tight text-slate-900 leading-none">
                            Cleofer Store
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                            TindaTrack · Sales &amp; Inventory
                        </p>
                    </div>
                </div>

                <div className="w-full max-w-sm bg-white rounded-card border border-surface-line shadow-pop p-8">
                    {status === "checking" && (
                        <p className="text-center text-sm text-slate-500">
                            Checking your reset link...
                        </p>
                    )}

                    {status === "invalid" && (
                        <div className="text-center">
                            <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-4">
                                <AlertTriangle size={24} className="text-amber-600" />
                            </div>

                            <h1 className="text-xl font-bold tracking-tight text-slate-900">
                                Link expired or invalid
                            </h1>

                            <p className="text-sm text-slate-600 mt-2">
                                This reset link was already used or is older than 30
                                minutes. Please ask for a new one.
                            </p>

                            <Link
                                to="/forgot-password"
                                className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-control bg-brand-600 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
                            >
                                Request a new link
                            </Link>
                        </div>
                    )}

                    {status === "done" && (
                        <div className="text-center">
                            <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4">
                                <CheckCircle2 size={24} className="text-emerald-600" />
                            </div>

                            <h1 className="text-xl font-bold tracking-tight text-slate-900">
                                Password changed
                            </h1>

                            <p className="text-sm text-slate-600 mt-2">
                                You can now sign in with your new password.
                            </p>

                            <Link
                                to="/login"
                                className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-control bg-brand-600 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
                            >
                                Go to sign in
                            </Link>
                        </div>
                    )}

                    {status === "valid" && (
                        <form onSubmit={handleSubmit}>
                            <h1 className="text-[28px] leading-9 font-bold tracking-tight text-slate-900">
                                New password
                            </h1>
                            <p className="text-slate-500 mt-1.5 text-sm">
                                Choose a strong password for your account.
                            </p>

                            <div className="mt-6 space-y-4">
                                <div>
                                    <label
                                        htmlFor="reset-password"
                                        className="block text-sm font-medium text-slate-700 mb-1.5"
                                    >
                                        New password
                                    </label>
                                    <div className="relative">
                                        <Lock
                                            size={17}
                                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                        />
                                        <input
                                            id="reset-password"
                                            type={showPassword ? "text" : "password"}
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            autoComplete="new-password"
                                            autoFocus
                                            className={inputCls}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            aria-label={showPassword ? "Hide password" : "Show password"}
                                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors"
                                        >
                                            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                        </button>
                                    </div>
                                </div>

                                <ul className="space-y-1">
                                    {rules.map((rule) => (
                                        <li
                                            key={rule.label}
                                            className={`flex items-center gap-2 text-xs ${
                                                rule.ok ? "text-emerald-600" : "text-slate-400"
                                            }`}
                                        >
                                            <Check size={13} className={rule.ok ? "" : "opacity-30"} />
                                            {rule.label}
                                        </li>
                                    ))}
                                </ul>

                                <div>
                                    <label
                                        htmlFor="reset-confirm"
                                        className="block text-sm font-medium text-slate-700 mb-1.5"
                                    >
                                        Confirm password
                                    </label>
                                    <div className="relative">
                                        <Lock
                                            size={17}
                                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                        />
                                        <input
                                            id="reset-confirm"
                                            type={showPassword ? "text" : "password"}
                                            value={confirm}
                                            onChange={(e) => setConfirm(e.target.value)}
                                            autoComplete="new-password"
                                            className={inputCls}
                                        />
                                    </div>

                                    {confirm.length > 0 && !matches && (
                                        <p className="mt-1.5 text-xs text-red-600">
                                            Passwords do not match.
                                        </p>
                                    )}
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading || !allRulesOk || !matches}
                                className={`mt-6 w-full h-12 rounded-control flex items-center justify-center text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600/30 ${
                                    loading || !allRulesOk || !matches
                                        ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                                        : "bg-brand-600 text-white hover:bg-brand-700"
                                }`}
                            >
                                {loading ? "Saving..." : "Change password"}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </>
    );
}

export default ResetPassword;
