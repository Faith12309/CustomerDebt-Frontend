import { ShieldCheck, User } from "lucide-react";

// Read-only role box. There is only one Admin (the store owner),
// so a role is shown here instead of being chosen.
const RoleNotice = ({ role, note }) => {
    const isAdmin = role === "Admin";
    const Icon = isAdmin ? ShieldCheck : User;

    return (
        <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Role
            </label>
            <div className="flex items-start gap-3 rounded-control border border-surface-line bg-surface-muted/60 p-3">
                <div className="w-8 h-8 rounded-control bg-white border border-surface-line flex items-center justify-center shrink-0">
                    <Icon size={16} className="text-brand-600" />
                </div>
                <div>
                    <p className="text-sm font-semibold text-slate-900">
                        {isAdmin ? "Admin (store owner)" : "Staff"}
                    </p>
                    <p className="mt-0.5 text-xs leading-4 text-slate-500">
                        {note}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default RoleNotice;
