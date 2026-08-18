const User = require("../models/User");

const authMiddleware = async (req, res, next) => {
    try {
        const userId = req.headers["x-user-id"];

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const user = await User.findById(userId).select(
            "_id name email"
        );

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid user"
            });
        }

        req.user = {
            id: user._id,
            name: user.name,
            email: user.email
        };

        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            message: "Authentication failed"
        });
    }
};

module.exports = authMiddleware;