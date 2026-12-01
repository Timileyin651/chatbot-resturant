const User = require("../models/user.model");
const userService = require('../services/user.service')
const orderService = require('../services/order.service');
const paysackService = require('../services/paystack.service');

function registerChatSocket(io) {
  io.on("connection", (socket) => {
    console.log(`Connected ${socket.id}`);
    // socket.join(`user:${socket}`)
    socket.on("user:checkIn", async (payload, callback) => {
      try {
        const { name, email, phone } = payload || {};
        if (!name || !email || !phone) {
          return callback?.({
            success: false,
            message: "All fields are required",
          });
        }
        //checks for dublicate email before sending the payload
        const normalizedEmail = email.trim().toLowerCase();
        const userExist = await User.findOne({
            email: normalizedEmail
        });
        if(!userExist){
            const user = await userService.createUser(payload);
            return callback?.({
            success: true,
            data: user,
          });
        }
        return callback?.({
            success: true,
            data: userExist,
          });
      } catch (error) {
        console.error("User check-in error:", error);
        return callback?.({
          success: false,
          message: "Unable to register user",
        });
      }
    });

    socket.on("user:checkOut", async(payload, callback) => {
      try {
        const {email, menuItems} = payload || {};
        if(!email || !menuItems) {
          return callback?.({
            success:false,
            message: "All fields are required"
          });
        }
        const orderData = await orderService.placeOrder({email,menuItems});
        console.log('OrderData', orderData);
        // console.log('OrderData', menuItems);
        const payment = await paysackService.initializeTransaction(orderData);
        console.log("PaymentData", payment)
        await orderService.savePaymentReference(orderData.orderId,payment.data.reference)
        return callback?.({
          success:true,
          data: {
            orderId: orderData.orderId,
            reference: payment.data.reference,
            authorizationUrl: payment.data.authorization_url
          }
        });
      } catch (error) {
        console.error("User check-Out error:", error);
        return callback?.({
          success: false,
          message: "Unable to checkout",
        });
        
      }
    });

    socket.on("user:previousOrder", async(payload, callback) => {
      try {
        const {email} = payload || {};
        if(!email){
          return callback?.({
            success: false,
            messsage: "Email field is required"
          });
        }
        const previousOrder = await orderService.getPreviousOrders(email)
        // console.log(JSON.stringify(previousOrder, null, 3));
        return callback?.({
          success:true,
          data: {
            previousOrders: previousOrder,
            message:'Order history received successfully'
          }
        })
      } catch (error) {
        console.log('user:previousOrder', error);
        return callback?.({
          success: false,
          message: error.message || "Unable to retrieve previous orders"
        });
      }
    })


    socket.on("disconnect", () => {
      console.log(`Disconnected: ${socket.id}`);
    });
  });
}

module.exports = registerChatSocket;
