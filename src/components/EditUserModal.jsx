import { useState, useEffect } from "react";
import { X, UserCog, AlertCircle } from "lucide-react";
import { toast } from "react-hot-toast";
import { updateUser } from "../services/userService";
import PasswordFields from "./PasswordFields";
import RoleSelect from "./RoleSelect";
import RoleNotice from "./RoleNotice";
import {
    isPasswordStrong,
    isValidEmail,
    getApiErrorMessage,
} from "../utils/passwordRules";

const labelCls = "block text-sm font-medium text-slate-700 mb-1.5";
const fieldCls =
    "w-full h-10 rounded-control border border-surface-line bg-white px-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-600/10";

const EditUserModal = ({ isOpen, onClose, user, onSaved, adminCount = 1 }) => {
    const [form, setForm] = useState({
        username: "",
        email: "",
        role: "Staff",
        password: "",
        confirm: "",
    });
    const [error, setError] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [saving, setSaving] = useState(false);

    // Reload the form each time a different user is opened
    useEffect(() => {
        if (user) {
            setForm({
                username: user.username,
                email: user.email || "",
                role: user.role,
                password: "",
                confirm: "",
            });
            setError("");
            setSubmitted(false);
        }
    }, [user, isOpen]);

    if (!isOpen || !user) return null;

    const isAdmin = user.role === "Admin";
    // Normally the role is fixed. Only an extra (old) Admin can be changed to Staff.
    const canChangeRole = isAdmin && adminCount > 1;
    const emailRequired = form.role === "Admin";

    const validate = () => {
        if (!form.username.trim()) return "Please enter a username.";
        if (emailRequired && !form.email.trim())
            return "The Admin account needs an email so its password can be reset.";
        if (form.email.trim() && !isValidEmail(form.email))
            return "Please enter a valid email address.";

        // Password is optional here: blank means "keep the current one"
        if (form.password || form.confirm) {
            if (!isPasswordStrong(form.password))
                return "The new password does not meet all the rules below.";
            if (form.password !== form.confirm)
                return "The two passwords do not match.";
        }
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
            await updateUser(user.id, {
                username: form.username.trim(),
                // Staff have no email, so nothing is sent and the saved value is kept
                ...(emailRequired ? { email: form.email.trim() } : {}),
                role: form.role,
                password: form.password,
            });

            toast.success("Account updated.");
            onClose();
            if (onSaved) onSaved();
        } catch (err) {
            console.error(err);
            setError(getApiErrorMessage(err, "Failed to update the account."));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-ink-950/50 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
            <form
                onSubmit={handleSave}
                noValidate
                role="dialog"
                aria-modal="true"
                aria-labelledby="edit-user-title"
                className="flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden bg-white rounded-card shadow-pop border border-surface-line"
            >
                <div className="flex items-center justify-between border-b border-surface-line px-6 py-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-control bg-brand-50 flex items-center justify-center shrink-0">
                            <UserCog size={18} className="text-brand-600" />
                        </div>
                        <div>
                            <h2
                                id="edit-user-title"
                                className="text-lg font-bold tracking-tight text-slate-900"
                            >
                                Edit account
                            </h2>
                            <p className="text-sm text-slate-500">
                                Update this account's details.
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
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
                                value={form.username}
                                onChange={(e) =>
                                    setForm({ ...form, username: e.target.value })
                                }
                                className={fieldCls}
                            />
                        </div>

                        {emailRequired && (
                        <div>
                            <label className={labelCls}>
                                Email{" "}
                                {emailRequired && <span className="text-red-500">*</span>}{" "}
                                <span className="text-slate-400 text-xs font-normal">
                                    (used to reset the password)
                                </span>
                            </label>
                            <input
                                type="email"
                                value={form.email}
                                placeholder="name@example.com"
                                onChange={(e) =>
                                    setForm({ ...form, email: e.target.value })
                                }
                                className={fieldCls}
                            />
                        </div>
                        )}
                    </div>

                    {canChangeRole ? (
                        <RoleSelect
                            value={form.role}
                            onChange={(role) => setForm({ ...form, role })}
                        />
                    ) : (
                        <RoleNotice
                            role={user.role}
                            note={
                                isAdmin
                                    ? "This is the only Admin account. Its role can't be changed or deleted."
                                    : "Staff: customers, debts, products and sales. Only the store owner is an Admin."
                            }
                        />
                    )}

                    <div className="border-t border-surface-line pt-5">
                        <p className="mb-3 text-xs text-slate-500">
                            {isAdmin
                                ? "Leave the password blank to keep the current one."
                                : "Forgot password? Type a temporary one here and tell the staff. They must choose their own new password when they log in. Leave blank to keep the current one."}
                        </p>
                        <PasswordFields
                            label="New password"
                            optional
                            password={form.password}
                            confirm={form.confirm}
                            submitted={submitted}
                            onPasswordChange={(v) => setForm({ ...form, password: v })}
                            onConfirmChange={(v) => setForm({ ...form, confirm: v })}
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-3 px-6 py-5 border-t border-surface-line bg-surface-muted/50">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-5 py-2.5 rounded-control border border-surface-line bg-white text-slate-700 hover:bg-surface-muted font-medium text-sm transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={saving}
                        className="px-6 py-2.5 rounded-control bg-brand-600 hover:bg-brand-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm transition-colors"
                    >
                        {saving ? "Saving..." : "Save changes"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EditUserModal;
