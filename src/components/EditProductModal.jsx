import { useState, useEffect } from "react";
import { X, Pencil } from "lucide-react";
import { Link } from "react-router-dom";
import { updateProduct, getProducts } from "../services/productService";
import { getCategories } from "../services/categoryService";
import { toast } from "react-hot-toast";
import { getApiErrorMessage } from "../utils/apiError";
import ComboField from "./ComboField";
import { validateSize, productKey, SIZE_HINT } from "../utils/productSize";
import { DEFAULT_UNITS, buildOptions } from "../utils/productOptions";

const labelCls = "block text-sm font-medium text-slate-700 mb-1.5";
const fieldCls =
    "w-full h-10 rounded-control border border-surface-line bg-white px-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-600/10";

const EditProductModal = ({ isOpen, onClose, product, onSaved }) => {
    const [form, setForm] = useState({
        name: "",
        size: "",
        category: "",
        unit: "",
        price: "",
    });

    useEffect(() => {
        if (product) {
            setForm({
                name: product.name || "",
                size: product.size || "",
                category: product.category || "",
                unit: product.unit || "",
                price: product.price ?? "",
            });
        }
    }, [product]);

    // Units come from the products already saved.
    const [existingProducts, setExistingProducts] = useState([]);

    // Categories are the ones the Admin saved in the Categories page
    const [categories, setCategories] = useState([]);
    const isAdmin = localStorage.getItem("role") === "Admin";

    useEffect(() => {
        if (!isOpen) return;

        getProducts()
            .then(setExistingProducts)
            .catch((error) => console.error(error));

        getCategories()
            .then(setCategories)
            .catch((error) => console.error(error));
    }, [isOpen]);

    const categoryOptions = categories.map((c) => c.name);
    const unitOptions = buildOptions(existingProducts, "unit", DEFAULT_UNITS);
    // Only real sizes (number + unit) are offered in the list
    const sizeOptions = buildOptions(existingProducts, "size", []).filter(
        (size) => validateSize(size) === ""
    );

    // Other products that have the same name (for example Milo 24g and Milo 300g)
    const sameNameProducts = existingProducts.filter(
        (p) =>
            productKey(p.name) === productKey(form.name) &&
            productKey(form.name) !== "" &&
            p.id !== (typeof product !== "undefined" && product ? product.id : 0)
    );
    const sameNameProduct = sameNameProducts[0];

    const handleSave = async () => {
        if (!form.name.trim()) {
            toast.error("Product name is required.");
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
            if (!sameNameProducts.some((p) => productKey(p.category) === productKey(form.category))) {
                toast.error(
                    `${sameNameProduct.name} is already in the "${sameNameProduct.category}" category. Products with the same name must use the same category.`
                );
                return;
            }

            if (!form.size.trim()) {
                toast.error(`Add a size to tell this ${sameNameProduct.name} apart from the other one.`);
                return;
            }

            if (sameNameProducts.some((p) => productKey(p.size) === productKey(form.size))) {
                toast.error(`${form.name.trim()} ${form.size.trim()} already exists.`);
                return;
            }
        }

        if (!form.unit) {
            toast.error("Please select or enter a unit.");
            return;
        }

        if (form.price === "" || Number(form.price) < 0) {
            toast.error("Please enter a valid price.");
            return;
        }

        try {
            await updateProduct(product.id, {
                name: form.name.trim(),
                size: form.size.trim(),
                category: form.category,
                unit: form.unit,
                price: Number(form.price),
                stock: product.stock,
            });

            toast.success("Product updated.");
            onClose();
            if (onSaved) onSaved();
        } catch (error) {
            console.error(error);
            toast.error(getApiErrorMessage(error, "Failed to update product."));
        }
    };

    if (!isOpen || !product) return null;

    return (
        <div className="fixed inset-0 bg-ink-950/50 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="edit-product-title"
                className="bg-white w-full max-w-lg rounded-card shadow-pop border border-surface-line overflow-hidden"
            >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-surface-line px-6 py-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-control bg-brand-50 flex items-center justify-center shrink-0">
                            <Pencil size={18} className="text-brand-600" />
                        </div>
                        <div>
                            <h2
                                id="edit-product-title"
                                className="text-lg font-bold tracking-tight text-slate-900"
                            >
                                Edit product
                            </h2>
                            <p className="text-sm text-slate-500">
                                Update the details of this item.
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

                <div className="px-6 py-6 space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                        <div className="col-span-2">
                            <label className={labelCls}>Product name</label>
                            <input
                                type="text"
                                value={form.name}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        name: e.target.value,
                                    })
                                }
                                className={fieldCls}
                            />
                        </div>

                        <div>
                            <label className={labelCls}>Size</label>
                            <ComboField
                                className={fieldCls}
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
                            <select
                                className={fieldCls}
                                value={form.category}
                                onChange={(e) =>
                                    setForm((f) => ({ ...f, category: e.target.value }))
                                }
                            >
                                <option value="">Select a category</option>
                                {categoryOptions.map((name) => (
                                    <option key={name} value={name}>
                                        {name}
                                    </option>
                                ))}
                            </select>
                            <p className="mt-1 text-[11px] text-slate-500">
                                {isAdmin ? (
                                    <>
                                        Need a new one?{" "}
                                        <Link to="/categories" className="font-semibold text-brand-600 hover:underline">
                                            Add it in Categories
                                        </Link>
                                        .
                                    </>
                                ) : (
                                    "Need a new category? Ask the Admin to add it."
                                )}
                            </p>
                        </div>

                        <div>
                            <label className={labelCls}>
                                Unit <span className="text-red-500">*</span>
                            </label>
                            <ComboField
                                className={fieldCls}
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

                    <div>
                        <label className={labelCls}>Price</label>
                        <div className="relative">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                                ₱
                            </span>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={form.price}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        price: e.target.value,
                                    })
                                }
                                className={`${fieldCls} pl-8 tabular-nums`}
                            />
                        </div>
                    </div>
                </div>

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
                        Save changes
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EditProductModal;