const User = require("../models/user.model");
const userService = require('../services/user.service')
const orderService = require('../services/order.service');
const paysackService = require('../services/paystack.service');
const logger = require('../utils/logger')

function registerChatSocket(io) {
  io.on("connection", (socket) => {
    logger.info(`Connected ${socket.id}`)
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
            logger.info('userInfo',{userExist});
            return callback?.({
            success: true,
            data: user,
          });
        }
        logger.info('userInfo',{userExist});
        return callback?.({
            success: true,
            data: userExist,
          });
      } catch (error) {
        logger.error("User check-in error", {error:error.message})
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
        logger.info('Order placed successfully', {orderData})
        // console.log('OrderData', orderData);
        // console.log('OrderData', menuItems);
        const payment = await paysackService.initializeTransaction(orderData);
        logger.info('Paystack payment intialized', {payment,orderId: orderData.orderId})
        // console.log("PaymentData", payment)
        await orderService.savePaymentReference(orderData.orderId,payment.data.reference)
        logger.info('Payment reference saved', {orderId:orderData.orderId, Paymentreference: payment.data.reference})
        return callback?.({
          success:true,
          data: {
            orderId: orderData.orderId,
            reference: payment.data.reference,
            authorizationUrl: payment.data.authorization_url
          }
        });
      } catch (error) {
        logger.error("User check-Out error", {error:error.message})
        // console.error("User check-Out error:", error);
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
        logger.info("Order history received successfully",{previousOrder})
        // console.log(JSON.stringify(previousOrder, null, 3));
        return callback?.({
          success:true,
          data: {
            previousOrders: previousOrder,
            message:'Order history received successfully'
          }
        })
      } catch (error) {
        logger.error("user:previousOrder",{error:error.message})
        // console.log('user:previousOrder', error);
        return callback?.({
          success: false,
          message: error.message || "Unable to retrieve previous orders"
        });
      }
    })


    socket.on("disconnect", () => {
      logger.error("Socket disconnected", {
        socketId : `${socket.id}`
      })
      // console.log(`Disconnected: ${socket.id}`);
    });
  });
}

module.exports = registerChatSocket;
