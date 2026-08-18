const express = require("express");

const {
    getTodos,
    createTodo,
    updateTodo,
    toggleTodo,
    deleteTodo,
    reorderTodos
} = require("../controllers/todoController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

router.get("/:listId", getTodos);
router.post("/:listId", createTodo);
router.put("/:listId/:todoId", updateTodo);
router.patch("/:listId/:todoId/toggle", toggleTodo);
router.delete("/:listId/:todoId", deleteTodo);
router.put("/:listId/reorder", reorderTodos);

module.exports = router;