
const express = require("express");
const router = express.Router();
const Token = require("../models/token");
const verifyStaff = require("../middleware/authMiddleware");

console.log("ADMIN ROUTES LOADED");

// PRIORITY RANKING
function getPriorityRank(token) {
    if (token.priorityVerified === true) {
        if (token.priority === "Emergency") return 1;
        if (token.priority === "Senior Citizen") return 2;
    }
    return 3;
}

// IST MIDNIGHT
function getISTStartOfDay() {
    const now = new Date();

    const istDate = new Date(
        now.toLocaleString("en-US", {
            timeZone: "Asia/Kolkata"
        })
    );

    istDate.setHours(0, 0, 0, 0);

    return new Date(
        istDate.getTime() - 5.5 * 60 * 60 * 1000
    );
}

// DAILY DASHBOARD FILTER
function getDailyDashboardFilter() {
    return {
        $or: [
            { status: { $in: ["Waiting", "Serving"] } },
            { createdAt: { $gte: getISTStartOfDay() } }
        ]
    };
}


// ===================================
// PUBLIC HOSPITAL DISPLAY
// ===================================

router.get("/display", async (req, res) => {
    try {
        const tokens = await Token.find({
            status: { $in: ["Waiting", "Serving"] }
        })
        .select(
            "tokenNumber customerName department status priority priorityVerified createdAt calledAt"
        )
        .sort({ department: 1, createdAt: 1 });

        const departments = [
            ...new Set(
                tokens.map(token => token.department).filter(Boolean)
            )
        ];

        res.json({
            message: "Hospital Live Display Data",
            tokens,
            departments
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// ===================================
// STAFF AUTHENTICATION
// ===================================

router.use(verifyStaff);


// ===================================
// ADMIN DASHBOARD
// ===================================

router.get("/", async (req, res) => {
    try {
        const department = req.query.department;
        const filter = getDailyDashboardFilter();

        if (department && department !== "All") {
            filter.department = department;
        }

        const tokens = await Token.find(filter)
            .sort({ createdAt: 1 });

        const departmentCounts = await Token.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: "$department",

                    totalPatients: { $sum: 1 },

                    waiting: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "Waiting"] },
                                1,
                                0
                            ]
                        }
                    },

                    serving: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "Serving"] },
                                1,
                                0
                            ]
                        }
                    },

                    completed: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "Completed"] },
                                1,
                                0
                            ]
                        }
                    }
                }
            }
        ]);

        res.json({
            message: "Hospital Daily Admin Dashboard Data",
            tokens,
            departmentCounts
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// ===================================
// PATIENT HISTORY
// ===================================

router.get("/history", async (req, res) => {
    try {
        console.log("PATIENT HISTORY ROUTE HIT");

        const patients = await Token.find({
            status: "Completed"
        }).sort({ completedAt: -1 });

        res.json({
            message: "Patient History",
            tokens: patients
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// ===================================
// DELETE ONE COMPLETED PATIENT
// ===================================

router.delete("/history/:id", async (req, res) => {
    try {
        const deletedPatient = await Token.findOneAndDelete({
            _id: req.params.id,
            status: "Completed"
        });

        if (!deletedPatient) {
            return res.status(404).json({
                message: "Completed patient not found"
            });
        }

        res.json({
            message: "Patient history deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// ===================================
// DELETE ALL COMPLETED HISTORY
// ===================================

router.delete("/history", async (req, res) => {
    try {
        const result = await Token.deleteMany({
            status: "Completed"
        });

        res.json({
            message: `${result.deletedCount} completed patient records deleted`
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// ===================================
// VERIFY PATIENT PRIORITY
// ===================================

router.put("/verify-priority/:id", async (req, res) => {
    try {
        const token = await Token.findById(req.params.id);

        if (!token) {
            return res.status(404).json({
                message: "Patient token not found"
            });
        }

        if (token.priority === "Normal") {
            return res.status(400).json({
                message: "Normal priority does not require verification"
            });
        }

        if (token.priorityVerified) {
            return res.json({
                message: "Priority already verified",
                token
            });
        }

        token.priorityVerified = true;
        token.verifiedAt = new Date();

        await token.save();

        res.json({
            message: "Patient priority verified successfully",
            token
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// ===================================
// CALL NEXT PATIENT
// PRIORITY + FIFO
// ===================================

router.put("/next", async (req, res) => {
    try {
        const { department } = req.body;

        let filter = {
            status: "Waiting"
        };

        if (department && department !== "All") {
            filter.department = department;
        }

        const waitingPatients = await Token.find(filter);

        if (waitingPatients.length === 0) {
            return res.json({
                message: "No waiting patients in this queue"
            });
        }

        waitingPatients.sort((a, b) => {
            const difference =
                getPriorityRank(a) - getPriorityRank(b);

            if (difference !== 0) return difference;

            return new Date(a.createdAt) -
                new Date(b.createdAt);
        });

        const selectedPatient = waitingPatients[0];

        const nextToken = await Token.findOneAndUpdate(
            {
                _id: selectedPatient._id,
                status: "Waiting"
            },
            {
                $set: {
                    status: "Serving",
                    calledAt: new Date()
                }
            },
            {
                returnDocument: "after"
            }
        );

        if (!nextToken) {
            return res.status(409).json({
                message: "Queue changed. Please try again."
            });
        }

        res.json({
            message: "Next patient called successfully",
            token: nextToken
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// ===================================
// COMPLETE PATIENT
// ===================================

router.put("/complete", async (req, res) => {
    try {
        const { department } = req.body;

        let filter = {
            status: "Serving"
        };

        if (department && department !== "All") {
            filter.department = department;
        }

        const completedToken = await Token.findOneAndUpdate(
            filter,
            {
                status: "Completed",
                completedAt: new Date()
            },
            {
                returnDocument: "after",
                sort: { calledAt: 1 }
            }
        );

        if (!completedToken) {
            return res.json({
                message: "No serving patient in this queue"
            });
        }

        res.json({
            message: "Patient completed successfully",
            token: completedToken
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;
