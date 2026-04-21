const STORAGE_KEYS = {
    session: "finance-session",
    authError: "finance-auth-error",
};
const session = (() => {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.session) || "null");
    }
    catch {
        return null;
    }
})();
if (!session) {
    localStorage.setItem(STORAGE_KEYS.authError, "Please log in before opening the dashboard.");
    window.location.href = "login.html";
}
const sidebar = document.querySelector("#sidebar");
const menuToggle = document.querySelector("#menuToggle");
const navItems = Array.from(document.querySelectorAll(".nav-item"));
const pageTitle = document.querySelector("#pageTitle");
const authWarning = document.querySelector("#authWarning");
const logoutButton = document.querySelector("#logoutButton");
const routeButtons = Array.from(document.querySelectorAll("[data-route]"));
const totals = {
    balance: 0,
    income: 0,
    expenses: 0,
    pots: 0,
    paidBills: 0,
    totalUpcoming: 0,
    dueSoon: 0,
};
const moneyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
});
const compactMoneyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
});
const setText = (selector, value) => {
    const element = document.querySelector(selector);
    if (element) {
        element.textContent = value;
    }
};
const renderTotals = () => {
    setText("[data-total-balance]", moneyFormatter.format(totals.balance));
    setText("[data-income]", moneyFormatter.format(totals.income));
    setText("[data-expenses]", moneyFormatter.format(totals.expenses));
    setText("[data-pots]", compactMoneyFormatter.format(totals.pots));
    setText("[data-paid-bills]", moneyFormatter.format(totals.paidBills));
    setText("[data-total-upcoming]", moneyFormatter.format(totals.totalUpcoming));
    setText("[data-due-soon]", moneyFormatter.format(totals.dueSoon));
};
const setActiveSection = (nextSection) => {
    navItems.forEach((item) => {
        const isActive = item.dataset.section === nextSection;
        item.classList.toggle("is-active", isActive);
        item.setAttribute("aria-current", isActive ? "page" : "false");
    });
    if (pageTitle) {
        pageTitle.textContent = nextSection;
    }
};
const pendingError = localStorage.getItem(STORAGE_KEYS.authError);
if (pendingError && authWarning) {
    authWarning.textContent = pendingError;
    authWarning.classList.add("is-visible");
    localStorage.removeItem(STORAGE_KEYS.authError);
}
menuToggle?.addEventListener("click", () => {
    sidebar?.classList.toggle("is-collapsed");
});
logoutButton?.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEYS.session);
    localStorage.setItem(STORAGE_KEYS.authError, "You have been logged out.");
    window.location.href = "login.html";
});
routeButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const nextPage = button.dataset.route;
        if (nextPage) {
            window.location.href = nextPage;
            return;
        }
        const nextSection = button.dataset.section ?? "Overview";
        setActiveSection(nextSection);
    });
});
navItems.forEach((item) => {
    item.addEventListener("click", () => {
        const nextPage = item.dataset.route;
        if (nextPage) {
            window.location.href = nextPage;
            return;
        }
        const nextSection = item.dataset.section ?? "Overview";
        setActiveSection(nextSection);
    });
});
renderTotals();
setActiveSection("Overview");
