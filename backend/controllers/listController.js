const TodoList = require("../models/TodoList");
const TodoItem = require("../models/TodoItem");

const getLists = async (req, res) => {
    try {
        const lists = await TodoList.find({
            owner: req.user.id
        }).sort({ createdAt: 1 });

        const listsWithCounts = await Promise.all(
            lists.map(async list => {
                const taskCount = await TodoItem.countDocuments({
                    list: list._id
                });

                return {
                    ...list.toObject(),
                    taskCount
                };
            })
        );

        res.status(200).json({
            success: true,
            lists: listsWithCounts
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch lists"
        });
    }
};

const createList = async (req, res) => {
    try {
        const { name } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "List name is required"
            });
        }

        const list = await TodoList.create({
            name: name.trim(),
            owner: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "List created successfully",
            list
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to create list"
        });
    }
};

const getListById = async (req, res) => {
    try {
        const list = await TodoList.findOne({
            _id: req.params.id,
            owner: req.user.id
        });

        if (!list) {
            return res.status(404).json({
                success: false,
                message: "List not found"
            });
        }

        const tasks = await TodoItem.find({
            list: list._id
        }).sort({ position: 1, createdAt: 1 });

        res.status(200).json({
            success: true,
            list,
            tasks
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch list"
        });
    }
};

const renameList = async (req, res) => {
    try {
        const { name } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "List name is required"
            });
        }

        const list = await TodoList.findOneAndUpdate(
            {
                _id: req.params.id,
                owner: req.user.id
            },
            {
                name: name.trim()
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!list) {
            return res.status(404).json({
                success: false,
                message: "List not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "List renamed successfully",
            list
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to rename list"
        });
    }
};

const deleteList = async (req, res) => {
    try {
        const list = await TodoList.findOneAndDelete({
            _id: req.params.id,
            owner: req.user.id
        });

        if (!list) {
            return res.status(404).json({
                success: false,
                message: "List not found"
            });
        }

        await TodoItem.deleteMany({
            list: list._id
        });

        res.status(200).json({
            success: true,
            message: "List deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete list"
        });
    }
};

module.exports = {
    getLists,
    createList,
    getListById,
    renameList,
    deleteList
};