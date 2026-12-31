
const mongoose = require("mongoose");

const tokenSchema = new mongoose.Schema({

    // Patient Details
    customerName: {
        type: String,
        required: true
    },

    patientAge: {
        type: Number,
        required: true
    },

    mobileNumber: {
        type: String,
        required: true
    },

    department: {
        type: String,
        required: true
    },

    // Patient Priority
    priority: {
        type: String,
        enum: ["Emergency", "Senior Citizen", "Normal"],
        default: "Normal"
    },

    // Staff Priority Verification
    priorityVerified: {
        type: Boolean,
        default: false
    },

    verifiedAt: {
        type: Date,
        default: null
    },

    // Token Details
    tokenNumber: {
        type: String,
        unique: true
    },

    status: {
        type: String,
        default: "Waiting"
    },

    // Activity History
    createdAt: {
        type: Date,
        default: Date.now
    },

    calledAt: {
        type: Date,
        default: null
    },

    completedAt: {
        type: Date,
        default: null
    }

});

module.exports = mongoose.model("Token", tokenSchema);
