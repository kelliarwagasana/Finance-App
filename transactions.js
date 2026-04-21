const STORAGE_KEYS = {
    session: "finance-session",
    authError: "finance-auth-error",
    transactions: "finance-transactions",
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
    localStorage.setItem(STORAGE_KEYS.authError, "Please log in before opening the transactions page.");
    window.location.href = "login.html";
}
const PAGE_SIZE = 5;
const authWarning = document.querySelector("#authWarning");
const logoutButton = document.querySelector("#logoutButton");
const openModalButton = document.querySelector("#openTransactionModal");
const closeModalButton = document.querySelector("#closeTransactionModal");
const transactionModal = document.querySelector("#transactionModal");
const transactionForm = document.querySelector("#transactionForm");
const nameInput = document.querySelector("#transactionName");
const dateInput = document.querySelector("#transactionDate");
const categoryInput = document.querySelector("#transactionCategory");
const amountInput = document.querySelector("#transactionAmount");
const recurringInput = document.querySelector("#transactionRecurring");
const nameCounter = document.querySelector("#nameCounter");
const formMessage = document.querySelector("#formMessage");
const searchInput = document.querySelector("#searchInput");
const sortSelect = document.querySelector("#sortSelect");
const categoryFilter = document.querySelector("#categoryFilter");
const rowsContainer = document.querySelector("#transactionsRows");
const prevPageButton = document.querySelector("#prevPageButton");
const nextPageButton = document.querySelector("#nextPageButton");
const pageIndicator = document.querySelector("#pageIndicator");
const routeButtons = Array.from(document.querySelectorAll("[data-route]"));
let currentPage = 1;
const currencyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
});
const dateFormatter = new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
});
const readTransactions = () => {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.transactions) || "[]");
    }
    catch {
        return [];
    }
};
const writeTransactions = (transactions) => {
    localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
};
const readUserTransactions = () => {
    return readTransactions().filter((transaction) => transaction.userEmail === session?.email);
};
const setMessage = (message, isSuccess = false) => {
    if (!formMessage) {
        return;
    }
    formMessage.textContent = message;
    formMessage.classList.toggle("is-success", isSuccess);
};
const updateNameCounter = () => {
    if (!nameInput || !nameCounter) {
        return;
    }
    const remaining = 30 - nameInput.value.length;
    nameCounter.textContent = `${remaining} characters left`;
};
const populateCategoryFilter = () => {
    if (!categoryFilter) {
        return;
    }
    const userTransactions = readUserTransactions();
    const categories = Array.from(new Set(userTransactions.map((transaction) => transaction.category))).sort();
    const selectedValue = categoryFilter.value;
    categoryFilter.innerHTML = '<option value="all">All Transactions</option>';
    categories.forEach((category) => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        categoryFilter.append(option);
    });
    categoryFilter.value = categories.includes(selectedValue) || selectedValue === "all" ? selectedValue : "all";
};
const getVisibleTransactions = () => {
    const searchTerm = searchInput?.value.trim().toLowerCase() || "";
    const selectedCategory = categoryFilter?.value || "all";
    const sortValue = sortSelect?.value || "latest";
    const transactions = readUserTransactions()
        .filter((transaction) => {
        const matchesSearch = !searchTerm
            || transaction.name.toLowerCase().includes(searchTerm)
            || transaction.category.toLowerCase().includes(searchTerm);
        const matchesCategory = selectedCategory === "all" || transaction.category === selectedCategory;
        return matchesSearch && matchesCategory;
    })
        .sort((left, right) => {
        if (sortValue === "oldest") {
            return new Date(left.date).getTime() - new Date(right.date).getTime();
        }
        if (sortValue === "highest") {
            return right.amount - left.amount;
        }
        if (sortValue === "lowest") {
            return left.amount - right.amount;
        }
        if (sortValue === "az") {
            return left.name.localeCompare(right.name);
        }
        return new Date(right.date).getTime() - new Date(left.date).getTime();
    });
    return transactions;
};
const renderTransactions = () => {
    if (!rowsContainer || !pageIndicator || !prevPageButton || !nextPageButton) {
        return;
    }
    const visibleTransactions = getVisibleTransactions();
    const totalPages = Math.max(1, Math.ceil(visibleTransactions.length / PAGE_SIZE));
    currentPage = Math.min(currentPage, totalPages);
    const pageItems = visibleTransactions.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    rowsContainer.innerHTML = "";
    if (!pageItems.length) {
        rowsContainer.innerHTML = '<div class="empty-state">No results.</div>';
    }
    else {
        pageItems.forEach((transaction) => {
            const row = document.createElement("article");
            row.className = "transaction-row";
            const amountClass = transaction.category === "Income" ? "amount amount--positive" : "amount amount--negative";
            const amountPrefix = transaction.category === "Income" ? "+" : "-";
            const recurringLabel = transaction.recurring ? "Recurring" : "One-time";
            row.innerHTML = `
                <div>
                    <strong class="transaction-name">${transaction.name}</strong>
                    <span class="transaction-meta">${recurringLabel}</span>
                </div>
                <div><span class="transaction-pill">${transaction.category}</span></div>
                <div>${dateFormatter.format(new Date(transaction.date))}</div>
                <div class="align-right ${amountClass}">${amountPrefix}${currencyFormatter.format(transaction.amount)}</div>
            `;
            rowsContainer.append(row);
        });
    }
    pageIndicator.textContent = `Page ${currentPage} of ${totalPages}`;
    prevPageButton.disabled = currentPage === 1;
    nextPageButton.disabled = currentPage === totalPages;
};
const openModal = () => {
    if (!transactionModal) {
        return;
    }
    transactionModal.hidden = false;
    document.body.style.overflow = "hidden";
    setMessage("");
    updateNameCounter();
    window.setTimeout(() => nameInput?.focus(), 20);
};
const closeModal = () => {
    if (!transactionModal) {
        return;
    }
    transactionModal.hidden = true;
    document.body.style.overflow = "";
    transactionForm?.reset();
    setMessage("");
    updateNameCounter();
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
openModalButton?.addEventListener("click", openModal);
closeModalButton?.addEventListener("click", closeModal);
transactionModal?.addEventListener("click", (event) => {
    if (event.target === transactionModal) {
        closeModal();
    }
});
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && transactionModal && !transactionModal.hidden) {
        closeModal();
    }
});
nameInput?.addEventListener("input", updateNameCounter);
searchInput?.addEventListener("input", () => {
    currentPage = 1;
    renderTransactions();
});
sortSelect?.addEventListener("change", () => {
    currentPage = 1;
    renderTransactions();
});
categoryFilter?.addEventListener("change", () => {
    currentPage = 1;
    renderTransactions();
});
prevPageButton?.addEventListener("click", () => {
    currentPage -= 1;
    renderTransactions();
});
nextPageButton?.addEventListener("click", () => {
    currentPage += 1;
    renderTransactions();
});
transactionForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = nameInput?.value.trim() || "";
    const date = dateInput?.value || "";
    const category = categoryInput?.value || "";
    const amount = Number(amountInput?.value || 0);
    const recurring = Boolean(recurringInput?.checked);
    if (!name || !date || !category || !amount) {
        setMessage("Please complete all transaction fields before submitting.");
        return;
    }
    const allTransactions = readTransactions();
    allTransactions.unshift({
        id: crypto.randomUUID(),
        userEmail: session?.email || "",
        name,
        date,
        category,
        amount,
        recurring,
        createdAt: new Date().toISOString(),
    });
    writeTransactions(allTransactions);
    populateCategoryFilter();
    currentPage = 1;
    renderTransactions();
    setMessage("Transaction saved.", true);
    window.setTimeout(closeModal, 500);
});
populateCategoryFilter();
updateNameCounter();
renderTransactions();
