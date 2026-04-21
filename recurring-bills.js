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
    localStorage.setItem(STORAGE_KEYS.authError, "Please log in before opening the recurring bills page.");
    window.location.href = "login.html";
}
const PAGE_SIZE = 5;
const authWarning = document.querySelector("#authWarning");
const logoutButton = document.querySelector("#logoutButton");
const routeButtons = Array.from(document.querySelectorAll("[data-route]"));
const searchInput = document.querySelector("#searchInput");
const sortSelect = document.querySelector("#sortSelect");
const billsRows = document.querySelector("#billsRows");
const totalBills = document.querySelector("#totalBills");
const paidBills = document.querySelector("#paidBills");
const totalUpcoming = document.querySelector("#totalUpcoming");
const dueSoon = document.querySelector("#dueSoon");
const prevPageButton = document.querySelector("#prevPageButton");
const nextPageButton = document.querySelector("#nextPageButton");
const pageIndicator = document.querySelector("#pageIndicator");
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
const readRecurringBills = () => {
    return readTransactions().filter((transaction) => {
        return transaction.userEmail === session?.email && transaction.recurring;
    });
};
const setText = (element, value) => {
    if (element) {
        element.textContent = value;
    }
};
const getVisibleBills = () => {
    const searchTerm = searchInput?.value.trim().toLowerCase() || "";
    const sortValue = sortSelect?.value || "latest";
    return readRecurringBills()
        .filter((bill) => !searchTerm || bill.name.toLowerCase().includes(searchTerm))
        .sort((left, right) => {
        if (sortValue === "oldest") {
            return new Date(left.date).getTime() - new Date(right.date).getTime();
        }
        if (sortValue === "az") {
            return left.name.localeCompare(right.name);
        }
        if (sortValue === "za") {
            return right.name.localeCompare(left.name);
        }
        if (sortValue === "highest") {
            return right.amount - left.amount;
        }
        if (sortValue === "lowest") {
            return left.amount - right.amount;
        }
        return new Date(right.date).getTime() - new Date(left.date).getTime();
    });
};
const renderSummary = () => {
    const bills = readRecurringBills();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const paidTotal = 0;
    const upcomingTotal = bills
        .filter((bill) => new Date(bill.date).getTime() >= today.getTime())
        .reduce((sum, bill) => sum + bill.amount, 0);
    const dueSoonTotal = bills
        .filter((bill) => {
        const dueDate = new Date(bill.date);
        const difference = dueDate.getTime() - today.getTime();
        const days = difference / (1000 * 60 * 60 * 24);
        return days >= 0 && days <= 7;
    })
        .reduce((sum, bill) => sum + bill.amount, 0);
    setText(totalBills, currencyFormatter.format(bills.reduce((sum, bill) => sum + bill.amount, 0)));
    setText(paidBills, currencyFormatter.format(paidTotal));
    setText(totalUpcoming, currencyFormatter.format(upcomingTotal));
    setText(dueSoon, currencyFormatter.format(dueSoonTotal));
};
const renderBills = () => {
    if (!billsRows || !pageIndicator || !prevPageButton || !nextPageButton) {
        return;
    }
    const visibleBills = getVisibleBills();
    const totalPages = Math.max(1, Math.ceil(visibleBills.length / PAGE_SIZE));
    currentPage = Math.min(currentPage, totalPages);
    const pageItems = visibleBills.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    billsRows.innerHTML = "";
    if (!pageItems.length) {
        billsRows.innerHTML = '<div class="empty-state">No results.</div>';
    }
    else {
        pageItems.forEach((bill) => {
            const row = document.createElement("article");
            row.className = "bill-row";
            row.innerHTML = `
                <div>
                    <strong class="bill-title">${bill.name}</strong>
                    <span class="bill-meta">${bill.category}</span>
                </div>
                <div>${dateFormatter.format(new Date(bill.date))}</div>
                <div class="align-right bill-amount">${currencyFormatter.format(bill.amount)}</div>
            `;
            billsRows.append(row);
        });
    }
    pageIndicator.textContent = `Page ${currentPage} of ${totalPages}`;
    prevPageButton.disabled = currentPage === 1;
    nextPageButton.disabled = currentPage === totalPages;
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
searchInput?.addEventListener("input", () => {
    currentPage = 1;
    renderBills();
});
sortSelect?.addEventListener("change", () => {
    currentPage = 1;
    renderBills();
});
prevPageButton?.addEventListener("click", () => {
    currentPage -= 1;
    renderBills();
});
nextPageButton?.addEventListener("click", () => {
    currentPage += 1;
    renderBills();
});
renderSummary();
renderBills();
