const mongoose = require("mongoose");

const menuSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        unique:true
    },

    price: {
        type: Number,
        required: true,
        min: 0
    },

    category: {
        type: String,
        required: true,
        enum: [
            "food",
            "drinks",
            "desserts",
            "snacks"
        ]
    },

}, {
    timestamps: true
});

module.exports = mongoose.model("Menu", menuSchema);