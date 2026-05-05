// Spice Hub - App Actions
// Enhanced order handling with modal form

(function() {
    const API_BASE = '';

    // ========================
    // Helper Functions
    // ========================

    // API POST request - Fixed error handling for non-JSON responses
    function postData(path, data) {
        return fetch(API_BASE + path, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        })
        .then(function(response) {
            // Check if response is JSON by content-type header
            var contentType = response.headers.get("content-type");
            var isJson = contentType && contentType.indexOf("application/json") !== -1;
            
            if (!response.ok) {
                // For non-JSON responses (like HTML error pages), extract error message differently
                if (!isJson) {
                    return response.text().then(function(text) {
                        // If it's an HTML page, try to extract a meaningful error or use status text
                        if (text.indexOf("<!DOCTYPE") !== -1 || text.indexOf("<html") !== -1) {
                            throw new Error("Server error: " + response.status + " " + response.statusText);
                        }
                        throw new Error(text || "Request failed with status " + response.status);
                    });
                }
                // For JSON responses, parse and extract message
                return response.json().then(function(body) {
                    throw new Error(body.message || "Request failed with status " + response.status);
                });
            }
            
            // Success response - check if JSON
            if (!isJson) {
                return response.text().then(function(text) {
                    // If we got non-JSON on success, try to parse it anyway
                    try {
                        return JSON.parse(text);
                    } catch (e) {
                        throw new Error("Invalid JSON response from server");
                    }
                });
            }
            return response.json();
        });
    }

    // Get first value from form fields
    function firstValue(form, selectors) {
        for (let i = 0; i < selectors.length; i++) {
            const field = form.querySelector(selectors[i]);
            if (field && field.value) {
                return field.value.trim();
            }
        }
        return "";
    }

    // Format price with ₹ symbol
    function formatPrice(price) {
        return "₹" + price;
    }

    // ========================
    // Reservation Form Binding
    // ========================

    function bindReservationForms() {
        document.querySelectorAll("form.res_form, #res_form").forEach(function(form) {
            if (form.id === "reservationForm") {
                return;
            }
            if (form.dataset.appBound === "true") {
                return;
            }
            form.dataset.appBound = "true";
            form.addEventListener("submit", function(event) {
                event.preventDefault();

                const customPersons = form.querySelector("#customPersons");
                const selectedPersons = firstValue(form, ["#persons", ".res_select", "select"]);
                const data = {
                    date: firstValue(form, ["#date", "#datepicker", "input[type='date']", ".res_input"]),
                    time: firstValue(form, ["#time", ".timepicker", "input[type='time']", ".res_input:nth-of-type(2)"]),
                    persons: selectedPersons === "custom" && customPersons ? customPersons.value.trim() : selectedPersons
                };

                if (!data.date || !data.time || !data.persons || data.persons === "Select Persons") {
                    alert("Please complete the reservation details.");
                    return;
                }

                postData("/reservation", data)
                    .then(function() {
                        form.reset();
                        alert("Reservation successful!");
                    })
                    .catch(function(error) {
                        alert(error.message || "Error booking table");
                    });
            });
        });
    }

    // ========================
    // Contact Form Binding
    // ========================

    function bindContactForm() {
        const form = document.getElementById("contactForm");
        if (!form || form.dataset.appBound === "true") {
            return;
        }

        form.dataset.appBound = "true";
        form.addEventListener("submit", function(event) {
            event.preventDefault();

            const data = {
                name: firstValue(form, ["#name", "[name='name']", "input[type='text']"]),
                email: firstValue(form, ["#email", "[name='email']", "input[type='email']"]),
                message: firstValue(form, ["#message", "[name='message']", "textarea"])
            };

            if (!data.name || !data.email || !data.message) {
                alert("Please complete the contact form.");
                return;
            }

            postData("/contact", data)
                .then(function() {
                    form.reset();
                    alert("Message sent successfully!");
                })
                .catch(function(error) {
                    alert(error.message || "Error sending message");
                });
        });
    }

    // ========================
    // Get Order Item from DOM
    // ========================

    function getOrderItem(link) {
        const dish = link.closest(".dish, .sig_dish, .themenu_col, .row");
        if (!dish) {
            return { item: "Restaurant order", price: 0 };
        }

        const title = dish.querySelector(".dish_title, .dish_name, .sig_name, .themenu_text h3, h3, h4");
        const priceElem = dish.querySelector(".dish_price, .sig_price, .themenu_price");

        // Extract numeric price
        let price = 0;
        if (priceElem) {
            const priceText = priceElem.textContent.replace(/[^0-9]/g, "");
            price = parseInt(priceText) || 0;
        }

        return {
            item: title ? title.textContent.trim() : "Restaurant order",
            price: price
        };
    }

    // ========================
    // Cart Management
    // ========================

    // Get cart from localStorage
    window.getCart = function() {
        try {
            return JSON.parse(localStorage.getItem("spiceHubCart")) || [];
        } catch (e) {
            return [];
        }
    };

    // Save cart to localStorage
    window.saveCart = function(cart) {
        localStorage.setItem("spiceHubCart", JSON.stringify(cart));
    };

    // Add item to cart
    window.addToCart = function(itemName, price, quantity) {
        const cart = window.getCart();
        cart.push({
            item: itemName,
            price: price,
            quantity: quantity || 1
        });
        window.saveCart(cart);
        return cart;
    };

    // Clear cart
    window.clearCart = function() {
        window.saveCart([]);
    };

    // Get cart total
    window.getCartTotal = function() {
        const cart = window.getCart();
        return cart.reduce(function(sum, item) {
            return sum + (item.price * item.quantity);
        }, 0);
    };

    // ========================
    // Order Modal Functions
    // ========================

    // Show order modal
    window.showOrderModal = function() {
        const modal = document.getElementById("orderModal");
        if (!modal) return;

        const cart = window.getCart();
        
        if (cart.length === 0) {
            alert("Your cart is empty. Please add items from the menu first.");
            return;
        }

        // Render cart items
        const cartItemsContainer = document.getElementById("cartItems");
        const cartTotalContainer = document.getElementById("cartTotal");
        
        if (cartItemsContainer) {
            let itemsHtml = "";
            cart.forEach(function(item, index) {
                itemsHtml += '<div class="cart-item-display">';
                itemsHtml += '<span class="cart-item-name">' + (index + 1) + ". " + item.item + '</span>';
                itemsHtml += '<span class="cart-item-price">' + formatPrice(item.price) + '</span>';
                itemsHtml += '</div>';
            });
            cartItemsContainer.innerHTML = itemsHtml;
        }

        if (cartTotalContainer) {
            cartTotalContainer.innerHTML = "<strong>Total: " + formatPrice(window.getCartTotal()) + "</strong>";
        }

        // Show modal
        modal.style.display = "block";
    };

    // Hide order modal
    window.hideOrderModal = function() {
        const modal = document.getElementById("orderModal");
        if (modal) {
            modal.style.display = "none";
        }
    };

    // Close video modal
    window.closeVideoModal = function() {
        const modal = document.getElementById("videoModal");
        if (modal) {
            modal.style.display = "none";
            // Stop video by clearing src
            const iframe = document.getElementById("youtubePlayer");
            if (iframe) {
                iframe.src = "";
            }
        }
    };

    // ========================
    // Main Order Function
    // ========================

    // Order button click handler (attached to window for global access)
    window.orderItem = function(itemName, price) {
        // Parse price if it's a string like "₹450"
        let priceNum = 0;
        if (typeof price === "string") {
            priceNum = parseInt(price.replace(/[^0-9]/g, "")) || 0;
        } else {
            priceNum = price || 0;
        }

        // Add to cart
        window.addToCart(itemName, priceNum, 1);

        // Show notification
        alert(itemName + " added to cart!");

        // Open order modal to complete checkout
        window.showOrderModal();
    };

    // ========================
    // Submit Order
    // ========================

    window.submitOrder = function() {
        const name = document.getElementById("orderName");
        const phone = document.getElementById("orderPhone");
        const address = document.getElementById("orderAddress");

        if (!name || !phone || !address) {
            alert("Order form not found. Please refresh the page.");
            return;
        }

        const nameValue = name.value.trim();
        const phoneValue = phone.value.trim();
        const addressValue = address.value.trim();

        // Validation
        if (!nameValue) {
            alert("Please enter your name");
            name.focus();
            return;
        }

        if (!phoneValue || !/^\d{10}$/.test(phoneValue)) {
            alert("Please enter a valid 10-digit phone number");
            phone.focus();
            return;
        }

        if (!addressValue) {
            alert("Please enter your delivery address");
            address.focus();
            return;
        }

        const cart = window.getCart();
        const totalPrice = window.getCartTotal();

        if (cart.length === 0) {
            alert("Your cart is empty");
            return;
        }

        // Prepare order data
        const orderData = {
            name: nameValue,
            phone: phoneValue,
            address: addressValue,
            items: cart,
            totalPrice: totalPrice
        };

        // Submit to backend
        postData("/api/orders", orderData)
            .then(function(result) {
                // Clear cart after successful order
                window.clearCart();
                
                // Clear form
                name.value = "";
                phone.value = "";
                address.value = "";
                
                // Hide modal
                window.hideOrderModal();
                
                alert("Order placed successfully! Order ID: " + (result.data ? result.data._id : ""));
                
                // Redirect to orders page
                window.location.href = "orders.html";
            })
            .catch(function(error) {
                alert(error.message || "Error placing order. Please try again.");
});
    };

    // ========================
    // Video Modal Functions
    // ========================

    window.openVideoModal = function(videoId) {
        const modal = document.getElementById("videoModal");
        const iframe = document.getElementById("youtubePlayer");
        
        if (!modal || !iframe) {
            console.error("Video modal elements not found");
            return;
        }

        // YouTube video ID - use the correct biryani cooking video
        // Default to 1APwq1df6Mw (Hyderabadi Dum Biryani) if not provided
        const videoYouTubeId = videoId || "1APwq1df6Mw";
        iframe.src = "https://www.youtube.com/embed/" + videoYouTubeId + "?autoplay=1";
        
        modal.style.display = "block";
    };

    // ========================
    // Toggle Custom Persons
    // ========================

    window.toggleCustomPersons = function() {
        const customInput = document.getElementById("customPersons");
        const persons = document.getElementById("persons");

        if (!customInput || !persons) {
            return;
        }

        const isCustom = persons.value === "custom";
        customInput.style.display = isCustom ? "block" : "none";
        customInput.required = isCustom;
    };

    // ========================
    // Initialize on DOM Ready
    // ========================

    document.addEventListener("DOMContentLoaded", function() {
        // Bind reservation forms
        bindReservationForms();
        
        // Bind contact form
        bindContactForm();

        // Bind order buttons
        window.bindOrderButtons && window.bindOrderButtons();

        // Close modal when clicking outside
        window.addEventListener("click", function(event) {
            const orderModal = document.getElementById("orderModal");
            const videoModal = document.getElementById("videoModal");
            
            if (event.target === orderModal) {
                window.hideOrderModal();
            }
            if (event.target === videoModal) {
                window.closeVideoModal();
            }
        });

        // Close buttons
        document.querySelectorAll(".close-modal").forEach(function(btn) {
            btn.addEventListener("click", function() {
                window.hideOrderModal();
            });
        });

        document.querySelectorAll(".close-video").forEach(function(btn) {
            btn.addEventListener("click", function() {
                window.closeVideoModal();
            });
        });

        // Order form submission
        const orderForm = document.getElementById("orderForm");
        if (orderForm) {
            orderForm.addEventListener("submit", function(event) {
                event.preventDefault();
                window.submitOrder();
            });
        }

// Video play button
        const videoBtn = document.querySelector(".video_button, .video_section_icon a");
        if (videoBtn) {
            videoBtn.addEventListener("click", function(event) {
                event.preventDefault();
                window.openVideoModal('1APwq1df6Mw');
            });
        }
    });

    // Export formatPrice for use in other files
    window.formatPrice = formatPrice;

})();
