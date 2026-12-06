import { useEffect, useState } from "react";
import { Plus, Pencil, Power, Building2 } from "lucide-react";
import { toast } from "react-hot-toast";
import { getStores, createStore, updateStore } from "../services/storeService";
import { getApiErrorMessage } from "../utils/apiError";
import StoreFormModal from "../components/StoreFormModal";
import ConfirmModal from "../components/ConfirmModal";

const Stores = () => {
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(true);

    // null = closed, {} = add new, store object = edit
    const [formTarget, setFormTarget] = useState(null);
    const [saving, setSaving] = useState(false);
    const [serverError, setServerError] = useState("");

    const [toggleTarget, setToggleTarget] = useState(null);
    const [toggling, setToggling] = useState(false);

    const loadStores = async () => {
        try {
            setStores(await getStores());
        } catch (error) {
            toast.error(getApiErrorMessage(error, "Failed to load stores."));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadStores();
    }, []);

    const closeForm = () => {
        setFormTarget(null);
        setServerError("");
    };

    const handleSave = async (data) => {
        const editing = Boolean(formTarget?.id);

        try {
            setSaving(true);
            setServerError("");

            if (editing)
                await updateStore(formTarget.id, {
                    name: data.name,
                    isActive: formTarget.isActive,
                });
            else await createStore(data);

            toast.success(editing ? "Store updated." : "Store created.");
            closeForm();
            loadStores();
        } catch (error) {
            setServerError(getApiErrorMessage(error, "Failed to save the store."));
        } finally {
            setSaving(false);
        }
    };

    const handleToggle = async () => {
        try {
            setToggling(true);
            await updateStore(toggleTarget.id, {
                name: toggleTarget.name,
                isActive: !toggleTarget.isActive,
            });
            toast.success(toggleTarget.isActive ? "Store turned off." : "Store turned on.");
            setToggleTarget(null);
            loadStores();
        } catch (error) {
            toast.error(getApiErrorMessage(error, "Failed to update the store."));
            setToggleTarget(null);
        } finally {
            setToggling(false);
        }
    };

    const th = "text-left px-6 py-3 text-xs font-semibold text-slate-500";

    return (
        <div>
            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <div>
                    <h1 className="text-[28px] leading-9 font-bold tracking-tight text-slate-900">
                        Stores
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        {stores.length} {stores.length === 1 ? "store" : "stores"} using TindaTrack
                    </p>
                </div>

                <button
                    onClick={() => setFormTarget({})}
                    className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white px-4 py-2.5 rounded-control text-sm font-semibold transition-colors"
                >
                    <Plus size={16} />
                    Add store
                </button>
            </div>

            <div className="bg-white rounded-card shadow-card border border-surface-line overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-surface-muted/60 border-b border-surface-line">
                                <th className={th}>Store</th>
                                <th className={th}>Admin</th>
                                <th className={th}>Users</th>
                                <th className={th}>Products</th>
                                <th className={th}>Customers</th>
                                <th className={th}>Status</th>
                                <th className="text-center px-6 py-3 text-xs font-semibold text-slate-500">
                                    Actions
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {stores.length > 0 ? (
                                stores.map((s, index) => (
                                    <tr
                                        key={s.id}
                                        className={`hover:bg-surface-muted/70 transition-colors ${
                                            index !== stores.length - 1
                                                ? "border-b border-surface-line"
                                                : ""
                                        }`}
                                    >
                                        <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                                            {s.name}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            <div>{s.adminUsername || "-"}</div>
                                            <div className="text-xs text-slate-400">
                                                {s.adminEmail || ""}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 tabular-nums">
                                            {s.userCount}
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 tabular-nums">
                                            {s.productCount}
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 tabular-nums">
                                            {s.customerCount}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
                                                    s.isActive
                                                        ? "bg-emerald-50 text-emerald-700"
                                                        : "bg-slate-100 text-slate-500"
                                                }`}
                                            >
                                                {s.isActive ? "Active" : "Inactive"}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex justify-center gap-1">
                                                <button
                                                    onClick={() => setFormTarget(s)}
                                                    title="Edit store"
                                                    className="p-2 rounded-control text-slate-400 hover:bg-brand-50 hover:text-brand-600 transition-colors"
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                                <button
                                                    onClick={() => setToggleTarget(s)}
                                                    title={s.isActive ? "Turn off store" : "Turn on store"}
                                                    className={`p-2 rounded-control transition-colors ${
                                                        s.isActive
                                                            ? "text-red-600 hover:bg-red-100"
                                                            : "text-emerald-600 hover:bg-emerald-50"
                                                    }`}
                                                >
                                                    <Power size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={7} className="px-6 py-16 text-center">
                                        <Building2 size={28} className="mx-auto text-slate-300" />
                                        <p className="mt-3 text-sm text-slate-500">
                                            {loading
                                                ? "Loading stores..."
                                                : "No stores yet. Add the first one."}
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {formTarget !== null && (
                <StoreFormModal
                    isOpen
                    store={formTarget.id ? formTarget : null}
                    saving={saving}
                    serverError={serverError}
                    onSave={handleSave}
                    onClose={closeForm}
                />
            )}

            <ConfirmModal
                isOpen={toggleTarget !== null}
                title={toggleTarget?.isActive ? "Turn off this store?" : "Turn on this store?"}
                message={
                    toggleTarget?.isActive
                        ? `"${toggleTarget?.name}" will not be able to log in until you turn it on again. Its data is kept.`
                        : `"${toggleTarget?.name}" will be able to log in again.`
                }
                confirmLabel={toggleTarget?.isActive ? "Turn off" : "Turn on"}
                loading={toggling}
                onConfirm={handleToggle}
                onClose={() => setToggleTarget(null)}
            />
        </div>
    );
};

export default Stores;
