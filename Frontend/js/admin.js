
const API_URL = "https://smart-hospital-queue-management-system-7t9i.onrender.com";

let isLoading = false;


// STAFF AUTHENTICATION
async function staffFetch(url, options = {}) {

    const token = localStorage.getItem("staffToken");

    if (!token) {
        window.location.href = "staff-login.html";
        throw new Error("Please login as staff");
    }

    const headers = {
        ...(options.headers || {}),
        "Authorization": `Bearer ${token}`
    };

    const response = await fetch(url, {
        ...options,
        headers
    });

    if (response.status === 401 || response.status === 403) {

        localStorage.removeItem("staffToken");
        localStorage.removeItem("staffUsername");

        alert("Session expired or access denied. Please login again.");

        window.location.href = "staff-login.html";

        throw new Error("Staff authentication failed");
    }

    return response;
}


// Display Department Counts
function displayDepartmentCounts(departments) {

    const container = document.getElementById("departmentCounts");

    container.innerHTML = "";

    departments.forEach(dept => {

        const departmentName = dept._id || "Other";

        const card = document.createElement("div");

        card.className = "department-card";

        card.innerHTML = `
            <h3>${departmentName}</h3>
            <p>Total: ${dept.totalPatients ?? dept.total ?? 0}</p>
            <p>Waiting: ${dept.waiting ?? 0}</p>
            <p>Serving: ${dept.serving ?? 0}</p>
            <p>Completed: ${dept.completed ?? 0}</p>
        `;

        container.appendChild(card);

    });

}


// Get Priority Display
function getPriorityDisplay(priority) {

    if (priority === "Emergency") {
        return "🔴 Emergency";
    }

    if (priority === "Senior Citizen") {
        return "🟠 Senior Citizen";
    }

    return "🟢 Normal";
}


// Priority Verification Display
function getVerificationDisplay(token) {

    if (token.priority === "Normal") {
        return "Not Required";
    }

    if (token.priorityVerified) {
        return "✅ Verified";
    }

    return `
        <button onclick="verifyPriority('${token._id}')">
            Verify Priority
        </button>
        <p>⏳ Pending</p>
    `;
}


// Verify Patient Priority
async function verifyPriority(tokenId) {

    const confirmVerification = confirm(
        "Have you checked this patient's priority? Confirm verification?"
    );

    if (!confirmVerification) return;

    try {

        const response = await staffFetch(
            `${API_URL}/api/admin/verify-priority/${tokenId}`,
            {
                method: "PUT"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Verification failed");
        }

        alert(data.message);

        await loadAdminDashboard();

    } catch (error) {

        alert("Verification Error: " + error.message);

    }

}


// Load Admin Dashboard
async function loadAdminDashboard() {

    if (isLoading) return;

    isLoading = true;

    try {

        const department =
            document.getElementById("departmentFilter").value;

        const response = await staffFetch(
            `${API_URL}/api/admin?department=${encodeURIComponent(department)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load dashboard");
        }

        const tokens = data.tokens || [];


        // Dashboard Statistics
        const total = tokens.length;

        const waiting = tokens.filter(
            token => token.status === "Waiting"
        ).length;

        const serving = tokens.filter(
            token => token.status === "Serving"
        ).length;

        const completed = tokens.filter(
            token => token.status === "Completed"
        ).length;


        document.getElementById("totalCustomers").textContent = total;
        document.getElementById("waitingCount").textContent = waiting;
        document.getElementById("servingCount").textContent = serving;
        document.getElementById("completedCount").textContent = completed;


        // Currently Serving Patient
        const currentPatient = tokens.find(
            token => token.status === "Serving"
        );

        document.getElementById("currentToken").textContent =
            currentPatient
                ? `${currentPatient.tokenNumber} - ${currentPatient.customerName}`
                : "-";


        // Department Statistics
        displayDepartmentCounts(data.departmentCounts || []);


        // Patient Activity Table
        const table = document.getElementById("tokenTable");

        table.innerHTML = "";

        const activePatients = tokens.filter(
            token =>
                token.status === "Waiting" ||
                token.status === "Serving"
        );


        if (activePatients.length === 0) {

            table.innerHTML = `
                <tr>
                    <td colspan="10">
                        No active patients found
                    </td>
                </tr>
            `;

        } else {

            activePatients.forEach(token => {

                const row = document.createElement("tr");

                row.innerHTML = `
                    <td>${token.tokenNumber || "-"}</td>
                    <td>${token.customerName || "-"}</td>
                    <td>${token.patientAge || "-"}</td>
                    <td>${token.mobileNumber || "-"}</td>
                    <td>${token.department || "-"}</td>
                    <td>${getPriorityDisplay(token.priority)}</td>
                    <td>${getVerificationDisplay(token)}</td>
                    <td>${token.status || "-"}</td>
                    <td>
                        ${token.calledAt
                            ? new Date(token.calledAt).toLocaleString()
                            : "-"}
                    </td>
                    <td>-</td>
                `;

                table.appendChild(row);

            });

        }


        // Last Updated Time
        const lastUpdated = document.getElementById("lastUpdated");

        if (lastUpdated) {

            lastUpdated.textContent =
                "Last Updated: " + new Date().toLocaleTimeString();

        }

    } catch (error) {

        console.error("Dashboard Error:", error);

    } finally {

        isLoading = false;

    }

}


// Call Next Patient
async function callNextCustomer() {

    try {

        const department =
            document.getElementById("departmentFilter").value;

        const response = await staffFetch(
            `${API_URL}/api/admin/next`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({ department })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to call next patient");
        }

        alert(data.message);

        await loadAdminDashboard();

    } catch (error) {

        alert("Error: " + error.message);

    }

}


// Complete Patient
async function completeCustomer() {

    try {

        const department =
            document.getElementById("departmentFilter").value;

        const response = await staffFetch(
            `${API_URL}/api/admin/complete`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({ department })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to complete patient");
        }

        alert(data.message);

        await loadAdminDashboard();

    } catch (error) {

        alert("Error: " + error.message);

    }

}


// Search Patient by Token Number
async function searchCustomer() {

    const tokenNumber = document
        .getElementById("searchToken")
        .value.trim()
        .toUpperCase();

    const result = document.getElementById("searchResult");

    if (!tokenNumber) {

        result.textContent = "Please enter a token number";

        return;

    }

    try {

        const response = await staffFetch(
            `${API_URL}/api/admin`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Search failed");
        }

        const patient = (data.tokens || []).find(
            token =>
                token.tokenNumber &&
                token.tokenNumber.toUpperCase() === tokenNumber
        );


        if (patient) {

            result.innerHTML = `
                <p><strong>Token:</strong> ${patient.tokenNumber}</p>
                <p><strong>Name:</strong> ${patient.customerName}</p>
                <p><strong>Age:</strong> ${patient.patientAge || "-"}</p>
                <p><strong>Mobile:</strong> ${patient.mobileNumber || "-"}</p>
                <p><strong>Department:</strong> ${patient.department || "-"}</p>

                <p><strong>Priority:</strong>
                    ${getPriorityDisplay(patient.priority)}
                </p>

                <p><strong>Priority Verification:</strong>
                    ${patient.priority === "Normal"
                        ? "Not Required"
                        : patient.priorityVerified
                            ? "Verified"
                            : "Pending"}
                </p>

                <p><strong>Status:</strong> ${patient.status}</p>
            `;

        } else {

            result.textContent = "Patient not found";

        }

    } catch (error) {

        result.textContent = "Search failed: " + error.message;

    }

}


// STAFF LOGOUT
function staffLogout() {

    localStorage.removeItem("staffToken");
    localStorage.removeItem("staffUsername");

    window.location.href = "staff-login.html";

}


// Page Loading
document.addEventListener("DOMContentLoaded", () => {

    // Check Staff Login
    if (!localStorage.getItem("staffToken")) {

        window.location.href = "staff-login.html";

        return;

    }


    const departmentFilter =
        document.getElementById("departmentFilter");

    departmentFilter.addEventListener("change", () => {

        loadAdminDashboard();

    });


    loadAdminDashboard();


    // Auto Refresh Every 5 Seconds
    setInterval(() => {

        loadAdminDashboard();

    }, 5000);

});
