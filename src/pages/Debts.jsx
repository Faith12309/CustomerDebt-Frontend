import { useEffect, useState } from "react";
import { Wallet, AlertTriangle, CheckCircle2, Receipt } from "lucide-react";
import PaymentModal from "../components/PaymentModal";
import { payDebt } from "../services/debtService";
import DebtTable from "../components/DebtTable";
import SearchBar from "../components/SearchBar";
import { getCustomerCreditSales } from "../services/saleService";
import BorrowedProductsModal from "../components/BorrowedProductsModal";
import ConfirmModal from "../components/ConfirmModal";
import { toast } from "react-hot-toast";
import { getApiErrorMessage } from "../utils/apiError";

import {
    getDebts,
    searchDebt,
    deleteDebt
} from "../services/debtService";


const peso = (value) =>
    Number(value ?? 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
        maximumFractionDigits: 0,
    });

const TONES = {
    brand: "bg-brand-50 text-brand-600",
    red: "bg-red-50 text-red-600",
    green: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
};

function StatCard({ icon: Icon, label, value, tone = "brand" }) {
    return (
        <div className="rounded-card border border-surface-line bg-white p-5 shadow-card">
            <div className="flex items-center gap-3">
                <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-control ${TONES[tone]}`}
                >
                    <Icon size={20} />
                </span>
                <p className="truncate text-[13px] font-medium text-slate-500">{label}</p>
            </div>
            <p className="mt-4 truncate text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                {value}
            </p>
        </div>
    );
}

function Debts() {

    const [debts, setDebts] = useState([]);
    const [search, setSearch] = useState("");


    const [isPaymentOpen, setIsPaymentOpen] = useState(false);
    const [selectedPaymentDebt, setSelectedPaymentDebt] = useState(null);

    const [isViewOpen, setIsViewOpen] = useState(false);
    const [customerSales, setCustomerSales] = useState([]);

    const [debtToDelete, setDebtToDelete] = useState(null);

    async function loadDebts() {

        try {

            const data = await getDebts();
            setDebts(data);

        }
        catch (error) {

            console.error(error);

        }

    }

    async function handlePay(paymentAmount) {

        try {

            await payDebt(
                selectedPaymentDebt.id,
                Number(paymentAmount)
            );

            setIsPaymentOpen(false);
            setSelectedPaymentDebt(null);

            await loadDebts();

            toast.success("Payment recorded.");

        }
        catch (error) {

            console.error(error);

            toast.error(getApiErrorMessage(error, "Unable to process payment."));

        }

    }
    useEffect(() => {

        loadDebts();

    }, []);


    // Ask first (popup), delete only after the user confirms
    function handleDelete(debt) {

        setDebtToDelete(debt);

    }

    async function confirmDeleteDebt() {

        if (!debtToDelete) return;

        try {

            await deleteDebt(debtToDelete.id);

            toast.success("Debt deleted.");

            loadDebts();

        }
        catch (error) {

            console.error(error);

            toast.error(getApiErrorMessage(error, "Unable to delete debt."));

        }
        finally {

            setDebtToDelete(null);

        }

    }

    async function handleSearch(e) {

        const keyword = e.target.value;

        setSearch(keyword);

        if (keyword.trim() === "") {

            loadDebts();
            return;

        }

        try {

            const data = await searchDebt(keyword);

            setDebts(data);

        }
        catch (error) {

            console.error(error);

        }

    }
    async function handleViewBorrowedProducts(debt) {
        try {
            const data = await getCustomerCreditSales(debt.customerId);

            setCustomerSales(data);
            setIsViewOpen(true);
        }
        catch (error) {
            console.error(error);
            toast.error("Unable to load borrowed products.");
        }
    }

    const overdueCount = debts.filter((d) => d.isOverdue && d.status !== "Paid").length;
    const paidCount = debts.filter((d) => d.status === "Paid").length;
    const outstandingTotal = debts.reduce(
        (sum, d) => sum + Number(d.remainingBalance || 0),
        0
    );

    return (

        <div className="space-y-6">

            <h1 className="text-[28px] leading-9 font-bold tracking-tight text-slate-900">
                Debts
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">

                <StatCard
                    label="Total debts"
                    value={debts.length}
                    icon={Receipt}
                    tone="brand"
                />

                <StatCard
                    label="Overdue"
                    value={overdueCount}
                    icon={AlertTriangle}
                    tone="red"
                />

                <StatCard
                    label="Paid"
                    value={paidCount}
                    icon={CheckCircle2}
                    tone="green"
                />

                <StatCard
                    label="Outstanding balance"
                    value={peso(outstandingTotal)}
                    icon={Wallet}
                    tone="amber"
                />

            </div>

            <div className="flex justify-between items-center gap-4">

                <div className="flex-1 max-w-md">
                    <SearchBar
                        value={search}
                        onChange={handleSearch}
                        placeholder="Search status..."
                    />
                </div>

            </div>

            <DebtTable
                debts={debts}
                onDelete={handleDelete}
                onPay={(debt) => {
                    setSelectedPaymentDebt(debt);
                    setIsPaymentOpen(true);
                }}
                onView={handleViewBorrowedProducts}
            />

            <PaymentModal
                isOpen={isPaymentOpen}
                debt={selectedPaymentDebt}
                onPay={handlePay}
                onClose={() => {

                    setIsPaymentOpen(false);
                    setSelectedPaymentDebt(null);

                }}
            />
            <ConfirmModal
                isOpen={!!debtToDelete}
                title="Delete debt"
                message={
                    debtToDelete
                        ? `Are you sure you want to delete the debt of ${debtToDelete.customerName || "this customer"}?`
                        : ""
                }
                warning="This action cannot be undone."
                confirmLabel="Delete"
                tone="danger"
                onConfirm={confirmDeleteDebt}
                onClose={() => setDebtToDelete(null)}
            />

            <BorrowedProductsModal
                isOpen={isViewOpen}
                sales={customerSales}
                onClose={() => {
                    setIsViewOpen(false);
                    setCustomerSales([]);
                }}
            />

        </div>

    );

}

export default Debts;