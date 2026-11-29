const Order = require('../models/order.model');
const Menu = require("../models/menu.model");
const User = require("../models/user.model");

async function placeOrder(payload){
    const { email, MenuId, menuItems} = payload;

    //validate inputs
    if(!email || !MenuId ){
        throw new Error("All fields are required");
    }

    const user = await User.findOne({email});
    if(!user){
        throw new Error("Customer not found");
    }
    //check menu item
    const menuItem = await Menu.findById(MenuId);
    if(!menuItem){
        throw new Error('Menu not found')
    }
    
    const orderPlaced = await Order.create({
        user,
        menuItems,






    })
}

