const express = require('express');
const router = express.Router();

const orderService = require('../services/order.service');
const paystackService = require('../services/paystack.service');

router.get('/verify', async (req,res) => {
    try {
        const { reference } = req.query;
        if(!reference) {
            return res.status(400).send('Payment reference is missing');
        }
        const order = await orderService.findOrderByReference(reference);
        if(!order){
            return res.status(404).send('Order not found');
        }
        if(order.paymentStatus === "paid"){
            return res.render("payment-success", {order});
        }
        const transaction = await paystackService.verifyTransaction(reference);
        const expectedAmount = Math.round(
            Number(order.totalAmount) * 100
        );
        console.log('Verify transaction', transaction)
        const isValid = transaction.status === "success" && transaction.reference === reference 
        && transaction.amount === expectedAmount && transaction.currency === 'NGN' &&  transaction.metadata?.orderId?.toString() === order._id.toString();

        if(!isValid){
            return res.render('payment-pending', {order});
        }

        //update order to paid
        const updateOrder = await orderService.updatePaymentStatus(reference, "paid");
        return res.render("payment-success",{order: updateOrder});

    } catch (error) {
        console.log('Payment verification error', error);
        return res.status(500).send('Unable to verify payment');
    }
})

module.exports =router;