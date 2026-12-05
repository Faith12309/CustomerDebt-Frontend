// Order for the due-date alerts (bell icon and dashboard panel):
// 1. Overdue first. The debt that became overdue most recently is on top.
// 2. Then the debts that are due today or soon, nearest date first.
export function sortAlerts(alerts) {
    const isOverdue = (a) => (a.alertType || "").startsWith("Overdue");
    const time = (a) => new Date(a.dueDate).getTime();

    return [...(alerts || [])].sort((a, b) => {
        const aOverdue = isOverdue(a);
        const bOverdue = isOverdue(b);

        if (aOverdue !== bOverdue) return aOverdue ? -1 : 1;

        return aOverdue ? time(b) - time(a) : time(a) - time(b);
    });
}
