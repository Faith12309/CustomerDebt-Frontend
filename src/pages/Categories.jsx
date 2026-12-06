import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Tags } from "lucide-react";
import { toast } from "react-hot-toast";
import {
    getCategories,
    createCategory,
    renameCategory,
    deleteCategory,
} from "../services/categoryService";
import { getApiErrorMessage } from "../utils/apiError";
import CategoryFormModal from "../components/CategoryFormModal";
import ConfirmModal from "../components/ConfirmModal";

const Categories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    // null = closed, {} = add new, {id, name} = rename
    const [formTarget, setFormTarget] = useState(null);
    const [saving, setSaving] = useState(false);
    const [serverError, setServerError] = useState("");

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const loadCategories = async () => {
        try {
            setCategories(await getCategories());
        } catch (error) {
            toast.error(getApiErrorMessage(error, "Failed to load categories."));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCategories();
    }, []);

    const closeForm = () => {
        setFormTarget(null);
        setServerError("");
    };

    const handleSave = async (name) => {
        const renaming = Boolean(formTarget?.id);

        try {
            setSaving(true);
            setServerError("");

            if (renaming) await renameCategory(formTarget.id, name);
            else await createCategory(name);

            toast.success(renaming ? "Category renamed." : "Category added.");
            closeForm();
            loadCategories();
        } catch (error) {
            setServerError(getApiErrorMessage(error, "Failed to save the category."));
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        try {
            setDeleting(true);
            await deleteCategory(deleteTarget.id);
            toast.success("Category deleted.");
            setDeleteTarget(null);
            loadCategories();
        } catch (error) {
            toast.error(getApiErrorMessage(error, "Failed to delete the category."));
            setDeleteTarget(null);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div>
            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <div>
                    <h1 className="text-[28px] leading-9 font-bold tracking-tight text-slate-900">
                        Categories
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        {categories.length} {categories.length === 1 ? "category" : "categories"}
                    </p>
                </div>

                <button
                    onClick={() => setFormTarget({})}
                    className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white px-4 py-2.5 rounded-control text-sm font-semibold transition-colors"
                >
                    <Plus size={16} />
                    Add category
                </button>
            </div>

            <div className="bg-white rounded-card shadow-card border border-surface-line overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-surface-muted/60 border-b border-surface-line">
                                <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500">
                                    Category
                                </th>
                                <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500">
                                    Products
                                </th>
                                <th className="text-center px-6 py-3 text-xs font-semibold text-slate-500">
                                    Actions
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {categories.length > 0 ? (
                                categories.map((c, index) => (
                                    <tr
                                        key={c.id}
                                        className={`hover:bg-surface-muted/70 transition-colors ${
                                            index !== categories.length - 1
                                                ? "border-b border-surface-line"
                                                : ""
                                        }`}
                                    >
                                        <td className="px-6 py-4">
                                            <span className="inline-block px-2.5 py-1 rounded-full text-sm font-medium bg-brand-50 text-brand-700">
                                                {c.name}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4 text-slate-600 tabular-nums">
                                            {c.productCount}
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className="flex justify-center gap-1">
                                                <button
                                                    onClick={() => setFormTarget(c)}
                                                    title="Rename category"
                                                    className="p-2 rounded-control text-slate-400 hover:bg-brand-50 hover:text-brand-600 transition-colors"
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                                <button
                                                    onClick={() => setDeleteTarget(c)}
                                                    disabled={c.productCount > 0}
                                                    title={
                                                        c.productCount > 0
                                                            ? "Move its products to another category first"
                                                            : "Delete category"
                                                    }
                                                    className="p-2 rounded-lg text-red-600 hover:bg-red-100 hover:text-red-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={3} className="px-6 py-16 text-center">
                                        <Tags size={28} className="mx-auto text-slate-300" />
                                        <p className="mt-3 text-sm text-slate-500">
                                            {loading
                                                ? "Loading categories..."
                                                : "No categories yet. Add the first one."}
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {formTarget !== null && (
                <CategoryFormModal
                    isOpen
                    category={formTarget.id ? formTarget : null}
                    saving={saving}
                    serverError={serverError}
                    onSave={handleSave}
                    onClose={closeForm}
                />
            )}

            <ConfirmModal
                isOpen={deleteTarget !== null}
                title="Delete category?"
                message={`"${deleteTarget?.name}" will be removed from the Category list.`}
                confirmLabel="Delete"
                loading={deleting}
                onConfirm={handleDelete}
                onClose={() => setDeleteTarget(null)}
            />
        </div>
    );
};

export default Categories;
