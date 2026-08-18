const mongoose = require("mongoose");

const todoItemSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },
        list: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "TodoList",
            required: true
        },
        completed: {
            type: Boolean,
            default: false
        },
        tags: {
            type: [String],
            default: []
        },
        position: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("TodoItem", todoItemSchema);