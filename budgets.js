const STORAGE_KEYS = {
    session: "finance-session",
    authError: "finance-auth-error",
    budgets: "finance-budgets",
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
    localStorage.setItem(STORAGE_KEYS.authError, "Please log in before opening the budgets page.");
    window.location.href = "login.html";
}
const authWarning = document.querySelector("#authWarning");
const logoutButton = document.querySelector("#logoutButton");
const routeButtons = Array.from(document.querySelectorAll("[data-route]"));
const openBudgetModalButton = document.querySelector("#openBudgetModal");
const closeBudgetModalButton = document.querySelector("#closeBudgetModal");
const budgetModal = document.querySelector("#budgetModal");
const budgetForm = document.querySelector("#budgetForm");
const budgetCategory = document.querySelector("#budgetCategory");
const budgetAmount = document.querySelector("#budgetAmount");
const budgetTheme = document.querySelector("#budgetTheme");
const formMessage = document.querySelector("#formMessage");
const emptyBudgetMessage = document.querySelector("#emptyBudgetMessage");
const budgetsGrid = document.querySelector("#budgetsGrid");
const readBudgets = () => {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.budgets) || "[]");
    }
    catch {
        return [];
    }
};
const writeBudgets = (budgets) => {
    localStorage.setItem(STORAGE_KEYS.budgets, JSON.stringify(budgets));
};
const readUserBudgets = () => {
    return readBudgets().filter((budget) => budget.userEmail === session?.email);
};
const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
});
const setMessage = (message, isSuccess = false) => {
    if (!formMessage) {
        return;
    }
    formMessage.textContent = message;
    formMessage.classList.toggle("is-success", isSuccess);
};
const openModal = () => {
    if (!budgetModal) {
        return;
    }
    budgetModal.hidden = false;
    document.body.style.overflow = "hidden";
    setMessage("");
};
const closeModal = () => {
    if (!budgetModal) {
        return;
    }
    budgetModal.hidden = true;
    document.body.style.overflow = "";
    budgetForm?.reset();
    setMessage("");
};
const renderBudgets = () => {
    if (!budgetsGrid || !emptyBudgetMessage) {
        return;
    }
    const budgets = readUserBudgets();
    budgetsGrid.innerHTML = "";
    emptyBudgetMessage.style.display = budgets.length ? "none" : "block";
    budgets.forEach((budget) => {
        const card = document.createElement("article");
        card.className = "budget-card";
        const spent = 0;
        const progress = Math.min(100, Math.round((spent / budget.maximumSpend) * 100));
        card.innerHTML = `
            <div class="budget-card__header">
                <div class="budget-card__title">
                    <span class="budget-card__dot" style="background:${budget.theme}"></span>
                    <span>${budget.category}</span>
                </div>
            </div>
            <p class="budget-card__amount">${formatter.format(budget.maximumSpend)}</p>
            <div class="budget-progress">
                <div class="budget-progress__fill" style="width:${progress}%; background:${budget.theme}"></div>
            </div>
            <p class="budget-card__meta">Spent ${formatter.format(spent)} of ${formatter.format(budget.maximumSpend)}</p>
        `;
        budgetsGrid.append(card);
    });
};
const pendingError = localStorage.getItem(STORAGE_KEYS.authError);
if (pendingError && authWarning) {
    authWarning.textContent = pendingError;
    authWarning.classList.add("is-visible");
    localStorage.removeItem(STORAGE_KEYS.authError);
}
routeButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const nextPage = button.dataset.route;
        if (nextPage) {
            window.location.href = nextPage;
        }
    });
});
logoutButton?.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEYS.session);
    localStorage.setItem(STORAGE_KEYS.authError, "You have been logged out.");
    window.location.href = "login.html";
});
openBudgetModalButton?.addEventListener("click", openModal);
closeBudgetModalButton?.addEventListener("click", closeModal);
budgetModal?.addEventListener("click", (event) => {
    if (event.target === budgetModal) {
        closeModal();
    }
});
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && budgetModal && !budgetModal.hidden) {
        closeModal();
    }
});
budgetForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const category = budgetCategory?.value || "";
    const maximumSpend = Number(budgetAmount?.value || 0);
    const theme = budgetTheme?.value || "";
    if (!category || !maximumSpend || !theme) {
        setMessage("Please complete every budget field before submitting.");
        return;
    }
    const existingBudgets = readUserBudgets();
    if (existingBudgets.some((budget) => budget.category === category)) {
        setMessage("You already created a budget for this category.");
        return;
    }
    const budgets = readBudgets();
    budgets.unshift({
        id: crypto.randomUUID(),
        userEmail: session?.email || "",
        category,
        maximumSpend,
        theme,
        createdAt: new Date().toISOString(),
    });
    writeBudgets(budgets);
    renderBudgets();
    setMessage("Budget saved.", true);
    window.setTimeout(closeModal, 500);
});
renderBudgets();
