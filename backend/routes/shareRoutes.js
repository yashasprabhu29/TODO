const express = require("express");

const {
    createShareLink,
    getSharedList,
    revokeShareLink,
    getShareStatus
} = require("../controllers/shareController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// ==========================================
// CREATE PUBLIC SHARE LINK
// ==========================================

router.post(
    "/:listId",
    authMiddleware,
    createShareLink
);


// ==========================================
// GET PUBLICLY SHARED LIST
// ==========================================
// This route does NOT require authentication.

router.get(
    "/public/:shareId",
    getSharedList
);


// ==========================================
// REVOKE PUBLIC SHARE LINK
// ==========================================

router.delete(
    "/:listId",
    authMiddleware,
    revokeShareLink
);


// ==========================================
// GET SHARE STATUS
// ==========================================

router.get(
    "/:listId/status",
    authMiddleware,
    getShareStatus
);


module.exports = router;