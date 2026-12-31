
const API_URL = "https://smart-hospital-queue-management-system-7t9i.onrender.com";

// Page Loading
document.addEventListener("DOMContentLoaded", function () {

    const registerButton = document.getElementById("registerButton");

    if (registerButton) {
        registerButton.addEventListener("click", generateToken);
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


        // Save Patient Token
        localStorage.setItem(
            "hospitalPatientToken",
            tokenNumber
        );


        // Save Patient Details
        localStorage.setItem(
            "hospitalPatientDetails",
            JSON.stringify(data.token)
        );


        // Open Token Details Page
        window.location.href =
            "token-details.html?token=" +
            encodeURIComponent(tokenNumber);


    } catch (error) {

        console.error("Registration Error:", error);

        alert("Registration Failed: " + error.message);

    } finally {

        button.disabled = false;
        button.innerText = "Register & Generate Token";

    }

}
