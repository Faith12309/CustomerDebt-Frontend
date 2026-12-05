import { useState, useEffect } from "react";
import { X, Package } from "lucide-react";
import { createProduct, getProducts } from "../services/productService";
import { toast } from "react-hot-toast";
import { getApiErrorMessage } from "../utils/apiError";
import ComboField from "./ComboField";
import { validateSize, productKey, SIZE_HINT } from "../utils/productSize";
import {
    DEFAULT_CATEGORIES,
    DEFAULT_UNITS,
    buildOptions,
} from "../utils/productOptions";

const ProductModal = ({ isOpen, onClose, onSaved }) => {
    const [form, setForm] = useState({
        name: "",
        size: "",
        category: "",
        unit: "",
        price: "",
        stock: "",
    });

    // Categories and units come from the products already saved,
    // so any new one the user adds shows up here next time.
    const [existingProducts, setExistingProducts] = useState([]);

    useEffect(() => {
        if (!isOpen) return;

        getProducts()
            .then(setExistingProducts)
            .catch((error) => console.error(error));
    }, [isOpen]);

    const categoryOptions = buildOptions(
        existingProducts,
        "category",
        DEFAULT_CATEGORIES,
        "Others"
    );
    const unitOptions = buildOptions(existingProducts, "unit", DEFAULT_UNITS);
    // Only real sizes (number + unit) are offered in the list
    const sizeOptions = buildOptions(existingProducts, "size", []).filter(
        (size) => validateSize(size) === ""
    );

    // Other products that have the same name (for example Milo 24g and Milo 300g)
    const sameNameProduct = existingProducts.find(
        (p) =>
            productKey(p.name) === productKey(form.name) &&
            productKey(form.name) !== ""
    );

    if (!isOpen) return null;

    const handleSave = async () => {
        if (!form.name.trim() || !form.price || form.stock === "") {
            toast.error("Please fill in product name, price, and stock.");
            return;
        }

        const sizeProblem = validateSize(form.size);
        if (sizeProblem) {
            toast.error(sizeProblem);
            return;
        }

        if (!form.category) {
            toast.error("Please select or enter a category.");
            return;
        }

        if (sameNameProduct) {
            if (productKey(sameNameProduct.category) !== productKey(form.category)) {
                toast.error(
                    `${sameNameProduct.name} is already in the "${sameNameProduct.category}" category. Products with the same name must use the same category.`
                );
                return;
            }

            if (!form.size.trim()) {
                toast.error(`Add a size to tell this ${sameNameProduct.name} apart from the other one.`);
                return;
            }
        }

        if (!form.unit) {
            toast.error("Please select or enter a unit.");
            return;
        }

        try {
            const existing = await getProducts();

            const normalize = (str) =>
                str.trim().toLowerCase().replace(/\s+/g, "");

            const nameExists = existing.some(
                (p) =>
                    normalize(p.name) === normalize(form.name) &&
                    normalize(p.size || "") === normalize(form.size)
            );

            if (nameExists) {
                toast.error(
                    form.size.trim()
                        ? "This product with the same size already exists."
                        : "A product with this name already exists. Add a size if it is a different variant."
                );
                return;
            }

            await createProduct({
                name: form.name.trim(),
                size: form.size.trim(),
                category: form.category,
                unit: form.unit,
                price: Number(form.price),
                stock: Number(form.stock),
            });

            toast.success("Product added.");
            setForm({ name: "", size: "", category: "", unit: "", price: "", stock: "" });
            onClose();
            if (onSaved) onSaved();
        } catch (error) {
            console.error(error);
            toast.error(getApiErrorMessage(error, "Failed to add product."));
        }
    };

    const labelCls = "block text-sm font-medium text-slate-700 mb-1.5";
    const inputClass =
        "w-full h-10 rounded-control border border-surface-line bg-white px-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-600/10";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/50 backdrop-blur-[2px]">
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="product-modal-title"
                className="relative w-full max-w-lg overflow-hidden rounded-card bg-white shadow-pop border border-surface-line"
            >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-surface-line px-6 py-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-control bg-brand-50 flex items-center justify-center shrink-0">
                            <Package size={18} className="text-brand-600" />
                        </div>
                        <div>
                            <h2
                                id="product-modal-title"
                                className="text-lg font-bold tracking-tight text-slate-900"
                            >
                                Add product
                            </h2>
                            <p className="text-sm text-slate-500">
                                Add a new item to your inventory.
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

                {/* Form */}
                <div className="px-6 py-6 space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                        <div className="col-span-2">
                            <label className={labelCls}>
                                Product name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. Milo"
                                className={inputClass}
                                value={form.name}
                                onChange={(e) => {
                                    const name = e.target.value;
                                    const match = existingProducts.find(
                                        (p) =>
                                            productKey(p.name) === productKey(name) &&
                                            productKey(name) !== ""
                                    );

                                    // Same name as an existing product: use its category
                                    setForm((f) => ({
                                        ...f,
                                        name,
                                        category: match ? match.category : f.category,
                                    }));
                                }}
                            />
                            {sameNameProduct && (
                                <p className="mt-1 text-xs text-amber-700">
                                    {sameNameProduct.name} already exists in{" "}
                                    {sameNameProduct.category}. Add a different size.
                                </p>
                            )}
                        </div>

                        <div>
                            <label className={labelCls}>Size</label>
                            <ComboField
                                className={inputClass}
                                value={form.size}
                                onChange={(size) =>
                                    setForm((f) => ({ ...f, size }))
                                }
                                options={sizeOptions}
                                placeholder="e.g. 24g"
                                format="none"
                                maxLength={20}
                            />
                            <p className="mt-1 text-[11px] text-slate-500">
                                {SIZE_HINT}
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className={labelCls}>
                                Category <span className="text-red-500">*</span>
                            </label>
                            <ComboField
                                className={inputClass}
                                value={form.category}
                                onChange={(category) =>
                                    setForm((f) => ({ ...f, category }))
                                }
                                options={categoryOptions}
                                placeholder="Select or type a category"
                                format="title"
                            />
                        </div>

                        <div>
                            <label className={labelCls}>
                                Unit <span className="text-red-500">*</span>
                            </label>
                            <ComboField
                                className={inputClass}
                                value={form.unit}
                                onChange={(unit) =>
                                    setForm((f) => ({ ...f, unit }))
                                }
                                options={unitOptions}
                                placeholder="Select or type a unit"
                                format="lower"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className={labelCls}>
                                Price <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                                    ₱
                                </span>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    placeholder="0.00"
                                    className={`${inputClass} pl-8 tabular-nums`}
                                    value={form.price}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            price: e.target.value,
                                        })
                                    }
                                />
                            </div>
                        </div>

                        <div>
                            <label className={labelCls}>
                                Stock <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                min="0"
                                placeholder="0"
                                className={`${inputClass} tabular-nums`}
                                value={form.stock}
                                onChange={(e) =>
                                    setForm({ ...form, stock: e.target.value })
                                }
                            />
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-3 px-6 py-5 border-t border-surface-line bg-surface-muted/50">
                    <button
                        onClick={onClose}
                        className="px-5 py-2.5 rounded-control border border-surface-line bg-white text-slate-700 hover:bg-surface-muted font-medium text-sm transition-colors"
                    >
                        Cancel
                    </button>

                    <button
                        onClick={handleSave}
                        className="px-6 py-2.5 rounded-control bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm transition-colors"
                    >
                        Save product
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductModal;