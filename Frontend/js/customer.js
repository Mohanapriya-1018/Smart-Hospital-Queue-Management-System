
const API_URL = `http://${window.location.hostname}:5000`;

let trackingInterval = null;

let currentTokenNumber = null;

let previousStatus = null;

let soundEnabled = false;


// Page Loading
document.addEventListener("DOMContentLoaded", function () {

    const registerButton =
        document.getElementById("registerButton");

    registerButton.addEventListener("click", generateToken);


    document.getElementById("soundButton")
        .addEventListener("click", toggleSound);


    // Restore Previous Token

    const savedToken = localStorage.getItem("hospitalPatientToken");

    if (savedToken) {

        currentTokenNumber = savedToken;

        startLiveTracking(savedToken);

    }

});


// Generate Patient Token
async function generateToken() {

    const customerName =
        document.getElementById("customerName").value.trim();

    const patientAge =
        document.getElementById("patientAge").value;

    const mobileNumber =
        document.getElementById("mobileNumber").value.trim();

    const department =
        document.getElementById("department").value;

    const priority =
        document.getElementById("priority").value;


    // Validation

    if (!customerName || !patientAge ||
        !mobileNumber || !department) {

        alert("Please fill all patient details");

        return;

    }

    if (Number(patientAge) < 1 || Number(patientAge) > 120) {

        alert("Enter valid patient age");

        return;

    }

    if (!/^[0-9]{10}$/.test(mobileNumber)) {

        alert("Enter valid 10-digit mobile number");

        return;

    }


    const button = document.getElementById("registerButton");

    button.disabled = true;

    button.innerText = "Generating Token...";


    try {

        const response = await fetch(
            `${API_URL}/api/token/generate`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    customerName,

                    patientAge: Number(patientAge),

                    mobileNumber,

                    department,

                    priority

                })
            }
        );


        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.message || "Token generation failed"
            );

        }


        if (!data.token || !data.token.tokenNumber) {

            throw new Error("Token number not received");

        }


        const tokenNumber = data.token.tokenNumber;


        // Save Token for Page Refresh

        currentTokenNumber = tokenNumber;

        previousStatus = data.token.status;

        localStorage.setItem(
            "hospitalPatientToken",
            tokenNumber
        );


        // Display Patient Details

        document.getElementById("tokenNumber").innerText =
            tokenNumber;

        document.getElementById("tokenStatus").innerText =
            data.token.status;

        document.getElementById("displayName").innerText =
            data.token.customerName;

        document.getElementById("displayDepartment").innerText =
            data.token.department;

        document.getElementById("displayPriority").innerText =
            data.token.priority || "Normal";


        // Start Live Tracking

        startLiveTracking(tokenNumber);


        alert(
            "Registration Successful! Your Token Number: " +
            tokenNumber
        );


    } catch (error) {

        console.error("Registration Error:", error);

        alert("Registration Failed: " + error.message);

    } finally {

        button.disabled = false;

        button.innerText = "Register & Generate Token";

    }

}


// Start Live Tracking
function startLiveTracking(tokenNumber) {

    if (trackingInterval !== null) {

        clearInterval(trackingInterval);

    }

    currentTokenNumber = tokenNumber;

    loadLiveTracking(tokenNumber);


    trackingInterval = setInterval(function () {

        loadLiveTracking(tokenNumber);

    }, 5000);

}


// Load Live Tracking
async function loadLiveTracking(tokenNumber) {

    try {

        const response = await fetch(
            `${API_URL}/api/token/track/${encodeURIComponent(tokenNumber)}`
        );


        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.message || "Tracking failed"
            );

        }


        const patient = data.token;

        if (!patient) {

            throw new Error("Patient details not found");

        }


        // Update Patient Details

        document.getElementById("tokenNumber").innerText =
            patient.tokenNumber;

        document.getElementById("tokenStatus").innerText =
            patient.status;

        document.getElementById("displayName").innerText =
            patient.customerName;

        document.getElementById("displayDepartment").innerText =
            patient.department;

        document.getElementById("displayPriority").innerText =
            patient.priority || "Normal";


        // Update Queue Details

        document.getElementById("waitingAhead").innerText =
            data.waitingAhead ?? 0;

        document.getElementById("waitingCount").innerText =
            data.waitingCount ?? 0;

        document.getElementById("currentServing").innerText =
            data.currentServing || "-";


        // Estimated Waiting Time
        // Display only when backend provides the estimate

        document.getElementById("estimatedWait").innerText =
            data.estimatedWaitMinutes !== undefined
                ? data.estimatedWaitMinutes + " minutes"
                : "Not Available";


        // Check Personal Notification

        checkPatientNotification(patient.status);


    } catch (error) {

        console.error("Tracking Error:", error);

    }

}


// Check Patient Status Change
function checkPatientNotification(newStatus) {

    // Notify only when own patient moves from Waiting to Serving

    if (
        previousStatus === "Waiting" &&
        newStatus === "Serving"
    ) {

        showTurnNotification();

    }


    previousStatus = newStatus;

}


// Show Personal Notification
function showTurnNotification() {

    const notificationBox =
        document.getElementById("notificationBox");

    document.getElementById("notificationTitle").innerText =
        "🔔 It's Your Turn!";

    document.getElementById("notificationMessage").innerText =
        "Please proceed to the doctor's consultation room.";


    notificationBox.classList.add("show");


    // Play Sound Only if Enabled

    if (soundEnabled) {

        playNotificationSound();

    }

}


// Sound ON / OFF
function toggleSound() {

    soundEnabled = !soundEnabled;

    const button = document.getElementById("soundButton");


    if (soundEnabled) {

        button.innerText = "🔊 Sound: ON";

        button.style.background = "#087f83";

        // Test sound after user click

        playNotificationSound();

    } else {

        button.innerText = "🔇 Sound: OFF";

        button.style.background = "#334155";

    }

}


// Notification Beep Sound
function playNotificationSound() {

    try {

        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) return;

        const audioContext = new AudioContextClass();

        const oscillator = audioContext.createOscillator();

        const gainNode = audioContext.createGain();


        oscillator.connect(gainNode);

        gainNode.connect(audioContext.destination);


        oscillator.type = "sine";

        oscillator.frequency.value = 850;

        gainNode.gain.value = 0.15;


        oscillator.start();

        oscillator.stop(audioContext.currentTime + 0.35);


        oscillator.onended = function () {

            audioContext.close();

        };

    } catch (error) {

        console.error("Sound Error:", error);

    }

}
