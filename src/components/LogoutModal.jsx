import { useEffect } from "react";
import { LogOut } from "lucide-react";

// Same look as the other popups (delete user, delete customer).
// Esc or a click on the dark background closes it.
const LogoutModal = ({ isOpen, onClose, onConfirm }) => {
    useEffect(() => {
        if (!isOpen) return;

        const onKey = (e) => {
            if (e.key === "Escape") onClose();
        };

        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-ink-950/50 backdrop-blur-[2px]"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="logout-title"
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-card shadow-pop border border-surface-line p-6 w-full max-w-[420px]"
            >
                <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-brand-50 flex items-center justify-center shrink-0">
                        <LogOut size={18} className="text-brand-600" />
                    </div>

                    <div>
                        <h2
                            id="logout-title"
                            className="text-lg font-bold tracking-tight text-slate-900"
                        >
                            Log out
                        </h2>
                        <p className="mt-2 text-sm text-slate-600">
                            Are you sure you want to log out of your account?
                        </p>
                    </div>
                </div>

                <div className="flex justify-end gap-3 mt-6">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2.5 rounded-control border border-surface-line bg-white text-sm font-medium text-slate-700 hover:bg-surface-muted transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        autoFocus
                        className="px-4 py-2.5 rounded-control bg-brand-600 hover:bg-brand-700 text-sm font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600/30"
                    >
                        Log out
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LogoutModal;
