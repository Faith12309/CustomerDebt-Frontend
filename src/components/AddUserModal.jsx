import { useState } from "react";
import { X, UserPlus, AlertCircle } from "lucide-react";
import { toast } from "react-hot-toast";
import { createUser } from "../services/userService";
import PasswordFields from "./PasswordFields";
import RoleNotice from "./RoleNotice";
import {
    isPasswordStrong,
    getApiErrorMessage,
} from "../utils/passwordRules";

const emptyForm = {
    username: "",
    email: "",
    password: "",
    confirm: "",
    role: "Staff",
};

const labelCls = "block text-sm font-medium text-slate-700 mb-1.5";
const inputClass =
    "w-full h-10 rounded-control border border-surface-line bg-white px-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-600/10";

const AddUserModal = ({ isOpen, onClose, onSaved }) => {
    const [form, setForm] = useState(emptyForm);
    const [error, setError] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [saving, setSaving] = useState(false);

    if (!isOpen) return null;

    const close = () => {
        setForm(emptyForm);
        setError("");
        setSubmitted(false);
        onClose();
    };

    const validate = () => {
        if (!form.username.trim()) return "Please enter a username.";
            if (!form.password) return "Please enter a password.";
        if (!isPasswordStrong(form.password))
            return "The password does not meet all the rules below.";
        if (form.password !== form.confirm)
            return "The two passwords do not match.";
        return "";
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSubmitted(true);

        const problem = validate();
        if (problem) {
            setError(problem);
            return;
        }

        setError("");
        setSaving(true);

        try {
            await createUser({
                username: form.username.trim(),
                password: form.password,
                role: "Staff",
            });

            toast.success(`Account "${form.username.trim()}" created.`);
            setForm(emptyForm);
            setSubmitted(false);
            onClose();
            if (onSaved) onSaved();
        } catch (err) {
            console.error(err);
            setError(getApiErrorMessage(err, "Failed to create the account."));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/50 backdrop-blur-[2px]">
            <form
                onSubmit={handleSave}
                noValidate
                role="dialog"
                aria-modal="true"
                aria-labelledby="add-user-title"
                className="relative flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-card bg-white shadow-pop border border-surface-line"
            >
                <div className="flex items-center justify-between border-b border-surface-line px-6 py-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-control bg-brand-50 flex items-center justify-center shrink-0">
                            <UserPlus size={18} className="text-brand-600" />
                        </div>
                        <div>
                            <h2
                                id="add-user-title"
                                className="text-lg font-bold tracking-tight text-slate-900"
                            >
                                Add account
                            </h2>
                            <p className="text-sm text-slate-500">
                                Create a new Staff account.
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={close}
                        aria-label="Close modal"
                        className="p-1.5 -mr-1.5 rounded-control text-slate-400 hover:bg-surface-muted hover:text-slate-700 transition-colors"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="space-y-5 overflow-y-auto px-6 py-6">
                    {error && (
                        <div
                            role="alert"
                            className="flex items-start gap-2 rounded-control border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
                        >
                            <AlertCircle size={16} className="mt-0.5 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <div className="space-y-4">
                        <div>
                            <label className={labelCls}>
                                Username <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                className={inputClass}
                                placeholder="e.g. juan"
                                autoComplete="off"
                                autoFocus
                                value={form.username}
                                onChange={(e) =>
                                    setForm({ ...form, username: e.target.value })
                                }
                            />
                        </div>

                    </div>

                    <PasswordFields
                        password={form.password}
                        confirm={form.confirm}
                        submitted={submitted}
                        onPasswordChange={(v) => setForm({ ...form, password: v })}
                        onConfirmChange={(v) => setForm({ ...form, confirm: v })}
                    />

                    <RoleNotice
                        role="Staff"
                        note="New accounts are Staff: customers, debts, products and sales. No email needed. The password you set is temporary: the Staff must choose their own at the first login."
                    />
                </div>

                <div className="flex justify-end gap-3 px-6 py-5 border-t border-surface-line bg-surface-muted/50">
                    <button
                        type="button"
                        onClick={close}
                        className="px-5 py-2.5 rounded-control border border-surface-line bg-white text-slate-700 hover:bg-surface-muted font-medium text-sm transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={saving}
                        className="px-6 py-2.5 rounded-control bg-brand-600 hover:bg-brand-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm transition-colors"
                    >
                        {saving ? "Creating..." : "Create account"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddUserModal;
