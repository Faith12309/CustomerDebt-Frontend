import { useEffect } from "react";
import { AlertTriangle, HelpCircle } from "lucide-react";

// One popup for every "Are you sure?" question, same look as the delete popups.
// tone="danger" = red (deleting). tone="brand" = blue (normal question).
const ConfirmModal = ({
    isOpen,
    title,
    message,
    warning,
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    tone = "danger",
    loading = false,
    onConfirm,
    onClose,
}) => {
    useEffect(() => {
        if (!isOpen) return;

        const onKey = (e) => {
            if (e.key === "Escape") onClose();
        };

        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const danger = tone === "danger";
    const Icon = danger ? AlertTriangle : HelpCircle;

    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-ink-950/50 backdrop-blur-[2px]"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="confirm-title"
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-card shadow-pop border border-surface-line p-6 w-full max-w-[420px]"
            >
                <div className="flex items-start gap-4">
                    <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                            danger ? "bg-red-50" : "bg-brand-50"
                        }`}
                    >
                        <Icon
                            size={18}
                            className={danger ? "text-red-600" : "text-brand-600"}
                        />
                    </div>

                    <div>
                        <h2
                            id="confirm-title"
                            className="text-lg font-bold tracking-tight text-slate-900"
                        >
                            {title}
                        </h2>
                        {message && (
                            <p className="mt-2 text-sm text-slate-600">{message}</p>
                        )}
                        {warning && (
                            <p className="mt-2 text-sm text-red-600">{warning}</p>
                        )}
                    </div>
                </div>

                <div className="flex justify-end gap-3 mt-6">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="px-4 py-2.5 rounded-control border border-surface-line bg-white text-sm font-medium text-slate-700 hover:bg-surface-muted disabled:opacity-60 transition-colors"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading}
                        autoFocus
                        className={`px-4 py-2.5 rounded-control text-sm font-semibold text-white disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-4 ${
                            danger
                                ? "bg-red-600 hover:bg-red-700 focus-visible:ring-red-600/30"
                                : "bg-brand-600 hover:bg-brand-700 focus-visible:ring-brand-600/30"
                        }`}
                    >
                        {loading ? "Please wait..." : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmModal;
