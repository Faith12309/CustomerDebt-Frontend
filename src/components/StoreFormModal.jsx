import { useEffect, useState } from "react";
import { X, Building2 } from "lucide-react";
import FieldError, { fieldErrorCls } from "./FieldError";
import PasswordFields from "./PasswordFields";
import { isPasswordStrong } from "../utils/passwordRules";

const labelCls = "block text-sm font-medium text-slate-700 mb-1.5";
const inputCls =
    "w-full h-10 rounded-control border border-surface-line bg-white px-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-600/10";

// One popup for "Add store" (store + its first Admin) and "Edit store" (name only).
// Pass `store` to edit. It is mounted fresh each time it opens.
const StoreFormModal = ({ isOpen, store, saving, serverError, onSave, onClose }) => {
    const editing = Boolean(store);
    const [form, setForm] = useState({
        name: store?.name || "",
        adminUsername: "",
        adminEmail: "",
        password: "",
        confirm: "",
    });
    const [errors, setErrors] = useState({});
    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
        if (!isOpen) return;

        const onKey = (e) => {
            if (e.key === "Escape") onClose();
        };

        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const set = (field, value) => {
        setForm((f) => ({ ...f, [field]: value }));
        setErrors((e) => ({ ...e, [field]: "" }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setSubmitted(true);

        const name = form.name.trim().replace(/\s+/g, " ");
        const found = {};

        if (!name) found.name = "Please enter the store name.";
        else if (name.length > 50) found.name = "The name can be up to 50 characters.";

        if (!editing) {
            const username = form.adminUsername.trim();
            const email = form.adminEmail.trim();

            if (username.length < 3 || username.length > 30 || /\s/.test(username))
                found.adminUsername = "Use 3 to 30 characters, with no spaces.";

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
                found.adminEmail = "Please enter a valid email.";

            if (!form.password) found.password = "Please enter a temporary password.";
            else if (!isPasswordStrong(form.password))
                found.password = "The password does not meet all the rules below.";
            else if (form.password !== form.confirm)
                found.password = "The two passwords do not match.";
        }

        setErrors(found);
        if (Object.keys(found).length > 0) return;

        if (editing) {
            onSave({ name });
        } else {
            onSave({
                storeName: name,
                adminUsername: form.adminUsername.trim(),
                adminEmail: form.adminEmail.trim(),
                adminPassword: form.password,
            });
        }
    };

    const cls = (field) => `${inputCls} ${errors[field] ? fieldErrorCls : ""}`;

    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-ink-950/50 backdrop-blur-[2px]"
            onClick={onClose}
        >
            <form
                role="dialog"
                aria-modal="true"
                noValidate
                onSubmit={handleSubmit}
                onClick={(e) => e.stopPropagation()}
                className="flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-card bg-white shadow-pop border border-surface-line"
            >
                <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-surface-line">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-control bg-brand-50 flex items-center justify-center">
                            <Building2 size={18} className="text-brand-600" />
                        </div>
                        <div>
                            <h2 className="text-base font-semibold text-slate-900">
                                {editing ? "Edit store" : "Add store"}
                            </h2>
                            <p className="text-xs text-slate-500">
                                {editing
                                    ? "Change the name of this store."
                                    : "Creates the store and its Admin account."}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="space-y-4 overflow-y-auto px-6 py-5">
                    <div>
                        <label className={labelCls}>
                            Store name <span className="text-red-500">*</span>
                        </label>
                        <input
                            autoFocus
                            type="text"
                            maxLength={50}
                            value={form.name}
                            onChange={(e) => set("name", e.target.value)}
                            placeholder="e.g. Maria's Sari-Sari Store"
                            className={cls("name")}
                        />
                        <FieldError message={errors.name} />
                    </div>

                    {!editing && (
                        <>
                            <div>
                                <label className={labelCls}>
                                    Admin username <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    autoComplete="off"
                                    maxLength={30}
                                    value={form.adminUsername}
                                    onChange={(e) => set("adminUsername", e.target.value)}
                                    placeholder="e.g. maria"
                                    className={cls("adminUsername")}
                                />
                                <FieldError message={errors.adminUsername} />
                            </div>

                            <div>
                                <label className={labelCls}>
                                    Admin email <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="email"
                                    autoComplete="off"
                                    value={form.adminEmail}
                                    onChange={(e) => set("adminEmail", e.target.value)}
                                    placeholder="owner@example.com"
                                    className={cls("adminEmail")}
                                />
                                <FieldError message={errors.adminEmail} />
                            </div>

                            <PasswordFields
                                label="Temporary password"
                                password={form.password}
                                confirm={form.confirm}
                                submitted={submitted}
                                onPasswordChange={(v) => set("password", v)}
                                onConfirmChange={(v) => set("confirm", v)}
                            />
                            <FieldError message={errors.password} />
                            <p className="text-xs text-slate-500">
                                The Admin must choose a new password at the first login.
                            </p>
                        </>
                    )}

                    <FieldError message={serverError} />
                </div>

                <div className="flex justify-end gap-3 px-6 py-4 border-t border-surface-line bg-surface-muted/50">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2.5 rounded-control text-sm font-semibold text-slate-600 hover:bg-slate-100"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={saving}
                        className="px-5 py-2.5 rounded-control bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-sm font-semibold"
                    >
                        {saving ? "Saving..." : editing ? "Save changes" : "Add store"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default StoreFormModal;
