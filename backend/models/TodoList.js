const mongoose = require("mongoose");

const todoListSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        shareId: {
            type: String,
            unique: true,
            sparse: true
        },
        isPublic: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("TodoList", todoListSchema);