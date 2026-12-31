
const API_URL = `http://${window.location.hostname}:5000`;

let trackingInterval = null;

// Get Token Number from URL
window.addEventListener("DOMContentLoaded", function () {

    const urlParams = new URLSearchParams(window.location.search);
    const tokenNumber = urlParams.get("token");

    if (!tokenNumber) {
        document.getElementById("tokenNumber").innerText = "Token Not Found";

        document.getElementById("updateMessage").innerText =
            "Invalid QR Code. Token number missing.";

        return;
    }

    loadLiveTracking(tokenNumber);

    // Auto update every 5 seconds
    trackingInterval = setInterval(function () {
        loadLiveTracking(tokenNumber);
    }, 5000);

});


// Load Patient Live Tracking
async function loadLiveTracking(tokenNumber) {

    try {

        const response = await fetch(
            `${API_URL}/api/token/track/${encodeURIComponent(tokenNumber)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Tracking failed");
        }

        const patient = data.token;

        // Patient Details
        document.getElementById("patientName").innerText =
            patient.customerName;

        document.getElementById("patientPriority").innerText =
            patient.priority || "Normal";

        document.getElementById("departmentName").innerText =
            patient.department;

        // Token Details
        document.getElementById("tokenNumber").innerText =
            patient.tokenNumber;

        document.getElementById("tokenStatus").innerText =
            patient.status;

        // Queue Details
        document.getElementById("waitingAhead").innerText =
            data.waitingAhead;

        document.getElementById("waitingCount").innerText =
            data.waitingCount;

        document.getElementById("currentServing").innerText =
            data.currentServing;

        // Estimated Waiting Time
        const estimatedTime =
            document.getElementById("estimatedTime");

        if (patient.status === "Serving") {

            estimatedTime.innerText = "Your turn now!";

        } else if (patient.status === "Completed") {

            estimatedTime.innerText = "Consultation completed";

        } else {

            const waitTime =
                data.estimatedWaitMinutes ??
                (data.waitingAhead * 10);

            estimatedTime.innerText =
                waitTime + " minutes (approx.)";

        }

        // Update Message
        document.getElementById("updateMessage").innerText =
            "Live tracking active. Updated every 5 seconds.";

    } catch (error) {

        console.error("Tracking Error:", error);

        document.getElementById("updateMessage").innerText =
            "Unable to connect to hospital server: " +
            error.message;

    }

}
