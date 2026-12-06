import { useEffect, useState } from "react";
import { X, Tags } from "lucide-react";
import FieldError, { fieldErrorCls } from "./FieldError";

// One small popup for both "Add category" and "Rename category".
// Pass `category` to rename it. Leave it out to add a new one.
const CategoryFormModal = ({ isOpen, category, saving, serverError, onSave, onClose }) => {
    // This popup is mounted fresh each time it opens, so the name starts from the category
    const [name, setName] = useState(category?.name || "");
    const [error, setError] = useState("");

    useEffect(() => {
        if (!isOpen) return;

        const onKey = (e) => {
            if (e.key === "Escape") onClose();
        };

        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const editing = Boolean(category);

    const handleSubmit = (e) => {
        e.preventDefault();

        const clean = name.trim().replace(/\s+/g, " ");

        if (!clean) {
            setError("Please enter the category name.");
            return;
        }

        if (clean.length > 30) {
            setError("The name can be up to 30 characters.");
            return;
        }

        onSave(clean);
    };

    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-ink-950/50 backdrop-blur-[2px]"
            onClick={onClose}
        >
            <form
                role="dialog"
                aria-modal="true"
                onSubmit={handleSubmit}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-card shadow-pop border border-surface-line w-full max-w-[420px]"
            >
                <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-surface-line">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-control bg-brand-50 flex items-center justify-center">
                            <Tags size={18} className="text-brand-600" />
                        </div>
                        <div>
                            <h2 className="text-base font-semibold text-slate-900">
                                {editing ? "Rename category" : "Add category"}
                            </h2>
                            <p className="text-xs text-slate-500">
                                {editing
                                    ? "Products in this category get the new name too."
                                    : "It will show in the Category list of Add product."}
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

                <div className="px-6 py-4">
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Category name <span className="text-red-500">*</span>
                    </label>
                    <input
                        autoFocus
                        type="text"
                        value={name}
                        maxLength={30}
                        onChange={(e) => {
                            setName(e.target.value);
                            setError("");
                        }}
                        placeholder="e.g. Frozen"
                        className={`w-full h-10 rounded-control border border-surface-line bg-white px-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-600/10 ${
                            error || serverError ? fieldErrorCls : ""
                        }`}
                    />
                    <FieldError message={error || serverError} />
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
                        {saving ? "Saving..." : editing ? "Save changes" : "Add category"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CategoryFormModal;
