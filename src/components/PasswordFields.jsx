import { useState } from "react";
import { Eye, EyeOff, Check, Circle } from "lucide-react";
import { getPasswordRules } from "../utils/passwordRules";

const labelCls = "block text-sm font-medium text-slate-700 mb-1.5";
const inputCls =
    "w-full h-10 rounded-control border bg-white pl-3 pr-10 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:ring-4";

const strengthInfo = [
    { text: "", bar: "bg-slate-200", textCls: "text-slate-400" },
    { text: "Very weak", bar: "bg-red-500", textCls: "text-red-600" },
    { text: "Weak", bar: "bg-orange-500", textCls: "text-orange-600" },
    { text: "Fair", bar: "bg-amber-500", textCls: "text-amber-600" },
    { text: "Good", bar: "bg-lime-500", textCls: "text-lime-600" },
    { text: "Strong", bar: "bg-emerald-500", textCls: "text-emerald-600" },
];

// Password + confirm password with a show/hide eye, a live checklist and a strength bar.
// optional = true is used when editing: leaving it blank means "keep the current password".
const PasswordFields = ({
    password,
    confirm,
    onPasswordChange,
    onConfirmChange,
    label = "Password",
    optional = false,
    submitted = false,
}) => {
    const [show, setShow] = useState(false);

    const rules = getPasswordRules(password);
    const score = rules.filter((r) => r.ok).length;
    const strength = password ? strengthInfo[score] : strengthInfo[0];
    const typing = password.length > 0;
    const mismatch = confirm.length > 0 && password !== confirm;
    const confirmMissing = submitted && typing && confirm.length === 0;

    const borderFor = (bad) =>
        bad
            ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
            : "border-surface-line focus:border-brand-600 focus:ring-brand-600/10";

    const eye = (
        <button
            type="button"
            onClick={() => setShow(!show)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors"
        >
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
    );

    return (
        <div className="space-y-3">
            <div>
                <label className={labelCls}>
                    {label}{" "}
                    {optional ? (
                        <span className="text-slate-400 text-xs font-normal">
                            (leave blank to keep current)
                        </span>
                    ) : (
                        <span className="text-red-500">*</span>
                    )}
                </label>
                <div className="relative">
                    <input
                        type={show ? "text" : "password"}
                        className={`${inputCls} ${borderFor(false)}`}
                        placeholder="Enter a strong password"
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => onPasswordChange(e.target.value)}
                    />
                    {eye}
                </div>
            </div>

            {typing && (
                <div className="rounded-control border border-surface-line bg-surface-muted/60 p-3">
                    <div className="flex items-center gap-3">
                        <div className="flex flex-1 gap-1">
                            {[1, 2, 3, 4, 5].map((n) => (
                                <span
                                    key={n}
                                    className={`h-1.5 flex-1 rounded-full transition-colors ${
                                        n <= score ? strength.bar : "bg-slate-200"
                                    }`}
                                />
                            ))}
                        </div>
                        <span className={`text-xs font-semibold ${strength.textCls}`}>
                            {strength.text}
                        </span>
                    </div>

                    <ul className="mt-2.5 grid grid-cols-1 gap-1 sm:grid-cols-2">
                        {rules.map((rule) => (
                            <li
                                key={rule.label}
                                className={`flex items-center gap-1.5 text-xs transition-colors ${
                                    rule.ok ? "text-emerald-600" : "text-slate-500"
                                }`}
                            >
                                {rule.ok ? (
                                    <Check size={13} className="shrink-0" />
                                ) : (
                                    <Circle size={13} className="shrink-0 opacity-40" />
                                )}
                                {rule.label}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            <div>
                <label className={labelCls}>
                    Confirm password{" "}
                    {!optional && <span className="text-red-500">*</span>}
                </label>
                <div className="relative">
                    <input
                        type={show ? "text" : "password"}
                        className={`${inputCls} ${borderFor(mismatch || confirmMissing)}`}
                        placeholder="Type the password again"
                        autoComplete="new-password"
                        value={confirm}
                        onChange={(e) => onConfirmChange(e.target.value)}
                    />
                    {eye}
                </div>

                {mismatch && (
                    <p className="mt-1.5 text-xs text-red-600">Passwords do not match.</p>
                )}
                {confirmMissing && !mismatch && (
                    <p className="mt-1.5 text-xs text-red-600">Please confirm the password.</p>
                )}
                {!mismatch && confirm.length > 0 && password === confirm && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-emerald-600">
                        <Check size={13} /> Passwords match.
                    </p>
                )}
            </div>
        </div>
    );
};

export default PasswordFields;
