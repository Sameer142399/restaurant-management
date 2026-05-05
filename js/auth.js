(function () {
    const API_BASE = '';
    const SESSION_TIMEOUT = 3 * 60 * 1000;
    const SESSION_KEY = "restaurantSession";
    const LEGACY_USER_KEY = "restaurantUser";
    const tabs = document.querySelectorAll(".auth_tab");
    const forms = document.querySelectorAll(".auth_form");
    const message = document.getElementById("authMessage");
    const logoutPopup = document.getElementById("logoutPopup");
    const logoutPopupClose = document.getElementById("logoutPopupClose");
    const params = new URLSearchParams(window.location.search);
    const nextPage = params.get("next") || "index.html";

    function readSession() {
        try {
            return JSON.parse(localStorage.getItem(SESSION_KEY));
        } catch (error) {
            return null;
        }
    }

    function isValidSession(session) {
        return session && session.user && session.lastActive && Date.now() - session.lastActive <= SESSION_TIMEOUT;
    }

    function createSession(user) {
        const session = {
            user: user,
            lastActive: Date.now()
        };

        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        localStorage.setItem(LEGACY_USER_KEY, JSON.stringify(user));
    }

    function clearSession() {
        localStorage.removeItem(SESSION_KEY);
        localStorage.removeItem(LEGACY_USER_KEY);
    }

    function safeRedirectTarget(target) {
        if (!target || target.includes("://") || target.includes("/") || target.includes("\\")) {
            return "index.html";
        }

        return target;
    }

    function showMessage(text, type) {
        message.textContent = text;
        message.className = "auth_message " + type;
    }

    function showLogoutPopup() {
        if (!logoutPopup) {
            showMessage("You have been logged out. Please login to continue the services.", "error");
            return;
        }

        logoutPopup.classList.add("active");
        logoutPopup.setAttribute("aria-hidden", "false");
        showMessage("You have been logged out. Please login to continue the services.", "error");
    }

    function showForm(mode) {
        tabs.forEach(function (tab) {
            tab.classList.toggle("active", tab.dataset.authMode === mode);
        });

        forms.forEach(function (form) {
            form.classList.toggle("active", form.dataset.authForm === mode);
        });

        showMessage("", "");
    }

    function postAuth(path, data) {
        return fetch(API_BASE + path, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        }).then(function (response) {
            var contentType = response.headers.get("content-type");
            var isJson = contentType && contentType.indexOf("application/json") !== -1;

            if (!isJson) {
                throw new Error("Server error: unable to connect. Make sure the backend is running on port 5000.");
            }

            return response.json().then(function (body) {
                if (!response.ok) {
                    throw new Error(body.message || "Request failed");
                }

                return body;
            });
        }).catch(function (error) {
            if (error instanceof TypeError && error.message.includes("fetch")) {
                throw new Error("Unable to connect to server. Make sure the backend is running on port 5000.");
            }
            throw error;
        });
    }

    if (params.get("loggedOut") === "1") {
        clearSession();
        showLogoutPopup();
    } else if (isValidSession(readSession())) {
        window.location.replace(safeRedirectTarget(nextPage));
        return;
    }

    if (logoutPopupClose) {
        logoutPopupClose.addEventListener("click", function () {
            logoutPopup.classList.remove("active");
            logoutPopup.setAttribute("aria-hidden", "true");
        });
    }

    tabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
            showForm(tab.dataset.authMode);
        });
    });

    document.getElementById("loginForm").addEventListener("submit", function (event) {
        event.preventDefault();

        postAuth("/login", {
            email: document.getElementById("loginEmail").value,
            password: document.getElementById("loginPassword").value
        })
            .then(function (body) {
                createSession(body.user);
                showMessage("Welcome back, " + body.user.name + ". Redirecting...", "success");
                window.setTimeout(function () {
                    window.location.href = safeRedirectTarget(nextPage);
                }, 900);
            })
            .catch(function (error) {
                showMessage(error.message, "error");
            });
    });

    document.getElementById("registerForm").addEventListener("submit", function (event) {
        event.preventDefault();

        const phone = document.getElementById("registerPhone").value.trim();
        const email = document.getElementById("registerEmail").value.trim();
        const allowedDomains = ["gmail.com", "outlook.com", "yahoo.com", "hotmail.com"]; // add more if needed
        const emailDomain = email.split("@")[1]?.toLowerCase();

        // Phone validation: must be exactly 10 digits
        if (!/^\d{10}$/.test(phone)) {
            alert("Please enter a valid 10-digit mobile number.");
            return;
        }

        // Email validation: must be allowed domain
        if (!emailDomain || !allowedDomains.includes(emailDomain)) {
            alert("Please enter a valid email (gmail, outlook, yahoo, hotmail).");
            return;
        }

        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("registerConfirmPassword").value;

        if (password !== confirmPassword) {
            showMessage("Passwords do not match", "error");
            return;
        }

        postAuth("/register", {
            name: document.getElementById("registerName").value,
            email: email,
            phone: phone,
            password: password
        })
            .then(function (body) {
                createSession(body.user);
                showMessage("Account created. Redirecting...", "success");
                window.setTimeout(function () {
                    window.location.href = safeRedirectTarget(nextPage);
                }, 900);
            })
            .catch(function (error) {
                showMessage(error.message, "error");
            });
    });
}());
