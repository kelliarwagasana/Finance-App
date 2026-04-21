const STORAGE_KEYS = {
    session: "finance-session",
    authError: "finance-auth-error",
    pots: "finance-pots",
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
    localStorage.setItem(STORAGE_KEYS.authError, "Please log in before opening the pots page.");
    window.location.href = "login.html";
}
const authWarning = document.querySelector("#authWarning");
const logoutButton = document.querySelector("#logoutButton");
const routeButtons = Array.from(document.querySelectorAll("[data-route]"));
const openPotModalButton = document.querySelector("#openPotModal");
const closePotModalButton = document.querySelector("#closePotModal");
const potModal = document.querySelector("#potModal");
const potForm = document.querySelector("#potForm");
const potName = document.querySelector("#potName");
const potTarget = document.querySelector("#potTarget");
const potTheme = document.querySelector("#potTheme");
const nameCounter = document.querySelector("#nameCounter");
const formMessage = document.querySelector("#formMessage");
const emptyPotMessage = document.querySelector("#emptyPotMessage");
const potsGrid = document.querySelector("#potsGrid");
const readPots = () => {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.pots) || "[]");
    }
    catch {
        return [];
    }
};
const writePots = (pots) => {
    localStorage.setItem(STORAGE_KEYS.pots, JSON.stringify(pots));
};
const readUserPots = () => readPots().filter((pot) => pot.userEmail === session?.email);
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
const updateNameCounter = () => {
    if (!potName || !nameCounter) {
        return;
    }
    const remaining = 30 - potName.value.length;
    nameCounter.textContent = `${remaining} characters left`;
};
const openModal = () => {
    if (!potModal) {
        return;
    }
    potModal.hidden = false;
    document.body.style.overflow = "hidden";
    setMessage("");
    updateNameCounter();
};
const closeModal = () => {
    if (!potModal) {
        return;
    }
    potModal.hidden = true;
    document.body.style.overflow = "";
    potForm?.reset();
    setMessage("");
    updateNameCounter();
};
const renderPots = () => {
    if (!potsGrid || !emptyPotMessage) {
        return;
    }
    const pots = readUserPots();
    potsGrid.innerHTML = "";
    emptyPotMessage.style.display = pots.length ? "none" : "block";
    pots.forEach((pot) => {
        const card = document.createElement("article");
        card.className = "pot-card";
        const saved = 0;
        const progress = Math.min(100, Math.round((saved / pot.targetAmount) * 100));
        card.innerHTML = `
            <div class="pot-card__header">
                <div class="pot-card__title">
                    <span class="pot-card__dot" style="background:${pot.theme}"></span>
                    <span>${pot.name}</span>
                </div>
            </div>
            <p class="pot-card__amount">${formatter.format(pot.targetAmount)}</p>
            <div class="pot-progress">
                <div class="pot-progress__fill" style="width:${progress}%; background:${pot.theme}"></div>
            </div>
            <p class="pot-card__meta">Saved ${formatter.format(saved)} of ${formatter.format(pot.targetAmount)}</p>
        `;
        potsGrid.append(card);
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
openPotModalButton?.addEventListener("click", openModal);
closePotModalButton?.addEventListener("click", closeModal);
potModal?.addEventListener("click", (event) => {
    if (event.target === potModal) {
        closeModal();
    }
});
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && potModal && !potModal.hidden) {
        closeModal();
    }
});
potName?.addEventListener("input", updateNameCounter);
potForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = potName?.value.trim() || "";
    const targetAmount = Number(potTarget?.value || 0);
    const theme = potTheme?.value || "";
    if (!name || !targetAmount || !theme) {
        setMessage("Please complete every pot field before submitting.");
        return;
    }
    const existingPots = readUserPots();
    if (existingPots.some((pot) => pot.name.toLowerCase() === name.toLowerCase())) {
        setMessage("You already created a pot with this name.");
        return;
    }
    const pots = readPots();
    pots.unshift({
        id: crypto.randomUUID(),
        userEmail: session?.email || "",
        name,
        targetAmount,
        theme,
        createdAt: new Date().toISOString(),
    });
    writePots(pots);
    renderPots();
    setMessage("Pot saved.", true);
    window.setTimeout(closeModal, 500);
});
updateNameCounter();
renderPots();
