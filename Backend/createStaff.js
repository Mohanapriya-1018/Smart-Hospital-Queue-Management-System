
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const path = require("path");

require("dotenv").config({
    path: path.join(__dirname, ".env")
});

const Staff = require("./models/staff");

async function createStaff() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const username = "admin";
        const password = "Hospital@admin1";

        const existingStaff = await Staff.findOne({ username });

        if (existingStaff) {
            console.log("Staff account already exists!");
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await Staff.create({
            username,
            password: hashedPassword,
            role: "Staff"
        });

        console.log("Staff account created successfully!");
        console.log("Username:", username);
        console.log("Use your configured password to login.");

    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

createStaff();
