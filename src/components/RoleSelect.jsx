import { ShieldCheck, User } from "lucide-react";

const roles = [
    {
        value: "Admin",
        title: "Admin",
        text: "Full access, including User Accounts.",
        Icon: ShieldCheck,
    },
    {
        value: "Staff",
        title: "Staff",
        text: "Daily work: customers, debts, products and sales.",
        Icon: User,
    },
];

const RoleSelect = ({ value, onChange }) => (
    <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Role
        </label>
        <div className="grid grid-cols-2 gap-3">
            {roles.map(({ value: v, title, text, Icon }) => {
                const active = value === v;

                return (
                    <button
                        key={v}
                        type="button"
                        onClick={() => onChange(v)}
                        aria-pressed={active}
                        className={`rounded-control border p-3 text-left transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600/20 ${
                            active
                                ? "border-brand-600 bg-brand-50 ring-1 ring-brand-600"
                                : "border-surface-line bg-white hover:bg-surface-muted"
                        }`}
                    >
                        <span className="flex items-center gap-2">
                            <Icon
                                size={16}
                                className={active ? "text-brand-600" : "text-slate-400"}
                            />
                            <span
                                className={`text-sm font-semibold ${
                                    active ? "text-brand-700" : "text-slate-800"
                                }`}
                            >
                                {title}
                            </span>
                        </span>
                        <span className="mt-1 block text-xs leading-4 text-slate-500">
                            {text}
                        </span>
                    </button>
                );
            })}
        </div>
    </div>
);

export default RoleSelect;
