
const mongoose = require("mongoose");

const staffSchema = new mongoose.Schema({

    username: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type: String,
        default: "Staff"
    }

}, {
    timestamps: true
});

module.exports = mongoose.model("Staff", staffSchema);
