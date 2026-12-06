import { useState } from "react";
import { Link } from "react-router-dom";
import { Store, Mail, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import api from "../api/api";

function ForgotPassword() {
    const [identifier, setIdentifier] = useState("");
    const [loading, setLoading] = useState(false);
    const [sentMessage, setSentMessage] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!identifier.trim()) {
            toast.error("Please enter your username or email.");
            return;
        }

        setLoading(true);

        try {
            const response = await api.post("/Auth/forgot-password", {
                identifier: identifier.trim(),
            });

            setSentMessage(
                response.data?.message ||
                    "If an account exists, a password reset link has been sent."
            );
        } catch (error) {
            if (error.response) {
                const data = error.response.data;
                toast.error(
                    typeof data === "string" && data
                        ? data
                        : "Something went wrong. Please try again."
                );
            } else {
                toast.error("Unable to connect to the server.");
            }
        } finally {
            setLoading(false);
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
                    {sentMessage ? (
                        <div className="text-center">
                            <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4">
                                <CheckCircle2 size={24} className="text-emerald-600" />
                            </div>

                            <h1 className="text-xl font-bold tracking-tight text-slate-900">
                                Check your email
                            </h1>

                            <p className="text-sm text-slate-600 mt-2">
                                {sentMessage}
                            </p>

                            <p className="text-xs text-slate-500 mt-3">
                                The link expires in 30 minutes.
                            </p>

                            <Link
                                to="/login"
                                className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-control bg-brand-600 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
                            >
                                Back to sign in
                            </Link>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit}>
                            <h1 className="text-[28px] leading-9 font-bold tracking-tight text-slate-900">
                                Forgot password?
                            </h1>
                            <p className="text-slate-500 mt-1.5 text-sm">
                                Enter your username or email and we will send you a
                                link to choose a new password.
                            </p>

                            <div className="mt-6">
                                <label
                                    htmlFor="forgot-identifier"
                                    className="block text-sm font-medium text-slate-700 mb-1.5"
                                >
                                    Username or email
                                </label>
                                <div className="relative">
                                    <Mail
                                        size={17}
                                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                    />
                                    <input
                                        id="forgot-identifier"
                                        type="text"
                                        value={identifier}
                                        onChange={(e) => setIdentifier(e.target.value)}
                                        placeholder="Enter your username or email"
                                        autoComplete="username"
                                        autoFocus
                                        className="w-full h-11 rounded-control border border-surface-line bg-surface-muted pl-10 pr-4 text-slate-800 placeholder-slate-400 outline-none transition focus:bg-white focus:border-brand-600 focus:ring-4 focus:ring-brand-600/10"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className={`mt-6 w-full h-12 rounded-control flex items-center justify-center text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600/30 ${
                                    loading
                                        ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                                        : "bg-brand-600 text-white hover:bg-brand-700"
                                }`}
                            >
                                {loading ? "Sending..." : "Send reset link"}
                            </button>

                            <Link
                                to="/login"
                                className="mt-5 flex items-center justify-center gap-1.5 text-sm font-semibold text-brand-600 transition-colors hover:text-brand-700"
                            >
                                <ArrowLeft size={15} />
                                Back to sign in
                            </Link>
                        </form>
                    )}
                </div>
            </div>
        </>
    );
}

export default ForgotPassword;
