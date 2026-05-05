(function () {
    const SESSION_KEY = "restaurantSession";
    const LEGACY_USER_KEY = "restaurantUser";
    const SESSION_TIMEOUT = 3 * 60 * 1000;
    const LOGIN_URL = "login.html";
    let inactivityTimer;

    function now() {
        return Date.now();
    }

    function loginUrl(loggedOut) {
        const target = encodeURIComponent(window.location.pathname.split("/").pop() || "index.html");
        return LOGIN_URL + "?next=" + target + (loggedOut ? "&loggedOut=1" : "");
    }

    function readSession() {
        try {
            return JSON.parse(localStorage.getItem(SESSION_KEY));
        } catch (error) {
            return null;
        }
    }

    function writeSession(session) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }

    function clearSession() {
        localStorage.removeItem(SESSION_KEY);
        localStorage.removeItem(LEGACY_USER_KEY);
    }

    function isValidSession(session) {
        return session && session.user && session.lastActive && now() - session.lastActive <= SESSION_TIMEOUT;
    }

    function redirectToLogin(loggedOut) {
        clearSession();
        window.location.replace(loginUrl(loggedOut));
    }

    function touchSession() {
        const session = readSession();

        if (!isValidSession(session)) {
            redirectToLogin(true);
            return;
        }

        session.lastActive = now();
        writeSession(session);
        scheduleExpiry();
    }

    function hideLoginLinks() {
        document.querySelectorAll('a[href="login.html"]').forEach(function (link) {
            const listItem = link.closest("li");

            if (listItem) {
                listItem.style.display = "none";
            } else {
                link.style.display = "none";
            }
        });
    }

    function scheduleExpiry() {
        const session = readSession();
        window.clearTimeout(inactivityTimer);

        if (!isValidSession(session)) {
            redirectToLogin(!!session);
            return;
        }

        inactivityTimer = window.setTimeout(function () {
            redirectToLogin(true);
        }, SESSION_TIMEOUT - (now() - session.lastActive));
    }

    const session = readSession();

    if (!isValidSession(session)) {
        redirectToLogin(!!session);
        return;
    }

    hideLoginLinks();

    ["click", "keydown", "mousemove", "scroll", "touchstart", "input", "change"].forEach(function (eventName) {
        window.addEventListener(eventName, touchSession, { passive: true });
    });

    document.addEventListener("visibilitychange", function () {
        if (!document.hidden) {
            scheduleExpiry();
        }
    });

scheduleExpiry();
}());

// Global orderItem function - called from onclick handlers in HTML
// This handles the inline onclick="orderItem('ItemName', '₹Price')" calls
const API_BASE = '';

window.orderItem = function(itemName, price) {
    if (!itemName || !price) {
        alert("Invalid order item");
        return;
    }

    // Get user session
    let session = null;
    try {
        session = JSON.parse(localStorage.getItem("restaurantSession"));
    } catch (e) {}

    let customerName = "";
    let customerEmail = "";
    let phone = "";
    let address = "";

    if (session && session.user) {
        customerName = session.user.name || "";
        customerEmail = session.user.email || "";
        phone = session.user.phone || "";
        address = prompt("Enter delivery address:") || "";
    } else {
        customerName = prompt("Enter your name:");
        if (!customerName) return;
        customerEmail = prompt("Enter email address:") || "";
        phone = prompt("Enter phone number:");
        if (!phone) return;
        address = prompt("Enter delivery address:") || "";
    }

    // Parse price (remove ₹ symbol and convert to number)
    const priceValue = parseInt(price.replace(/[^\d]/g, ''));

    const orderData = {
        name: customerName.trim(),
        phone: phone.trim(),
        address: address ? address.trim() : "",
        items: [{ item: itemName, price: priceValue, quantity: 1 }],
        totalPrice: priceValue
    };

    fetch(API_BASE + "/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData)
    })
    .then(function(response) { return response.json(); })
    .then(function(result) {
        if (result.message && result.message.includes("success")) {
            alert("Order placed successfully! Order ID: " + (result.data ? result.data._id : ""));
            window.location.href = "orders.html";
        } else {
            alert(result.message || "Error placing order");
        }
    })
    .catch(function(error) {
        alert("Error placing order: " + (error.message || "Please try again"));
    });
};
