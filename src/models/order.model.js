const mongoose = require("mongoose");



const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "ResturantUser",
        required: true
    },

    menuItems: [
        {
            menuItem: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Menu",
                required: true
            },
            quantity: {
                type: Number,
                required: true,
                min: 1,
                default:1
            }
        }
    ],
    status: {
        type: String,
        enum: [
            "pending",
            "placed",
        ],
        default: "pending"  
    },

    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },
    paymentStatus: {
        type: String,
        enum: [
            "pending",
            "paid",
        ],
        default: "pending"
    },

    paymentMethod: {
        type: String,
        enum: [
            "cash",
            "card",
            "transfer"
        ],
        default:"card"
    },
    paymentReference: {
        type: String,
        default: null
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Order", orderSchema);

