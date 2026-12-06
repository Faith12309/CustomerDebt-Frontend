import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Store, KeyRound, Eye, EyeOff, Loader2, LogOut } from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import api from "../api/api";
import PasswordFields from "../components/PasswordFields";
import { isPasswordStrong, getApiErrorMessage } from "../utils/passwordRules";
import { homePath } from "../utils/homePath";

// Shown right after a Staff logs in with a temporary password.
// They cannot use the system until they choose their own password.
function ChangePassword() {
    const navigate = useNavigate();
    const [current, setCurrent] = useState("");
    const [showCurrent, setShowCurrent] = useState(false);
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [saving, setSaving] = useState(false);

    const username = localStorage.getItem("username") || "";

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("username");
        localStorage.removeItem("role");
        localStorage.removeItem("storeName");
        localStorage.removeItem("mustChangePassword");
        navigate("/login");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitted(true);

        if (!current) {
            toast.error("Please enter the temporary password from your Admin.");
            return;
        }
        if (!isPasswordStrong(password)) {
            toast.error("The new password does not meet all the rules.");
            return;
        }
        if (password !== confirm) {
            toast.error("The two passwords do not match.");
            return;
        }

        setSaving(true);

        try {
            const res = await api.post("/Auth/change-password", {
                currentPassword: current,
                newPassword: password,
            });

            // Keep the new token (the old one is still marked "must change")
            localStorage.setItem("token", res.data.token);
            localStorage.setItem("role", res.data.role);
            localStorage.setItem("username", res.data.username);
            localStorage.setItem("storeName", res.data.storeName || "");
            localStorage.removeItem("mustChangePassword");

            toast.success("Password changed. Welcome!");
            navigate(homePath());
        } catch (error) {
            toast.error(getApiErrorMessage(error, "Unable to change the password."));
        } finally {
            setSaving(false);
        }
    };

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
            <div className="min-h-screen bg-surface-muted flex items-center justify-center p-4">
                <div className="w-full max-w-md">
                    <div className="flex items-center gap-3 mb-6 justify-center">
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

                    <form
                        onSubmit={handleSubmit}
                        noValidate
                        className="bg-white rounded-card border border-surface-line shadow-pop p-8"
                    >
                        <div className="w-11 h-11 rounded-control bg-brand-50 text-brand-600 flex items-center justify-center mb-4">
                            <KeyRound size={20} />
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                            Set your new password
                        </h1>
                        <p className="text-sm text-slate-500 mt-1.5">
                            {username ? `Hi ${username}. ` : ""}Your Admin gave you a
                            temporary password. Choose your own password to continue.
                        </p>

                        <div className="mt-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Temporary password <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <input
                                        type={showCurrent ? "text" : "password"}
                                        value={current}
                                        onChange={(e) => setCurrent(e.target.value)}
                                        autoComplete="current-password"
                                        placeholder="The password your Admin gave you"
                                        className="w-full h-10 rounded-control border border-surface-line bg-white pl-3 pr-10 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-600/10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowCurrent(!showCurrent)}
                                        aria-label={showCurrent ? "Hide password" : "Show password"}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors"
                                    >
                                        {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>

                            <PasswordFields
                                label="New password"
                                password={password}
                                confirm={confirm}
                                submitted={submitted}
                                onPasswordChange={setPassword}
                                onConfirmChange={setConfirm}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={saving}
                            className="mt-6 w-full h-12 rounded-control bg-brand-600 hover:bg-brand-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                        >
                            {saving ? (
                                <>
                                    <Loader2 size={16} className="animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                "Save and continue"
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="mt-3 w-full flex items-center justify-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
                        >
                            <LogOut size={14} />
                            Log out
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
}

export default ChangePassword;
