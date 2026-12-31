
const express = require("express");
const router = express.Router();
const Token = require("../models/token");

const AVERAGE_SERVICE_TIME = 10;


// Priority Ranking
function getPriorityRank(token) {
    if (token.priorityVerified === true) {
        if (token.priority === "Emergency") return 1;
        if (token.priority === "Senior Citizen") return 2;
    }

    return 3;
}


// Test Token Route
router.get("/test", (req, res) => {
    res.json({
        message: "Token Route Working!"
    });
});


// Generate New Patient Token
router.post("/generate", async (req, res) => {
    try {

        const {
            customerName,
            patientAge,
            mobileNumber,
            department,
            priority
        } = req.body;

        // Validate Patient Details
        if (
            !customerName ||
            !patientAge ||
            !mobileNumber ||
            !department
        ) {
            return res.status(400).json({
                message: "All patient details are required"
            });
        }

        if (
            Number(patientAge) <= 0 ||
            Number(patientAge) > 120
        ) {
            return res.status(400).json({
                message: "Enter a valid patient age"
            });
        }

        if (!/^[0-9]{10}$/.test(mobileNumber)) {
            return res.status(400).json({
                message: "Enter a valid 10-digit mobile number"
            });
        }

        // Validate Priority
        const selectedPriority = priority || "Normal";

        const validPriorities = [
            "Emergency",
            "Senior Citizen",
            "Normal"
        ];

        if (!validPriorities.includes(selectedPriority)) {
            return res.status(400).json({
                message: "Invalid patient priority"
            });
        }

        // Generate globally continuing token number
        // Previous records are included in the count.
        const count = await Token.countDocuments();

        const newToken = new Token({
            customerName: customerName.trim(),
            patientAge: Number(patientAge),
            mobileNumber,
            department,
            priority: selectedPriority,
            tokenNumber: "Q" + String(count + 1).padStart(3, "0")
        });

        await newToken.save();

        res.status(201).json({
            message: "Patient token generated successfully",
            token: newToken
        });

    } catch (error) {

        console.error("Token Generation Error:", error);

        res.status(500).json({
            message: error.message
        });

    }
});


// Department-wise Patient Live Tracking
router.get("/track/:tokenNumber", async (req, res) => {
    try {

        const tokenNumber = req.params.tokenNumber;

        const token = await Token.findOne({ tokenNumber });

        if (!token) {
            return res.status(404).json({
                message: "Token not found"
            });
        }

        // Same Department Waiting Patients
        const waitingPatients = await Token.find({
            department: token.department,
            status: "Waiting"
        });

        // Sort by verified priority and then FIFO
        waitingPatients.sort((a, b) => {

            const priorityDifference =
                getPriorityRank(a) - getPriorityRank(b);

            if (priorityDifference !== 0) {
                return priorityDifference;
            }

            return new Date(a.createdAt) - new Date(b.createdAt);
        });

        // Find number of patients ahead
        let waitingAhead = 0;

        if (token.status === "Waiting") {

            const tokenIndex = waitingPatients.findIndex(
                patient =>
                    patient._id.toString() === token._id.toString()
            );

            waitingAhead = tokenIndex >= 0 ? tokenIndex : 0;
        }

        const waitingCount = waitingPatients.length;

        // Current Serving Patient
        const currentServing = await Token.findOne({
            department: token.department,
            status: "Serving"
        }).sort({ calledAt: 1 });

        // Estimated Waiting Time
        let estimatedWaitMinutes = 0;

        if (token.status === "Waiting") {
            estimatedWaitMinutes =
                waitingAhead * AVERAGE_SERVICE_TIME;
        }

        res.json({
            token: token,

            department: token.department,

            priority: token.priority || "Normal",

            waitingAhead: waitingAhead,

            waitingCount: waitingCount,

            estimatedWaitMinutes: estimatedWaitMinutes,

            averageServiceTime: AVERAGE_SERVICE_TIME,

            currentServing: currentServing
                ? currentServing.tokenNumber
                : "None"
        });

    } catch (error) {

        console.error("Patient Tracking Error:", error);

        res.status(500).json({
            message: error.message
        });

    }
});

module.exports = router;
