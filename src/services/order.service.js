const User = require("../models/user.model");
const Menu = require("../models/menu.model");
const Order = require("../models/order.model");
const logger = require('../utils/logger')

async function placeOrder(payload) {
  const { email, menuItems } = payload;
  if (!email || !Array.isArray(menuItems) || menuItems.length === 0) {
    throw new Error("All fields are required");
  }
  //for of interate over the values
  for(const item of menuItems){
    if(!item.menuItem || !Number.isInteger(item.quantity) || item.quantity < 1){
        throw new Error("Invalid menu item or quantity")    
    }
  }
  //check user
  const user = await User.findOne({ email });
  if (!user) {
    throw new Error("User not found");
  }
  //get all menus
  const menuIds = menuItems.map(item => item.menuItem);

  const menus = await Menu.find({
    _id: {$in: menuIds}
  });
  if(!menus){
    throw new Error('No menu found');
  }
  let totalAmount = 0
  
  const orderItems = menuItems.map((item => {
    const menu = menus.find(
        menu => menu._id.toString() === item.menuItem.toString()
    );
    totalAmount += menu.price * item.quantity;
    return {
        menuItem: menu._id,
        quantity: item.quantity
    };
 }));
 const orderPlaced = await Order.create({
    user: user._id,
    menuItems: orderItems,
    totalAmount
 });
 return {
  email: user.email,
  orderId: orderPlaced._id,
  amount: totalAmount
 };
}

//paystack reference
async function savePaymentReference(orderId, reference){
  return await Order.findByIdAndUpdate(
    orderId,
    {
      paymentReference: reference
    },
    {new : true}
  );
}

async function updatePaymentStatus(reference, status){
  return await Order.findOneAndUpdate(
    {paymentReference: reference},
    {paymentStatus: status},
    {new: true}
  );
}

async function findOrderByReference(reference){
  return await Order.findOne({
    paymentReference: reference
  });
}

async function getPreviousOrders(email){
  const user = await User.findOne({email})
  const data = await Order.find({user: user._id, paymentStatus: 'paid'})
  .select("totalAmount paymentStatus menuItems")
  .populate('menuItems.menuItem');
  if(data.length === 0){
    return {
      message: 'No orders yet',
      orders: []
    };
  }
  console.log('data', data)
  return {
    orders: data.map(order => ({
      totalAmount: order.totalAmount,
      menuItems: order.menuItems.map(item => ({
        name: item.menuItem.name,
        quantity: item.quantity
      })),
    })),
    message: "Previous orders retrieved successfully",
  }
}

module.exports = { placeOrder, savePaymentReference, updatePaymentStatus, findOrderByReference, getPreviousOrders}
