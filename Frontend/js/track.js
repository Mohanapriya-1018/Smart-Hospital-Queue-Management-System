
const API_URL =
"https://smart-hospital-queue-management-system-7t9i.onrender.com";

let trackingInterval = null;
let previousStatus = null;
let soundEnabled = false;

document.addEventListener("DOMContentLoaded", function () {

    const params = new URLSearchParams(window.location.search);
    const tokenNumber = params.get("token");

    document.getElementById("soundButton")
        .addEventListener("click", toggleSound);

    if (!tokenNumber) {

        document.getElementById("tokenNumber").innerText =
            "Token Not Found";

        document.getElementById("updateMessage").innerText =
            "Please open Live Tracking from your Token Details page.";

        return;
    }

    loadLiveTracking(tokenNumber);

    trackingInterval = setInterval(function () {
        loadLiveTracking(tokenNumber);
    }, 5000);

});


async function loadLiveTracking(tokenNumber) {

    try {

        const response = await fetch(
            `${API_URL}/api/token/track/${encodeURIComponent(tokenNumber)}`
        );

        const data = await response.json();

        if (!response.ok || !data.token) {
            throw new Error(data.message || "Token not found");
        }

        const patient = data.token;

        document.getElementById("tokenNumber").innerText =
            patient.tokenNumber || "-";

        document.getElementById("patientName").innerText =
            patient.customerName || "-";

        document.getElementById("departmentName").innerText =
            patient.department || "-";

        document.getElementById("patientPriority").innerText =
            patient.priority || "Normal";

        document.getElementById("tokenStatus").innerText =
            patient.status || "-";

        document.getElementById("waitingAhead").innerText =
            data.waitingAhead ?? 0;

        document.getElementById("waitingCount").innerText =
            data.waitingCount ?? 0;

        document.getElementById("currentServing").innerText =
            data.currentServing || "-";

        const estimatedTime =
            document.getElementById("estimatedTime");

        if (patient.status === "Serving") {

            estimatedTime.innerText = "Your turn now!";

        } else if (patient.status === "Completed") {

            estimatedTime.innerText = "Completed";

        } else {

            estimatedTime.innerText =
                data.estimatedWaitMinutes !== undefined
                    ? data.estimatedWaitMinutes + " minutes"
                    : "Not Available";
        }

        if (
            previousStatus === "Waiting" &&
            patient.status === "Serving"
        ) {
            showTurnNotification();
        }

        previousStatus = patient.status;

        document.getElementById("updateMessage").innerText =
            "Live tracking active • Updated every 5 seconds";

    } catch (error) {

        console.error("Tracking Error:", error);

        document.getElementById("updateMessage").innerText =
            error.message;

    }

}


function showTurnNotification() {

    document.getElementById("notificationTitle").innerText =
        "Your Turn!";

    document.getElementById("notificationMessage").innerText =
        "Please proceed to the doctor's consultation room.";

    document.getElementById("notificationBox")
        .classList.add("show");

    if (soundEnabled) {
        playNotificationSound();
    }

}


function toggleSound() {

    soundEnabled = !soundEnabled;

    const button = document.getElementById("soundButton");

    if (soundEnabled) {

        button.innerText = "Sound: ON";
        button.style.background = "#087f83";

    } else {

        button.innerText = "Sound: OFF";
        button.style.background = "#334155";

    }

}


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
