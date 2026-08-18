const crypto = require("crypto");

const generateShareId = () => {
    return crypto.randomBytes(12).toString("hex");
};

module.exports = generateShareId;