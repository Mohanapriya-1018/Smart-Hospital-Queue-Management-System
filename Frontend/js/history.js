
const API_URL = "http://127.0.0.1:5000";

let completedPatients = [];


// STAFF AUTHENTICATION
function getStaffHeaders() {

    const token = localStorage.getItem("staffToken");

    if (!token) {
        window.location.href = "staff-login.html";
        return null;
    }

    return {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
    };
}


// STAFF LOGOUT
function staffLogout() {

    localStorage.removeItem("staffToken");
    localStorage.removeItem("staffUsername");

    window.location.href = "staff-login.html";
}


// LOAD COMPLETED PATIENT HISTORY
async function loadPatientHistory() {

    const table = document.getElementById("historyTable");

    const headers = getStaffHeaders();

    if (!headers) return;

    try {

        const response = await fetch(
            `${API_URL}/api/admin/history`,
            { headers }
        );

        const data = await response.json();

        if (response.status === 401) {
            staffLogout();
            return;
        }

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to load patient history"
            );
        }

        completedPatients = data.tokens || [];

        document.getElementById("completedTotal").textContent =
            completedPatients.length;

        displayHistory(completedPatients);

    } catch (error) {

        table.innerHTML = `
            <tr>
                <td colspan="10">
                    Error loading history: ${error.message}
                </td>
            </tr>
        `;

    }
}


// DISPLAY PATIENT HISTORY
function displayHistory(patients) {

    const table = document.getElementById("historyTable");

    table.innerHTML = "";

    if (patients.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="10">
                    No completed patients found
                </td>
            </tr>
        `;

        return;
    }

    patients.forEach(patient => {

        const row = document.createElement("tr");

        const values = [

            patient.tokenNumber || "-",

            patient.customerName || "-",

            patient.patientAge || "-",

            patient.mobileNumber || "-",

            patient.department || "-",

            patient.priority || "Normal",

            patient.status || "-",

            patient.calledAt
                ? new Date(patient.calledAt).toLocaleString()
                : "-",

            patient.completedAt
                ? new Date(patient.completedAt).toLocaleString()
                : "-"

        ];

        values.forEach((value, index) => {

            const cell = document.createElement("td");

            cell.textContent = value;

            if (index === 6) {
                cell.className = "completed-status";
            }

            row.appendChild(cell);

        });


        // INDIVIDUAL DELETE BUTTON
        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {
            deletePatient(patient._id);
        });

        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);

        table.appendChild(row);

    });

}


// DELETE INDIVIDUAL PATIENT
async function deletePatient(patientId) {

    const confirmDelete = confirm(
        "Are you sure you want to permanently delete this patient history?"
    );

    if (!confirmDelete) return;

    const headers = getStaffHeaders();

    if (!headers) return;

    try {

        const response = await fetch(
            `${API_URL}/api/admin/history/${patientId}`,
            {
                method: "DELETE",
                headers
            }
        );

        const data = await response.json();

        if (response.status === 401) {
            staffLogout();
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Delete failed");
        }

        alert(data.message);

        await loadPatientHistory();

    } catch (error) {

        alert("Error: " + error.message);

    }
}


// DELETE ALL COMPLETED PATIENT HISTORY
async function deleteAllHistory() {

    if (completedPatients.length === 0) {

        alert("No patient history available to delete.");

        return;
    }

    const confirmDelete = confirm(
        "Are you sure you want to permanently delete ALL completed patient history?"
    );

    if (!confirmDelete) return;

    const headers = getStaffHeaders();

    if (!headers) return;

    try {

        const response = await fetch(
            `${API_URL}/api/admin/history`,
            {
                method: "DELETE",
                headers
            }
        );

        const data = await response.json();

        if (response.status === 401) {
            staffLogout();
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Delete failed");
        }

        alert(data.message);

        await loadPatientHistory();

    } catch (error) {

        alert("Error: " + error.message);

    }
}


// SEARCH PATIENT HISTORY
function searchHistory() {

    const searchValue = document
        .getElementById("historySearch")
        .value.trim()
        .toLowerCase();

    const filteredPatients = completedPatients.filter(patient => {

        const tokenNumber =
            (patient.tokenNumber || "").toLowerCase();

        const patientName =
            (patient.customerName || "").toLowerCase();

        return (
            tokenNumber.includes(searchValue) ||
            patientName.includes(searchValue)
        );

    });

    displayHistory(filteredPatients);

}


// PAGE LOADING
document.addEventListener("DOMContentLoaded", () => {

    loadPatientHistory();

});
