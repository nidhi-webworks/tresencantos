
// TRES ENCANTOS - Main JavaScript

// MOBILE NAVIGATION
const menuToggle = document.getElementById("menuToggle");
const mainNavigation = document.getElementById("mainNavigation");

if (menuToggle && mainNavigation) {
    menuToggle.addEventListener("click", function () {
        mainNavigation.classList.toggle("show");
    });
}

// ACCOUNT STORAGE
const USERS_KEY = "tresEncantosUsers";
const CURRENT_USER_KEY = "tresEncantosCurrentUser";

function getUsers() {
    try {
        const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
        return Array.isArray(users) ? users : [];
    } catch (error) {
        return [];
    }
}

function showMessage(element, message, success) {
    if (!element) return;

    element.textContent = message;
    element.style.color = success ? "#52633D" : "#B34444";
    element.style.fontWeight = "600";
    element.style.marginTop = "15px";
}

// REGISTRATION
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = document.getElementById("registerName").value.trim();
        const email = document.getElementById("registerEmail").value.trim().toLowerCase();
        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const message = document.getElementById("registerMessage");

        if (!name || !email || !password || !confirmPassword) {
            showMessage(message, "Please fill in all fields.", false);
            return;
        }

        if (password.length < 6) {
            showMessage(message, "Password must contain at least 6 characters.", false);
            return;
        }

        if (password !== confirmPassword) {
            showMessage(message, "Passwords do not match. Please try again.", false);
            return;
        }

        const users = getUsers();

        const existingUser = users.find(function (user) {
            return user.email === email;
        });

        if (existingUser) {
            showMessage(message, "This email is already registered. Please login.", false);
            return;
        }

        users.push({
            name: name,
            email: email,
            password: password
        });

        try {
            localStorage.setItem(USERS_KEY, JSON.stringify(users));

            showMessage(
                message,
                "Account created successfully! Redirecting to login...",
                true
            );

            registerForm.reset();

            setTimeout(function () {
                window.location.href = "login.html";
            }, 1500);

        } catch (error) {
            showMessage(
                message,
                "Unable to save your account. Please check browser storage.",
                false
            );
        }
    });
}

// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;
        const message = document.getElementById("loginMessage");

        const users = getUsers();

        const user = users.find(function (account) {
            return account.email === email && account.password === password;
        });

        if (!user) {
            showMessage(
                message,
                "Invalid email or password. Please check your details or register first.",
                false
            );
            return;
        }

        try {
            localStorage.setItem(
                CURRENT_USER_KEY,
                JSON.stringify({
                    name: user.name,
                    email: user.email
                })
            );

            showMessage(
                message,
                "Login successful! Welcome, " + user.name + ". Redirecting...",
                true
            );

            loginForm.reset();

            setTimeout(function () {
                window.location.href = "index.html";
            }, 1500);

        } catch (error) {
            showMessage(
                message,
                "Unable to complete login. Please try again.",
                false
            );
        }
    });
}
