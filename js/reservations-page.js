(function () {
    const API_BASE = '';
    const dateInput = document.getElementById("reservationDate");
    const slotGrid = document.getElementById("slotGrid");
    const form = document.getElementById("reservationPageForm");
    const message = document.getElementById("reservationMessage");
    const selectedTimeInput = document.getElementById("reservationTime");
    const submitButton = document.getElementById("reservationSubmit");

    function today() {
        const now = new Date();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");
        return now.getFullYear() + "-" + month + "-" + day;
    }

    function getCurrentTime() {
        const now = new Date();
        return String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
    }

    // Check if a slot is disabled (past or within 1 hour)
    function isSlotDisabled(slotTime, selectedDate) {
        const now = new Date();
        const today = now.toISOString().split("T")[0];
        
        if (selectedDate > today) return false;
        if (selectedDate < today) return true;
        
        const [slotHour, slotMinute] = slotTime.split(":").map(Number);
        const slotDateTime = new Date();
        slotDateTime.setHours(slotHour, slotMinute, 0, 0);
        
        const minAllowedTime = new Date(now.getTime() + 60 * 60 * 1000);
        return slotDateTime < minAllowedTime;
    }

    function setMessage(text, type) {
        message.textContent = text;
        message.className = "reservation_message " + (type || "");
    }

    function loadSlots() {
        const date = dateInput.value;
        selectedTimeInput.value = "";
        submitButton.disabled = true;
        slotGrid.innerHTML = "<div class=\"reservation_message\">Loading slots...</div>";

        fetch(API_BASE + "/reservation-slots?date=" + encodeURIComponent(date))
            .then(function (response) {
                return response.json().then(function (body) {
                    if (!response.ok) {
                        throw new Error(body.message || "Could not load slots");
                    }

                    return body;
                });
            })
            .then(function (body) {
                slotGrid.innerHTML = "";

                body.slots.forEach(function (slot) {
                    const button = document.createElement("button");
                    button.type = "button";
                    
                    // Determine button state
                    const isDisabled = slot.disabled || slot.full;
                    button.className = "slot_button" + (isDisabled ? " full" : "");
                    button.disabled = isDisabled;
                    button.dataset.time = slot.time;
                    
                    let statusText;
                    if (slot.disabled) {
                        statusText = slot.disabledReason || "Unavailable";
                    } else if (slot.full) {
                        statusText = "Full";
                    } else {
                        statusText = slot.remaining + " of " + body.limit + " available";
                    }
                    
                    button.innerHTML = "<strong>" + slot.time + "</strong><span>" + statusText + "</span>";

                    if (!isDisabled) {
                        button.addEventListener("click", function () {
                            document.querySelectorAll(".slot_button").forEach(function (slotButton) {
                                slotButton.classList.remove("active");
                            });

                            button.classList.add("active");
                            selectedTimeInput.value = slot.time;
                            submitButton.disabled = false;
                            setMessage("", "");
                        });
                    }

                    slotGrid.appendChild(button);
                });
            })
            .catch(function (error) {
                slotGrid.innerHTML = "";
                setMessage(error.message, "error");
            });
    }

    function postReservation(data) {
        return fetch(API_BASE + "/reservation", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        }).then(function (response) {
            return response.json().then(function (body) {
                if (!response.ok) {
                    throw new Error(body.message || "Reservation failed");
                }

                return body;
            });
        });
    }

    dateInput.min = today();
    dateInput.value = today();
    loadSlots();

    dateInput.addEventListener("change", loadSlots);

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        if (!selectedTimeInput.value) {
            setMessage("Please choose an available time slot.", "error");
            return;
        }

        // Frontend validation: check if slot is in the past or within 1 hour
        if (isSlotDisabled(selectedTimeInput.value, dateInput.value)) {
            setMessage("This time slot is no longer available. Please choose a time at least 1 hour from now.", "error");
            loadSlots();
            return;
        }

        submitButton.disabled = true;
        postReservation({
            name: document.getElementById("reservationName").value,
            email: document.getElementById("reservationEmail").value,
            phone: document.getElementById("reservationPhone").value,
            date: dateInput.value,
            time: selectedTimeInput.value,
            persons: document.getElementById("reservationPersons").value
        })
            .then(function (body) {
                setMessage("Reservation confirmed. " + body.remaining + " seats remain for this slot.", "success");
                form.reset();
                dateInput.value = today();
                loadSlots();
            })
            .catch(function (error) {
                setMessage(error.message, "error");
                loadSlots();
            });
    });
}());
