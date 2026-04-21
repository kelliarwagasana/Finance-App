const STORAGE_KEYS = {
    users: "finance-users",
    session: "finance-session",
    authError: "finance-auth-error",
};
const authTitle = document.querySelector("#authTitle");
const authSubtitle = document.querySelector("#authSubtitle");
const authForm = document.querySelector("#authForm");
const loginTab = document.querySelector("#loginTab");
const signupTab = document.querySelector("#signupTab");
const nameField = document.querySelector("#nameField");
const nameInput = document.querySelector("#name");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const passwordHint = document.querySelector("#passwordHint");
const formMessage = document.querySelector("#formMessage");
const submitButton = document.querySelector("#submitButton");
const switchModeButton = document.querySelector("#switchModeButton");
const authSwitchText = document.querySelector("#authSwitchText");
const passwordToggle = document.querySelector("#passwordToggle");
let currentMode = "login";
const readUsers = () => {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.users) || "[]");
    }
    catch {
        return [];
    }
};
const writeUsers = (users) => {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
};
const writeSession = (user) => {
    const session = {
        name: user.name,
        email: user.email,
        loggedInAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
};
const setMessage = (message, isSuccess = false) => {
    if (!formMessage) {
        return;
    }
    formMessage.textContent = message;
    formMessage.classList.toggle("is-success", isSuccess);
};
const setMode = (mode) => {
    currentMode = mode;
    const isSignup = mode === "signup";
    loginTab?.classList.toggle("is-active", !isSignup);
    signupTab?.classList.toggle("is-active", isSignup);
    nameField?.classList.toggle("is-hidden", !isSignup);
    if (authTitle) {
        authTitle.textContent = isSignup ? "Create Account" : "Login";
    }
    if (authSubtitle) {
        authSubtitle.textContent = isSignup
            ? "Create a local account to start using your finance dashboard."
            : "Welcome back. Use your saved account to continue.";
    }
    if (submitButton) {
        submitButton.textContent = isSignup ? "Create Account" : "Login";
    }
    if (authSwitchText?.firstChild) {
        authSwitchText.firstChild.textContent = isSignup
            ? "Already have an account? "
            : "Need to create an account? ";
    }
    if (switchModeButton) {
        switchModeButton.textContent = isSignup ? "Login" : "Sign Up";
    }
    if (passwordHint) {
        passwordHint.textContent = isSignup ? "Passwords must be at least 8 characters" : "";
    }
    if (passwordInput) {
        passwordInput.autocomplete = isSignup ? "new-password" : "current-password";
    }
    setMessage("");
};
const handleSignup = () => {
    const name = nameInput?.value.trim() || "";
    const email = emailInput?.value.trim().toLowerCase() || "";
    const password = passwordInput?.value || "";
    if (!name || !email || !password) {
        setMessage("Please fill in your name, email, and password.");
        return;
    }
    if (password.length < 8) {
        setMessage("Password must be at least 8 characters.");
        return;
    }
    const users = readUsers();
    const existingUser = users.find((user) => user.email === email);
    if (existingUser) {
        setMessage("An account with this email already exists. Please log in.");
        setMode("login");
        return;
    }
    const newUser = { name, email, password };
    users.push(newUser);
    writeUsers(users);
    writeSession(newUser);
    localStorage.removeItem(STORAGE_KEYS.authError);
    setMessage("Account created successfully. Redirecting...", true);
    window.setTimeout(() => {
        window.location.href = "index.html";
    }, 700);
};
const handleLogin = () => {
    const email = emailInput?.value.trim().toLowerCase() || "";
    const password = passwordInput?.value || "";
    if (!email || !password) {
        setMessage("Please enter both email and password to log in.");
        return;
    }
    const users = readUsers();
    const matchedUser = users.find((user) => user.email === email && user.password === password);
    if (!matchedUser) {
        setMessage("Incorrect email or password. Please try again.");
        return;
    }
    writeSession(matchedUser);
    localStorage.removeItem(STORAGE_KEYS.authError);
    setMessage("Login successful. Redirecting...", true);
    window.setTimeout(() => {
        window.location.href = "index.html";
    }, 500);
};
loginTab?.addEventListener("click", () => setMode("login"));
signupTab?.addEventListener("click", () => setMode("signup"));
switchModeButton?.addEventListener("click", () => {
    setMode(currentMode === "login" ? "signup" : "login");
});
passwordToggle?.addEventListener("click", () => {
    if (!passwordInput || !passwordToggle) {
        return;
    }
    const isHidden = passwordInput.type === "password";
    passwordInput.type = isHidden ? "text" : "password";
    passwordToggle.innerHTML = isHidden
        ? '<i class="fa-solid fa-eye-slash"></i>'
        : '<i class="fa-solid fa-eye"></i>';
    passwordToggle.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
});
authForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (currentMode === "signup") {
        handleSignup();
        return;
    }
    handleLogin();
});
const pendingError = localStorage.getItem(STORAGE_KEYS.authError);
if (pendingError) {
    setMessage(pendingError);
    localStorage.removeItem(STORAGE_KEYS.authError);
}
if (localStorage.getItem(STORAGE_KEYS.session)) {
    window.location.href = "index.html";
}
setMode("login");
export {};
