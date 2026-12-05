import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "react-hot-toast";

import CustomerTable from "../components/CustomerTable";
import SearchBar from "../components/SearchBar";
import CustomerModal from "../components/CustomerModal";
import ViewCustomerModal from "../components/ViewCustomerModal";
import DeleteCustomerModal from "../components/DeleteCustomerModal";
import ConfirmModal from "../components/ConfirmModal";

import {
    getCustomers,
    searchCustomer,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    getCustomerDebts,
    getArchivedCustomers,
    restoreCustomer,
    deleteArchivedCustomer,
    deleteAllArchivedCustomers
} from "../services/customerService";

const normalize = (s) => (s || "").trim().toLowerCase().replace(/\s+/g, " ");

// Kuhaon ang message gikan sa backend (axios o fetch), kung naa
function getErrorMessage(error) {
    const data = error?.response?.data;

    if (typeof data === "string" && data) return data;
    if (data?.message) return data.message;

    if (data?.errors) {
        const first = Object.values(data.errors).flat()[0];
        if (first) return first;
    }

    return "Unable to save customer. Please try again.";
}

const formatPeso = (amount) =>
    `₱${Number(amount).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;

// Message to show when the server refuses to delete a customer
function getDeleteErrorMessage(error) {
    const data = error?.response?.data;

    if (typeof data === "string" && data) return data;
    if (data?.message) return data.message;

    return "Unable to delete this customer right now. Please try again.";
}

const role = localStorage.getItem("role");

function Customers() {
    const [customers, setCustomers] = useState([]);
    const [search, setSearch] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [isViewOpen, setIsViewOpen] = useState(false);

    // "active" or "archived" tab
    const [view, setView] = useState("active");
    const [archivedCustomers, setArchivedCustomers] = useState([]);
    const [restoreTarget, setRestoreTarget] = useState(null);
    const [isRestoring, setIsRestoring] = useState(false);
    // Permanent delete: a customer object, "all", or null
    const [purgeTarget, setPurgeTarget] = useState(null);
    const [isPurging, setIsPurging] = useState(false);

    // Delete popup: which customer, and "confirm" or "blocked" mode
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleteMode, setDeleteMode] = useState("confirm");
    const [deleteMessage, setDeleteMessage] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);

    async function loadCustomers() {
        try {
            const data = await getCustomers();
            setCustomers(data);
        } catch (error) {
            console.error(error);
        }
    }

    async function loadArchived() {
        try {
            const data = await getArchivedCustomers();
            setArchivedCustomers(data);
        } catch (error) {
            console.error(error);
            toast.error("Unable to load archived customers.");
        }
    }

    function switchView(next) {
        setView(next);
        setSearch("");
        if (next === "archived") {
            loadArchived();
        } else {
            loadCustomers();
        }
    }

    async function confirmRestore() {
        if (!restoreTarget) return;
        setIsRestoring(true);
        try {
            const result = await restoreCustomer(restoreTarget.id);
            toast.success(result?.message || "Customer restored.");
            setRestoreTarget(null);
            await loadArchived();
        } catch (error) {
            toast.error(getErrorMessage(error));
        } finally {
            setIsRestoring(false);
        }
    }

    async function confirmPurge() {
        if (!purgeTarget) return;
        setIsPurging(true);
        try {
            const result =
                purgeTarget === "all"
                    ? await deleteAllArchivedCustomers()
                    : await deleteArchivedCustomer(purgeTarget.id);
            toast.success(result?.message || "Deleted.");
            setPurgeTarget(null);
            await loadArchived();
        } catch (error) {
            toast.error(getErrorMessage(error));
        } finally {
            setIsPurging(false);
        }
    }

    async function handleSearch(e) {
        const keyword = e.target.value;
        setSearch(keyword);

        // Archived tab: filter the list we already have
        if (view === "archived") return;

        if (keyword.trim() === "") {
            await loadCustomers();
            return;
        }

        try {
            const data = await searchCustomer(keyword);
            setCustomers(data);
        } catch (error) {
            console.error(error);
        }
    }

    // Mo-return ug { error } kung naay problema, o {} kung success.
    async function handleSave(customer) {
        try {
            // Full list gikan sa server (dili ang filtered nga search result)
            const allCustomers = await getCustomers();

            const duplicate = allCustomers.some(
                (c) =>
                    normalize(c.fullName) === normalize(customer.fullName) &&
                    c.id !== selectedCustomer?.id
            );

            if (duplicate) {
                return { error: "A customer with this name already exists." };
            }

            if (!customer.idImage) {
                return { error: "Valid ID image is required." };
            }

            const payload = {
                ...customer,
                fullName: customer.fullName.trim().replace(/\s+/g, " "),
                address: customer.address.trim(),
                idNumber: customer.idNumber.trim(),
            };

            if (selectedCustomer) {
                await updateCustomer(selectedCustomer.id, payload);
            } else {
                await addCustomer(payload);
            }

            await loadCustomers();
            setIsModalOpen(false);
            setSelectedCustomer(null);
            return {};
        } catch (error) {
            console.error(error);
            return { error: getErrorMessage(error) };
        }
    }

    function closeDeleteModal() {
        setDeleteTarget(null);
        setDeleteMode("confirm");
        setDeleteMessage("");
        setIsDeleting(false);
    }

    // Step 1: the trash icon is clicked.
    // If the customer still owes money, show the "can't delete" popup right away.
    async function handleDelete(customer) {
        try {
            const debts = await getCustomerDebts(customer.id);

            const unpaid = debts.filter(
                (d) => d.status !== "Paid" && Number(d.remainingBalance) > 0
            );

            if (unpaid.length > 0) {
                const balance = unpaid.reduce(
                    (sum, d) => sum + Number(d.remainingBalance),
                    0
                );

                setDeleteTarget(customer);
                setDeleteMode("blocked");
                setDeleteMessage(
                    `${customer.fullName} still has an unpaid balance of ${formatPeso(balance)}. ` +
                    "Please settle the debt first before deleting this customer."
                );
                return;
            }
        } catch (error) {
            // If this check fails, the server still protects the customer
            console.error(error);
        }

        setDeleteTarget(customer);
        setDeleteMode("confirm");
        setDeleteMessage("");
    }

    // Step 2: the user confirms the delete.
    async function confirmDelete() {
        if (!deleteTarget) return;

        setIsDeleting(true);

        try {
            const result = await deleteCustomer(deleteTarget.id);
            await loadCustomers();
            toast.success(
                result?.message ||
                    (result?.archived
                        ? `${deleteTarget.fullName} was archived.`
                        : `${deleteTarget.fullName} was removed.`)
            );
            closeDeleteModal();
        } catch (error) {
            console.error(error);
            setIsDeleting(false);
            setDeleteMode("blocked");
            setDeleteMessage(getDeleteErrorMessage(error));
        }
    }

    useEffect(() => {
        loadCustomers();
    }, []);

    const shownCustomers =
        view === "archived"
            ? archivedCustomers.filter((c) =>
                normalize(c.fullName).includes(normalize(search))
            )
            : customers;

    return (
        <div>
            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <div>
                    <h1 className="text-[28px] leading-9 font-bold tracking-tight text-slate-900">
                        Customers
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        {shownCustomers.length}{" "}
                        {view === "archived" ? "archived " : ""}
                        {shownCustomers.length === 1 ? "customer" : "customers"}
                    </p>
                </div>

                <button
                    onClick={() => {
                        setSelectedCustomer(null);
                        setIsModalOpen(true);
                    }}
                    className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2.5 rounded-control text-sm font-semibold flex items-center gap-2 transition-colors"
                >
                    <Plus size={18} />
                    Add customer
                </button>
            </div>

            <div className="flex gap-1 mb-4 border-b border-surface-line">
                {[
                    { key: "active", label: "Active" },
                    { key: "archived", label: "Archived" },
                ].map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => switchView(tab.key)}
                        className={`px-4 py-2 text-sm font-semibold -mb-px border-b-2 transition-colors ${view === tab.key
                            ? "border-brand-600 text-brand-700"
                            : "border-transparent text-slate-500 hover:text-slate-800"
                            }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {view === "archived" && role === "Admin" && archivedCustomers.length > 0 && (
                <div className="mb-4">
                    <button
                        onClick={() => setPurgeTarget("all")}
                        className="px-4 py-2 rounded-control text-sm font-semibold text-red-600 border border-red-200 hover:bg-red-50 transition-colors"
                    >
                        Delete all archived ({archivedCustomers.length})
                    </button>
                </div>
            )}

            <div className="mb-6">
                <SearchBar
                    value={search}
                    onChange={handleSearch}
                    placeholder="Search customer..."
                />
            </div>

            <CustomerTable
                customers={shownCustomers}
                archived={view === "archived"}
                onRestore={setRestoreTarget}
                onPermanentDelete={setPurgeTarget}
                onView={(customer) => {
                    setSelectedCustomer(customer);
                    setIsViewOpen(true);
                }}
                onEdit={(customer) => {
                    setSelectedCustomer(customer);
                    setIsModalOpen(true);
                }}
                onDelete={handleDelete}
            />

            {/* Conditional render: mo-mount ug bag-o ang form matag open,
                so mo-reset ang form ug husto ang data sa Edit. */}
            {isModalOpen && (
                <CustomerModal
                    isOpen={isModalOpen}
                    customer={selectedCustomer}
                    onSave={handleSave}
                    onClose={() => {
                        setIsModalOpen(false);
                        setSelectedCustomer(null);
                    }}
                />
            )}

            <DeleteCustomerModal
                isOpen={!!deleteTarget}
                customer={deleteTarget}
                mode={deleteMode}
                message={deleteMessage}
                isDeleting={isDeleting}
                onClose={closeDeleteModal}
                onConfirm={confirmDelete}
            />

            <ConfirmModal
                isOpen={!!restoreTarget}
                tone="brand"
                title="Restore customer?"
                message={`${restoreTarget?.fullName || "This customer"} will show again in the Active list and can be used for new sales and debts.`}
                confirmLabel="Restore"
                loading={isRestoring}
                onConfirm={confirmRestore}
                onClose={() => setRestoreTarget(null)}
            />

            <ConfirmModal
                isOpen={!!purgeTarget}
                tone="danger"
                title={purgeTarget === "all" ? "Delete all archived customers?" : "Delete customer permanently?"}
                message={
                    purgeTarget === "all"
                        ? `All ${archivedCustomers.length} archived customers will be erased.`
                        : `${purgeTarget?.fullName || "This customer"} will be erased.`
                }
                warning="Their past debts and sales are erased too, so reports and totals will change. This cannot be undone."
                confirmLabel="Delete permanently"
                loading={isPurging}
                onConfirm={confirmPurge}
                onClose={() => setPurgeTarget(null)}
            />

            <ViewCustomerModal
                isOpen={isViewOpen}
                customer={selectedCustomer}
                onClose={() => {
                    setIsViewOpen(false);
                    setSelectedCustomer(null);
                }}
            />
        </div>
    );
}

export default Customers;