import { useState } from "react";
import { X, UploadCloud, Loader2, CheckCircle2, AlertCircle, ShieldCheck } from "lucide-react";
import api from "../api/api";
import { getApiErrorMessage } from "../utils/apiError";
import {
    ID_TYPES,
    getIdHint,
    normalizeIdNumber,
    validateIdNumber,
} from "../utils/idFormats";
import FieldError, { fieldErrorCls } from "./FieldError";

const ALLOWED_TYPES = ["image/jpeg", "image/png"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

function buildInitialForm(customer) {
    return {
        fullName: customer?.fullName || "",
        address: customer?.address || "",
        contactNumber: customer?.contactNumber || "",
        idType: customer?.idType || "",
        idNumber: customer?.idNumber || "",
        idImage: customer?.idImage || "",
    };
}

const labelCls = "block text-sm font-medium text-slate-700 mb-1.5";
const fieldCls =
    "w-full h-10 rounded-control border border-surface-line bg-white px-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-600/10";

function CustomerModal({ isOpen, onClose, onSave, customer }) {
    const [form, setForm] = useState(() => buildInitialForm(customer));
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});
    const [idNumberTouched, setIdNumberTouched] = useState(false);

    // The staff member must tick this before saving a new or changed ID
    const [idVerified, setIdVerified] = useState(false);

    // Does the ID need to be checked again? (new customer, or the ID was changed)
    const idChanged =
        !customer ||
        form.idType !== customer.idType ||
        normalizeIdNumber(form.idNumber) !== normalizeIdNumber(customer.idNumber) ||
        form.idImage !== customer.idImage;

    const idNumberError = form.idType
        ? validateIdNumber(form.idType, form.idNumber)
        : "";
    const showIdNumberError =
        !!form.idNumber.trim() && idNumberTouched && !!idNumberError;
    const idNumberLooksOk =
        !!form.idNumber.trim() && !!form.idType && !idNumberError;
    // one message for the ID number: the one from Save, or the live format check
    const idNumberMsg =
        fieldErrors.idNumber || (showIdNumberError ? idNumberError : "");

    const handleChange = (e) => {
        setError("");
        setFieldErrors((prev) => ({ ...prev, [e.target.name]: "" }));
        setForm((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));

        // Changing the ID means it has to be checked again
        if (e.target.name === "idType" || e.target.name === "idNumber") {
            setIdVerified(false);
        }
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        e.target.value = ""; // para ma-select balik ang samang file kung kinahanglan
        if (!file) return;

        if (!ALLOWED_TYPES.includes(file.type)) {
            setFieldErrors((p) => ({ ...p, idImage: "Only JPG, JPEG, or PNG images are allowed." }));
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            setFieldErrors((p) => ({ ...p, idImage: "Image is too large. Maximum size is 5MB." }));
            return;
        }

        try {
            setError("");
            setFieldErrors((p) => ({ ...p, idImage: "" }));
            setUploading(true);

            const formData = new FormData();
            formData.append("file", file);

            // Uses the same server as the rest of the app (live or local)
            const { data } = await api.post("/Customer/upload-id", formData);

            setForm((prev) => ({
                ...prev,
                idImage: data.imageUrl,
            }));
            setIdVerified(false);
        } catch (err) {
            setFieldErrors((p) => ({
                ...p,
                idImage: getApiErrorMessage(err, "Image upload failed. Please try again."),
            }));
        } finally {
            setUploading(false);
        }
    };

    const handleRemoveImage = () => {
        setForm((prev) => ({ ...prev, idImage: "" }));
        setIdVerified(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (saving) return;
        setError("");

        // Check every field at once, so each empty one shows its own message
        const errors = {};
        if (!form.fullName.trim()) errors.fullName = "Please enter the full name.";
        if (!form.contactNumber)
            errors.contactNumber = "Please enter the contact number.";
        else if (form.contactNumber.length !== 11)
            errors.contactNumber = "Contact number must be 11 digits.";
        if (!form.address.trim()) errors.address = "Please enter the address.";
        if (!form.idType) errors.idType = "Please select an ID type.";
        if (!form.idNumber.trim()) errors.idNumber = "Please enter the ID number.";
        else if (idNumberError) {
            errors.idNumber = idNumberError;
            setIdNumberTouched(true);
        }
        if (uploading)
            errors.idImage = "Please wait for the image upload to finish.";
        else if (!form.idImage)
            errors.idImage = "Please upload a valid ID image.";
        if (idChanged && !idVerified)
            errors.idVerified =
                "Please tick the box to confirm you checked the ID and it matches the details.";

        setFieldErrors(errors);
        if (Object.keys(errors).length > 0) {
            // bring the first error into view if the form is scrolled
            requestAnimationFrame(() =>
                document
                    .querySelector("#customer-form [data-field-error]")
                    ?.scrollIntoView({ block: "center", behavior: "smooth" })
            );
            return;
        }

        setSaving(true);
        try {
            const result = await onSave({ ...form, idVerified: idChanged && idVerified });
            if (result?.error) {
                setError(result.error);
                setSaving(false);
            }
            // kung success, ang parent mo-close sa modal
        } catch {
            setError("Unable to save customer. Please try again.");
            setSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/50 backdrop-blur-[2px]">
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="customer-modal-title"
                className="relative w-full max-w-3xl max-h-[calc(100vh-2rem)] flex flex-col overflow-hidden rounded-card bg-white shadow-pop border border-surface-line"
            >
                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-surface-line px-8 py-4 shrink-0">
                    <div>
                        <h2
                            id="customer-modal-title"
                            className="text-xl font-bold tracking-tight text-slate-900"
                        >
                            {customer ? "Edit customer" : "Add customer"}
                        </h2>
                        <p className="text-sm text-slate-500 mt-0.5">
                            Enter customer details and upload a valid ID.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 -mr-2 rounded-control text-slate-400 hover:bg-surface-muted hover:text-slate-700 transition-colors"
                        aria-label="Close modal"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Modal Body / Form */}
                <form
                    id="customer-form"
                    onSubmit={handleSubmit}
                    noValidate
                    className="px-8 py-4 space-y-4 overflow-y-auto"
                >
                    {/* Section 1: Personal Details */}
                    <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-slate-900">
                            Personal information
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className={labelCls}>
                                    Full name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="fullName"
                                    value={form.fullName}
                                    onChange={(e) => {
                                        const filtered = e.target.value.replace(/[^A-Za-z\u00D1\u00F1.'\- ]/g, "");
                                        handleChange({ target: { name: "fullName", value: filtered } });
                                    }}
                                    placeholder="e.g. Juan Dela Cruz"
                                    maxLength={100}
                                    className={`${fieldCls} ${fieldErrors.fullName ? fieldErrorCls : ""}`}
                                />
                                <FieldError message={fieldErrors.fullName} />
                            </div>

                            <div>
                                <label className={labelCls}>
                                    Contact number <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="contactNumber"
                                    value={form.contactNumber}
                                    onChange={(e) => {
                                        const filtered = e.target.value.replace(/[^0-9]/g, "");
                                        handleChange({ target: { name: "contactNumber", value: filtered } });
                                    }}
                                    placeholder="09XXXXXXXXX"
                                    maxLength={11}
                                    className={`${fieldCls} tabular-nums ${fieldErrors.contactNumber ? fieldErrorCls : ""}`}
                                />
                                <FieldError message={fieldErrors.contactNumber} />
                            </div>
                        </div>

                        <div>
                            <label className={labelCls}>
                                Address <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="address"
                                value={form.address}
                                onChange={handleChange}
                                placeholder="Enter complete address"
                                maxLength={255}
                                className={`${fieldCls} ${fieldErrors.address ? fieldErrorCls : ""}`}
                            />
                            <FieldError message={fieldErrors.address} />
                        </div>
                    </div>

                    {/* Section 2: ID Information & Upload */}
                    <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-slate-900">
                            Identification and verification
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className={labelCls}>
                                    ID type <span className="text-red-500">*</span>
                                </label>
                                <select
                                    name="idType"
                                    value={form.idType}
                                    onChange={handleChange}
                                    className={`${fieldCls} ${fieldErrors.idType ? fieldErrorCls : ""}`}
                                >
                                    <option value="">Select valid ID</option>
                                    {ID_TYPES.map((type) => (
                                        <option key={type} value={type}>
                                            {type}
                                        </option>
                                    ))}
                                </select>
                                <FieldError message={fieldErrors.idType} />
                            </div>

                            <div>
                                <label className={labelCls}>
                                    ID number <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="idNumber"
                                    value={form.idNumber}
                                    onChange={(e) => {
                                        const cleaned = e.target.value
                                            .toUpperCase()
                                            .replace(/[^A-Z0-9\-\s/]/g, "");
                                        handleChange({
                                            target: { name: "idNumber", value: cleaned },
                                        });
                                    }}
                                    onBlur={() => setIdNumberTouched(true)}
                                    placeholder={getIdHint(form.idType)}
                                    maxLength={40}
                                    className={`${fieldCls} ${idNumberMsg ? fieldErrorCls : ""}`}
                                />
                                <FieldError message={idNumberMsg} />
                                {!idNumberMsg && idNumberLooksOk && (
                                    <p className="mt-1.5 flex items-center gap-1 text-xs text-emerald-600">
                                        <CheckCircle2 size={13} /> Format looks correct.
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Upload Area */}
                        <div>
                            <label className={labelCls}>
                                Upload valid ID <span className="text-red-500">*</span>
                            </label>

                            {!form.idImage ? (
                                <div className={`relative border-2 border-dashed rounded-card px-4 py-3 bg-surface-muted/50 hover:border-brand-500 hover:bg-brand-50/40 transition-colors group cursor-pointer ${fieldErrors.idImage ? "border-red-400" : "border-surface-line"}`}>
                                    <input
                                        id="upload-id"
                                        type="file"
                                        accept="image/jpeg,image/png"
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        onChange={handleFileChange}
                                        disabled={uploading}
                                    />
                                    <div className="flex items-center justify-center gap-3 pointer-events-none">
                                        <div className="w-10 h-10 shrink-0 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                                            {uploading ? (
                                                <Loader2 size={22} className="animate-spin" />
                                            ) : (
                                                <UploadCloud size={22} />
                                            )}
                                        </div>

                                        <div className="text-left">
                                            <p className="font-semibold text-slate-700 text-sm">
                                                {uploading ? "Uploading ID..." : "Click or drag file to upload"}
                                            </p>
                                            <p className="text-xs text-slate-500 mt-0.5">
                                                JPG, JPEG, or PNG (max size 5MB)
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                /* Uploaded Preview Card */
                                <div className="relative border border-surface-line rounded-card p-3 bg-surface-muted/50 flex items-center gap-4">
                                    <img
                                        src={form.idImage}
                                        alt="Customer ID"
                                        className="w-16 h-16 object-cover rounded-control border border-surface-line shadow-card shrink-0"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-1.5 text-emerald-600 font-semibold text-sm">
                                            <CheckCircle2 size={16} />
                                            Upload successful
                                        </div>
                                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                                            Valid ID image attached.
                                        </p>
                                        <div className="mt-2.5 flex items-center gap-4">
                                            <label
                                                htmlFor="upload-id-change"
                                                className="text-xs font-semibold text-brand-600 hover:text-brand-700 cursor-pointer"
                                            >
                                                Change image
                                            </label>
                                            <input
                                                id="upload-id-change"
                                                type="file"
                                                accept="image/jpeg,image/png"
                                                className="hidden"
                                                onChange={handleFileChange}
                                            />
                                            <button
                                                type="button"
                                                onClick={handleRemoveImage}
                                                className="text-xs font-semibold text-red-500 hover:text-red-600 transition-colors"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                            <FieldError message={fieldErrors.idImage} />
                        </div>

                        {/* Staff confirmation: the person at the counter is responsible for this check */}
                        {idChanged ? (
                            <label
                                className={`flex items-start gap-3 rounded-card border p-3 cursor-pointer transition-colors ${
                                    idVerified
                                        ? "border-emerald-300 bg-emerald-50/60"
                                        : fieldErrors.idVerified
                                          ? "border-red-400 bg-red-50/40"
                                          : "border-surface-line bg-surface-muted/50 hover:border-brand-500"
                                }`}
                            >
                                <input
                                    type="checkbox"
                                    checked={idVerified}
                                    onChange={(e) => {
                                        setError("");
                                        setFieldErrors((p) => ({ ...p, idVerified: "" }));
                                        setIdVerified(e.target.checked);
                                    }}
                                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-600"
                                />
                                <span>
                                    <span className="block text-sm font-semibold text-slate-900">
                                        I checked the ID
                                    </span>
                                    <span className="mt-0.5 block text-xs leading-4 text-slate-500">
                                        The ID is valid and matches the details above. My
                                        name and the time are saved as the one who checked it.
                                    </span>
                                    {fieldErrors.idVerified && (
                                        <span
                                            role="alert"
                                            data-field-error
                                            className="mt-1.5 block text-xs text-red-600"
                                        >
                                            {fieldErrors.idVerified}
                                        </span>
                                    )}
                                </span>
                            </label>
                        ) : (
                            customer?.idVerifiedBy && (
                                <div className="flex items-center gap-2 rounded-control border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-sm text-emerald-700">
                                    <ShieldCheck size={16} className="shrink-0" />
                                    <span>
                                        ID checked by{" "}
                                        <span className="font-semibold">{customer.idVerifiedBy}</span>
                                        {customer.idVerifiedAt && (
                                            <> on {new Date(customer.idVerifiedAt).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" })}</>
                                        )}
                                        .
                                    </span>
                                </div>
                            )
                        )}
                    </div>
                </form>

                {/* Error message - naa sa gawas sa scroll area para kanunay makita */}
                {error && (
                    <div
                        role="alert"
                        className="mx-8 mb-4 flex items-start gap-2 rounded-control border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 shrink-0"
                    >
                        <AlertCircle size={16} className="mt-0.5 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-3 px-8 py-4 border-t border-surface-line bg-surface-muted/50 shrink-0">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-5 py-2.5 rounded-control border border-surface-line bg-white text-slate-700 hover:bg-surface-muted font-medium text-sm transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        form="customer-form"
                        disabled={uploading || saving}
                        className="px-6 py-2.5 rounded-control bg-brand-600 hover:bg-brand-700 disabled:opacity-50 disabled:pointer-events-none text-white font-semibold text-sm transition-colors inline-flex items-center gap-2"
                    >
                        {saving && <Loader2 size={16} className="animate-spin" />}
                        {customer ? "Update customer" : "Save customer"}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default CustomerModal;