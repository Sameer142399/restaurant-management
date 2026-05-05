// Spice Hub - Orders Page JavaScript
// Fetches and displays all orders from the backend

(function() {
    const API_BASE = '';

    // Format price with ₹ symbol
    function formatPrice(price) {
        return "₹" + (price || 0);
    }

    // Get status class based on order status
    function getStatusClass(status) {
        var map = {
            "Pending": "status_pending",
            "Preparing": "status_preparing",
            "Out for Delivery": "status_out_for_delivery",
            "Delivered": "status_delivered"
        };
        return map[status] || "status_pending";
    }

    // Format date for display
    function formatDate(dateString) {
        if (!dateString) return "Just now";
        var date = new Date(dateString);
        var options = {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        };
        return date.toLocaleDateString("en-IN", options);
    }

    // Create star rating HTML
    function createStarRating(orderId) {
        var container = document.createElement("div");
        container.className = "rating";
        container.id = "rating_" + orderId;

        for (var i = 1; i <= 5; i++) {
            var star = document.createElement("span");
            star.className = "star";
            star.textContent = "★";
            star.dataset.value = i;
            star.addEventListener("click", function() {
                var rating = this.dataset.value;
                var stars = container.querySelectorAll(".star");
                stars.forEach(function(s, idx) {
                    if (idx < rating) {
                        s.classList.add("active");
                    } else {
                        s.classList.remove("active");
                    }
                });
                container.dataset.selected = rating;
            });
            container.appendChild(star);
        }

        return container;
    }

    // Create order card element
    function createOrderCard(order) {
        var card = document.createElement("div");
        card.className = "order_card";

        var statusClass = getStatusClass(order.status);
        var orderDate = order.createdAt ? formatDate(order.createdAt) : "Just now";
        var isDelivered = order.status === "Delivered";

        // Build items list
        var itemsList = "";
        if (order.items && order.items.length > 0) {
            order.items.forEach(function(item, index) {
                var qty = item.quantity || 1;
                var itemTotal = item.price * qty;
                itemsList += '<div class="order_item">';
                itemsList += '<div class="item-info">';
                itemsList += '<span class="item-name">' + item.item + '</span>';
                itemsList += '<span class="item-qty">Quantity: ' + qty + '</span>';
                itemsList += '</div>';
                itemsList += '<span class="item-price">' + formatPrice(itemTotal) + '</span>';
                itemsList += '</div>';
            });
        } else {
            itemsList = '<div class="order_item"><span>No items recorded</span></div>';
        }

        // Build HTML
        var html = '';
        html += '<div class="order_header">';
        html += '<div class="order_id">Order #' + (order._id ? order._id.substring(order._id.length - 8).toUpperCase() : "N/A") + '</div>';
        html += '<div class="order_status ' + statusClass + '">' + (order.status || "Pending") + '</div>';
        html += '</div>';

        html += '<div class="order_details">';
        html += '<p><strong>Customer:</strong> ' + escapeHtml(order.name || "N/A") + '</p>';
        html += '<p><strong>Phone:</strong> ' + escapeHtml(order.phone || "N/A") + '</p>';
        html += '<p><strong>Delivery Address:</strong> ' + escapeHtml(order.address || "Not provided") + '</p>';
        html += '<p class="order_timestamp"><strong>Ordered on:</strong> ' + orderDate + '</p>';
        html += '</div>';

        html += '<div class="order_items_section">';
        html += '<h4 style="margin-bottom:10px;color:#333;">Items Ordered:</h4>';
        html += '<div class="order_items_list">';
        html += itemsList;
        html += '</div>';
        html += '<div class="order_total">Total: ' + formatPrice(order.totalPrice) + '</div>';
        html += '</div>';

        // Feedback section - only show for delivered orders
        if (isDelivered) {
            html += '<div class="feedback_section" id="feedback_' + order._id + '">';
            html += '<h4 style="margin-bottom:10px;">Share Your Feedback</h4>';
            html += '<div id="rating_container_' + order._id + '"></div>';
            html += '<textarea class="feedback_textarea" id="feedback_text_' + order._id + '" placeholder="Tell us about your experience with this order..." rows="3"></textarea>';
            html += '<button type="button" class="feedback_btn" onclick="submitFeedback(\'' + order._id + '\')">Submit Feedback</button>';
            html += '<div id="rating_msg_' + order._id + '" class="rating_msg"></div>';
            html += '</div>';
        }

        card.innerHTML = html;

        // Add star ratings after innerHTML is set
        if (isDelivered) {
            var ratingContainer = card.querySelector('#rating_container_' + order._id);
            if (ratingContainer) {
                var starRating = createStarRating(order._id);
                ratingContainer.appendChild(starRating);
            }
        }

        return card;
    }

    // Escape HTML to prevent XSS
    function escapeHtml(text) {
        if (!text) return "";
        var div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Submit feedback
    window.submitFeedback = function(orderId) {
        var ratingContainer = document.getElementById("rating_" + orderId);
        var feedbackText = document.getElementById("feedback_text_" + orderId).value;
        var ratingMsg = document.getElementById("rating_msg_" + orderId);

        if (!ratingContainer || !ratingContainer.dataset.selected || ratingContainer.dataset.selected === "undefined") {
            alert("Please select a star rating before submitting feedback.");
            return;
        }

        var rating = parseInt(ratingContainer.dataset.selected);

        fetch(API_BASE + "/feedback", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                orderId: orderId,
                rating: rating,
                feedback: feedbackText ? feedbackText.trim() : ""
            })
        })
        .then(function(response) { return response.json(); })
        .then(function(result) {
            if (result.message) {
                var feedbackSection = document.getElementById("feedback_" + orderId);
                if (feedbackSection) {
                    feedbackSection.innerHTML = '<p style="color:green;font-weight:bold;margin-top:10px;">Thank you for your feedback! We appreciate your input.</p>';
                }
            }
        })
        .catch(function(error) {
            console.error("Error submitting feedback:", error);
            if (ratingMsg) {
                ratingMsg.style.color = "red";
                ratingMsg.textContent = "Error submitting feedback. Please try again.";
            }
        });
    };

    // Show loading state
    function showLoading(container) {
        container.innerHTML = '<div class="loading-spinner"><i class="fa fa-spinner fa-spin"></i><p style="margin-top:15px;">Loading your orders...</p></div>';
    }

    // Show no orders message
    function showNoOrders(container) {
        container.innerHTML = '<div class="no_orders">' +
            '<div class="no_orders_icon"><i class="fa fa-shopping-bag"></i></div>' +
            '<h3>No Orders Yet</h3>' +
            '<p>You haven\'t placed any orders yet.</p>' +
            '<p><a href="menu.html">Browse our menu</a> and place your first order!</p>' +
            '</div>';
    }

    // Show error message
    function showError(container, message) {
        container.innerHTML = '<div class="no_orders">' +
            '<div class="no_orders_icon"><i class="fa fa-exclamation-triangle"></i></div>' +
            '<h3>Oops! Something went wrong</h3>' +
            '<p>' + escapeHtml(message) + '</p>' +
            '<p><a href="orders.html">Click here to retry</a></p>' +
            '</div>';
    }

    // Fetch all orders from backend
    function fetchAllOrders() {
        return fetch(API_BASE + "/api/orders")
            .then(function(response) {
                if (!response.ok) {
                    throw new Error("Failed to fetch orders");
                }
                return response.json();
            })
            .then(function(result) {
                return result.data || [];
            })
            .catch(function(err) {
                console.error("Error fetching orders:", err);
                throw err;
            });
    }

    // Main load orders function
    function loadOrders() {
        var container = document.getElementById("ordersContainer");
        if (!container) {
            console.error("Orders container not found");
            return;
        }

        showLoading(container);

        fetchAllOrders()
            .then(function(orders) {
                if (!orders || orders.length === 0) {
                    showNoOrders(container);
                } else {
                    // Sort by date (newest first)
                    orders.sort(function(a, b) {
                        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
                    });

                    container.innerHTML = "";
                    orders.forEach(function(order) {
                        container.appendChild(createOrderCard(order));
                    });
                }
            })
            .catch(function(err) {
                showError(container, "Unable to load orders. Please make sure the server is running.");
            });
    }

    // Initialize on DOM ready
    document.addEventListener("DOMContentLoaded", function() {
        loadOrders();
    });

    // Auto-refresh every 30 seconds
    setInterval(loadOrders, 30000);

})();