import { AlertCircle } from "lucide-react";

/* Red message shown directly under a form field */
export const fieldErrorCls =
    "border-red-400 focus:border-red-500 focus:ring-red-500/10";

export default function FieldError({ message }) {
    if (!message) return null;

    return (
        <p
            role="alert"
            data-field-error
            className="mt-1.5 flex items-start gap-1 text-xs text-red-600"
        >
            <AlertCircle size={13} className="mt-px shrink-0" />
            <span>{message}</span>
        </p>
    );
}
