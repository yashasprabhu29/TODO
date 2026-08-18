const crypto = require("crypto");
const TodoList = require("../models/TodoList");
const TodoItem = require("../models/TodoItem");

const createShareLink = async (req, res) => {
    try {
        const list = await TodoList.findOne({
            _id: req.params.listId,
            owner: req.user.id
        });

        if (!list) {
            return res.status(404).json({
                success: false,
                message: "List not found"
            });
        }

        if (!list.shareId) {
            list.shareId = crypto.randomBytes(12).toString("hex");
        }

        list.isPublic = true;

        await list.save();

        res.status(200).json({
            success: true,
            message: "Public access enabled",
            shareId: list.shareId,
            shareUrl: `/shared.html?id=${list.shareId}`
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to create public link"
        });
    }
};

const getSharedList = async (req, res) => {
    try {
        const list = await TodoList.findOne({
            shareId: req.params.shareId,
            isPublic: true
        }).select("-owner");

        if (!list) {
            return res.status(404).json({
                success: false,
                message: "Shared list not found or access has been revoked"
            });
        }

        const tasks = await TodoItem.find({
            list: list._id
        })
            .select("-list")
            .sort({
                position: 1,
                createdAt: 1
            });

        res.status(200).json({
            success: true,
            list: {
                id: list._id,
                name: list.name,
                isPublic: list.isPublic
            },
            tasks
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch shared list"
        });
    }
};

const revokeShareLink = async (req, res) => {
    try {
        const list = await TodoList.findOne({
            _id: req.params.listId,
            owner: req.user.id
        });

        if (!list) {
            return res.status(404).json({
                success: false,
                message: "List not found"
            });
        }

        list.isPublic = false;
        list.shareId = undefined;

        await list.save();

        res.status(200).json({
            success: true,
            message: "Public access revoked"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to revoke public access"
        });
    }
};

const getShareStatus = async (req, res) => {
    try {
        const list = await TodoList.findOne({
            _id: req.params.listId,
            owner: req.user.id
        });

        if (!list) {
            return res.status(404).json({
                success: false,
                message: "List not found"
            });
        }

        res.status(200).json({
            success: true,
            isPublic: list.isPublic,
            shareId: list.shareId || null,
            shareUrl: list.shareId
                ? `/shared.html?id=${list.shareId}`
                : null
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch sharing status"
        });
    }
};

module.exports = {
    createShareLink,
    getSharedList,
    revokeShareLink,
    getShareStatus
};