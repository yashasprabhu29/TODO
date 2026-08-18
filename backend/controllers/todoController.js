const TodoList = require("../models/TodoList");
const TodoItem = require("../models/TodoItem");

const verifyListOwnership = async (listId, userId) => {
    return TodoList.findOne({
        _id: listId,
        owner: userId
    });
};

const getTodos = async (req, res) => {
    try {
        const list = await verifyListOwnership(
            req.params.listId,
            req.user.id
        );

        if (!list) {
            return res.status(404).json({
                success: false,
                message: "List not found"
            });
        }

        const todos = await TodoItem.find({
            list: list._id
        }).sort({
            position: 1,
            createdAt: 1
        });

        res.status(200).json({
            success: true,
            todos
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch todo items"
        });
    }
};

const createTodo = async (req, res) => {
    try {
        const { title, tags } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Todo title is required"
            });
        }

        const list = await verifyListOwnership(
            req.params.listId,
            req.user.id
        );

        if (!list) {
            return res.status(404).json({
                success: false,
                message: "List not found"
            });
        }

        const lastTodo = await TodoItem.findOne({
            list: list._id
        }).sort({
            position: -1
        });

        const position = lastTodo
            ? lastTodo.position + 1
            : 0;

        const todo = await TodoItem.create({
            title: title.trim(),
            list: list._id,
            tags: Array.isArray(tags) ? tags : [],
            position
        });

        res.status(201).json({
            success: true,
            message: "Todo created successfully",
            todo
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to create todo"
        });
    }
};

const updateTodo = async (req, res) => {
    try {
        const { title, tags, completed } = req.body;

        const list = await verifyListOwnership(
            req.params.listId,
            req.user.id
        );

        if (!list) {
            return res.status(404).json({
                success: false,
                message: "List not found"
            });
        }

        const update = {};

        if (typeof title === "string" && title.trim()) {
            update.title = title.trim();
        }

        if (Array.isArray(tags)) {
            update.tags = tags;
        }

        if (typeof completed === "boolean") {
            update.completed = completed;
        }

        const todo = await TodoItem.findOneAndUpdate(
            {
                _id: req.params.todoId,
                list: list._id
            },
            update,
            {
                new: true,
                runValidators: true
            }
        );

        if (!todo) {
            return res.status(404).json({
                success: false,
                message: "Todo item not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Todo updated successfully",
            todo
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update todo"
        });
    }
};

const toggleTodo = async (req, res) => {
    try {
        const list = await verifyListOwnership(
            req.params.listId,
            req.user.id
        );

        if (!list) {
            return res.status(404).json({
                success: false,
                message: "List not found"
            });
        }

        const todo = await TodoItem.findOne({
            _id: req.params.todoId,
            list: list._id
        });

        if (!todo) {
            return res.status(404).json({
                success: false,
                message: "Todo item not found"
            });
        }

        todo.completed = !todo.completed;

        await todo.save();

        res.status(200).json({
            success: true,
            message: "Todo status updated",
            todo
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update todo status"
        });
    }
};

const deleteTodo = async (req, res) => {
    try {
        const list = await verifyListOwnership(
            req.params.listId,
            req.user.id
        );

        if (!list) {
            return res.status(404).json({
                success: false,
                message: "List not found"
            });
        }

        const todo = await TodoItem.findOneAndDelete({
            _id: req.params.todoId,
            list: list._id
        });

        if (!todo) {
            return res.status(404).json({
                success: false,
                message: "Todo item not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Todo deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete todo"
        });
    }
};

const reorderTodos = async (req, res) => {
    try {
        const { items } = req.body;

        if (!Array.isArray(items)) {
            return res.status(400).json({
                success: false,
                message: "Items must be an array"
            });
        }

        const list = await verifyListOwnership(
            req.params.listId,
            req.user.id
        );

        if (!list) {
            return res.status(404).json({
                success: false,
                message: "List not found"
            });
        }

        await Promise.all(
            items.map((item, index) =>
                TodoItem.updateOne(
                    {
                        _id: item.id,
                        list: list._id
                    },
                    {
                        position: index
                    }
                )
            )
        );

        const todos = await TodoItem.find({
            list: list._id
        }).sort({
            position: 1
        });

        res.status(200).json({
            success: true,
            message: "Todo order updated",
            todos
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to reorder todos"
        });
    }
};

module.exports = {
    getTodos,
    createTodo,
    updateTodo,
    toggleTodo,
    deleteTodo,
    reorderTodos
};