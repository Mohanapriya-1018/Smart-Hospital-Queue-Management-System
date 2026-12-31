
const jwt = require("jsonwebtoken");

const verifyStaff = (req, res, next) => {

    try {

        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Staff login required"
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (decoded.role !== "Staff") {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        req.staff = decoded;

        next();

    } catch (error) {

        return res.status(401).json({
            message: "Invalid or expired login. Please login again."
        });

    }

};

module.exports = verifyStaff;
