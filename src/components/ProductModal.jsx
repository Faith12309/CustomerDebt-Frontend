import { useState, useEffect } from "react";
import { X, Package } from "lucide-react";
import { Link } from "react-router-dom";
import { createProduct, getProducts } from "../services/productService";
import { getCategories } from "../services/categoryService";
import { toast } from "react-hot-toast";
import { getApiErrorMessage } from "../utils/apiError";
import ComboField from "./ComboField";
import FieldError, { fieldErrorCls } from "./FieldError";
import { validateSize, productKey, SIZE_HINT } from "../utils/productSize";
import { DEFAULT_UNITS, buildOptions } from "../utils/productOptions";

const ProductModal = ({ isOpen, onClose, onSaved }) => {
    const [form, setForm] = useState({
        name: "",
        size: "",
        category: "",
        unit: "",
        price: "",
        stock: "",
    });

    // Error message for each field, shown directly under that field
    const [errors, setErrors] = useState({});
    const clearError = (name) => setErrors((e) => ({ ...e, [name]: "" }));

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
    const sameNameProduct = existingProducts.find(
        (p) =>
            productKey(p.name) === productKey(form.name) &&
            productKey(form.name) !== ""
    );

    if (!isOpen) return null;

    const handleSave = async () => {
        // Check every field at once, so each problem shows under its own field
        const found = {};

        if (!form.name.trim()) found.name = "Please enter the product name.";

        const sizeProblem = validateSize(form.size);
        if (sizeProblem) found.size = sizeProblem;

        if (!form.category) {
            found.category = "Please select or enter a category.";
        }

        if (sameNameProduct) {
            if (
                form.category &&
                productKey(sameNameProduct.category) !== productKey(form.category)
            ) {
                found.category = `${sameNameProduct.name} is already in the "${sameNameProduct.category}" category. Products with the same name must use the same category.`;
            }

            if (!found.size && !form.size.trim()) {
                found.size = `Add a size to tell this ${sameNameProduct.name} apart from the other one.`;
            }
        }

        if (!form.unit) found.unit = "Please select or enter a unit.";
        if (!form.price) found.price = "Please enter the price.";
        if (form.stock === "") found.stock = "Please enter the stock.";

        setErrors(found);
        if (Object.keys(found).length > 0) {
            requestAnimationFrame(() =>
                document
                    .querySelector("#product-modal-body [data-field-error]")
                    ?.scrollIntoView({ block: "center", behavior: "smooth" })
            );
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
                const message = form.size.trim()
                    ? "This product with the same size already exists."
                    : "A product with this name already exists. Add a size if it is a different variant.";
                setErrors(form.size.trim() ? { size: message } : { name: message });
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
            setErrors({});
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
                className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-card bg-white shadow-pop border border-surface-line"
            >
                {/* Header */}
                <div className="flex shrink-0 items-center justify-between border-b border-surface-line px-6 py-5">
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
                <div id="product-modal-body" className="space-y-4 overflow-y-auto px-6 py-6">
                    <div className="grid grid-cols-3 gap-4">
                        <div className="col-span-2">
                            <label className={labelCls}>
                                Product name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. Milo"
                                className={`${inputClass} ${errors.name ? fieldErrorCls : ""}`}
                                value={form.name}
                                onChange={(e) => {
                                    clearError("name");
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
                            <FieldError message={errors.name} />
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
                                className={`${inputClass} ${errors.size ? fieldErrorCls : ""}`}
                                value={form.size}
                                onChange={(size) => {
                                    clearError("size");
                                    setForm((f) => ({ ...f, size }));
                                }}
                                options={sizeOptions}
                                placeholder="e.g. 24g"
                                format="none"
                                maxLength={20}
                            />
                            {errors.size ? (
                                <FieldError message={errors.size} />
                            ) : (
                                <p className="mt-1 text-[11px] text-slate-500">
                                    {SIZE_HINT}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className={labelCls}>
                                Category <span className="text-red-500">*</span>
                            </label>
                            <select
                                className={`${inputClass} ${errors.category ? fieldErrorCls : ""}`}
                                value={form.category}
                                onChange={(e) => {
                                    clearError("category");
                                    setForm((f) => ({ ...f, category: e.target.value }));
                                }}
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
                            <FieldError message={errors.category} />
                        </div>

                        <div>
                            <label className={labelCls}>
                                Unit <span className="text-red-500">*</span>
                            </label>
                            <ComboField
                                className={`${inputClass} ${errors.unit ? fieldErrorCls : ""}`}
                                value={form.unit}
                                onChange={(unit) => {
                                    clearError("unit");
                                    setForm((f) => ({ ...f, unit }));
                                }}
                                options={unitOptions}
                                placeholder="Select or type a unit"
                                format="lower"
                            />
                            <FieldError message={errors.unit} />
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
                                    className={`${inputClass} pl-8 tabular-nums ${errors.price ? fieldErrorCls : ""}`}
                                    value={form.price}
                                    onChange={(e) => {
                                        clearError("price");
                                        setForm({
                                            ...form,
                                            price: e.target.value,
                                        });
                                    }}
                                />
                            </div>
                            <FieldError message={errors.price} />
                        </div>

                        <div>
                            <label className={labelCls}>
                                Stock <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                min="0"
                                placeholder="0"
                                className={`${inputClass} tabular-nums ${errors.stock ? fieldErrorCls : ""}`}
                                value={form.stock}
                                onChange={(e) => {
                                    clearError("stock");
                                    setForm({ ...form, stock: e.target.value });
                                }}
                            />
                            <FieldError message={errors.stock} />
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex shrink-0 justify-end gap-3 px-6 py-5 border-t border-surface-line bg-surface-muted/50">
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