import { AlertTriangle, Ban } from "lucide-react";

// mode "confirm" = ask before removing the customer
// mode "blocked" = cannot remove the customer (still owes money)
const DeleteCustomerModal = ({
    isOpen,
    customer,
    mode = "confirm",
    message = "",
    isDeleting = false,
    onClose,
    onConfirm
}) => {

    if (!isOpen || !customer) return null;

    const isBlocked = mode === "blocked";

    return (
        <div className="fixed inset-0 bg-ink-950/50 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-customer-title"
                className="bg-white rounded-card shadow-pop border border-surface-line p-6 w-full max-w-[420px]"
            >

                <div className="flex items-start gap-4">

                    <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                            isBlocked ? "bg-amber-50" : "bg-red-50"
                        }`}
                    >
                        {isBlocked ? (
                            <Ban size={18} className="text-amber-600" />
                        ) : (
                            <AlertTriangle size={18} className="text-red-600" />
                        )}
                    </div>

                    <div>

                        <h2
                            id="delete-customer-title"
                            className="text-lg font-bold tracking-tight text-slate-900"
                        >
                            {isBlocked ? "Can't remove customer" : "Remove customer"}
                        </h2>

                        {isBlocked ? (
                            <p className="mt-2 text-sm text-slate-600">
                                {message}
                            </p>
                        ) : (
                            <>
                                <p className="mt-2 text-sm text-slate-600">
                                    Are you sure you want to remove
                                    <span className="font-semibold text-slate-900">
                                        {" "}{customer.fullName}
                                    </span>?
                                </p>

                                <p className="text-sm text-slate-500 mt-2">
                                    If this customer has past debts or sales, they are
                                    archived (hidden from the list) and your records stay
                                    correct. Otherwise they are deleted.
                                </p>
                            </>
                        )}

                    </div>

                </div>

                <div className="flex justify-end gap-3 mt-6">

                    {isBlocked ? (
                        <button
                            onClick={onClose}
                            className="px-4 py-2.5 rounded-control bg-brand-600 hover:bg-brand-700 text-sm font-semibold text-white transition-colors"
                        >
                            Got it
                        </button>
                    ) : (
                        <>
                            <button
                                onClick={onClose}
                                disabled={isDeleting}
                                className="px-4 py-2.5 rounded-control border border-surface-line bg-white text-sm font-medium text-slate-700 hover:bg-surface-muted transition-colors disabled:opacity-60"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={onConfirm}
                                disabled={isDeleting}
                                className="px-4 py-2.5 rounded-control bg-red-600 hover:bg-red-700 text-sm font-semibold text-white transition-colors disabled:opacity-60"
                            >
                                {isDeleting ? "Removing..." : "Remove"}
                            </button>
                        </>
                    )}

                </div>

            </div>

        </div>
    );
};

export default DeleteCustomerModal;
