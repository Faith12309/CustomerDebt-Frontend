import { useEffect, useRef, useState } from "react";
import { ChevronDown, Plus, Check } from "lucide-react";

const clean = (text) => (text || "").trim().replace(/\s+/g, " ");

const toTitleCase = (text) =>
    text.toLowerCase().replace(/(^|\s)\S/g, (match) => match.toUpperCase());

// A dropdown where the user can pick an existing option OR type a new one.
// format="title" -> "personal care" becomes "Personal Care"
// format="lower" -> "KG" becomes "kg"
// format="none"  -> only extra spaces are removed ("1L" stays "1L")
const ComboField = ({
    value,
    onChange,
    options,
    placeholder,
    className,
    format = "title",
    maxLength = 30,
}) => {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState(value || "");
    const [active, setActive] = useState(0);
    const wrapRef = useRef(null);

    // Keep the text in sync when the value changes from outside
    // (for example when the Edit form opens or the form is reset)
    useEffect(() => {
        setQuery(value || "");
    }, [value]);

    const normalize = (text) => {
        const cleaned = clean(text);
        if (format === "none") return cleaned;
        return format === "lower" ? cleaned.toLowerCase() : toTitleCase(cleaned);
    };

    const typed = clean(query);
    const exact = options.find((o) => o.toLowerCase() === typed.toLowerCase());

    const matches = typed
        ? options.filter((o) => o.toLowerCase().includes(typed.toLowerCase()))
        : options;

    const items = matches.map((label) => ({ label, isNew: false }));

    if (typed && !exact) {
        items.push({ label: normalize(typed), isNew: true });
    }

    // Save whatever is typed when the user clicks away
    const commitTyped = () => {
        if (!typed) {
            onChange("");
            setQuery("");
        } else {
            const finalValue = exact || normalize(typed);
            onChange(finalValue);
            setQuery(finalValue);
        }
        setOpen(false);
    };

    useEffect(() => {
        if (!open) return;

        const handleOutside = (e) => {
            if (wrapRef.current && !wrapRef.current.contains(e.target)) {
                commitTyped();
            }
        };

        document.addEventListener("mousedown", handleOutside);
        return () => document.removeEventListener("mousedown", handleOutside);
    });

    const pick = (item) => {
        onChange(item.label);
        setQuery(item.label);
        setOpen(false);
    };

    const handleKeyDown = (e) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            setActive((i) => Math.min(i + 1, items.length - 1));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((i) => Math.max(i - 1, 0));
        } else if (e.key === "Enter") {
            e.preventDefault();
            if (open && items[active]) pick(items[active]);
            else commitTyped();
        } else if (e.key === "Escape") {
            setQuery(value || "");
            setOpen(false);
        } else if (e.key === "Tab") {
            commitTyped();
        }
    };

    return (
        <div ref={wrapRef} className="relative">
            <input
                type="text"
                role="combobox"
                aria-expanded={open}
                aria-autocomplete="list"
                autoComplete="off"
                value={query}
                maxLength={maxLength}
                placeholder={placeholder}
                className={`${className} pr-9`}
                onFocus={() => setOpen(true)}
                onChange={(e) => {
                    setQuery(e.target.value);
                    setOpen(true);
                    setActive(0);
                }}
                onKeyDown={handleKeyDown}
            />

            <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            {open && (
                <ul
                    role="listbox"
                    className="absolute z-20 mt-1 max-h-40 w-full overflow-auto rounded-control border border-surface-line bg-white py-1 shadow-pop"
                >
                    {items.length === 0 && (
                        <li className="px-3 py-2 text-sm text-slate-400">
                            Type to add a new one
                        </li>
                    )}

                    {items.map((item, index) => (
                        <li
                            key={`${item.isNew ? "new-" : ""}${item.label}`}
                            role="option"
                            aria-selected={
                                !item.isNew &&
                                item.label.toLowerCase() === (value || "").toLowerCase()
                            }
                            onMouseDown={(e) => {
                                e.preventDefault();
                                pick(item);
                            }}
                            onMouseEnter={() => setActive(index)}
                            className={`flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-sm ${
                                index === active ? "bg-brand-50 text-brand-700" : "text-slate-700"
                            }`}
                        >
                            {item.isNew ? (
                                <span className="flex items-center gap-2 font-medium">
                                    <Plus size={14} />
                                    Add &quot;{item.label}&quot;
                                </span>
                            ) : (
                                <>
                                    <span>{item.label}</span>
                                    {item.label.toLowerCase() ===
                                        (value || "").toLowerCase() && (
                                        <Check size={14} className="text-brand-600" />
                                    )}
                                </>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default ComboField;
