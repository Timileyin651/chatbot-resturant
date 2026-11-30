
const express = require('express');
const crypto = require('crypto');
const router = express.Router();

const orderService = require('../services/order.service');

router.post(
    '/paystack',
    express.raw({ type: 'application/json' }),
    async (req, res) => {
        try {
            const secret = process.env.PAYSTACK_SECRET_KEY;
            const signature = req.get('x-paystack-signature');

            // Check required information
            if (!secret || !Buffer.isBuffer(req.body) || !signature) {
                console.error('Missing webhook secret, raw body or signature');
                return res.sendStatus(401);
            }

            // Generate expected Paystack signature
            const expectedSignature = crypto
                .createHmac('sha512', secret)
                .update(req.body)
                .digest();

            // Safely compare signatures
            const receivedSignature = Buffer.from(signature, 'hex');

            if (
                receivedSignature.length !== expectedSignature.length ||
                !crypto.timingSafeEqual(
                    expectedSignature,
                    receivedSignature
                )
            ) {
                console.error('Invalid Paystack webhook signature');
                return res.sendStatus(401);
            }

            // Parse webhook event after signature verification
            const event = JSON.parse(req.body.toString('utf8'));

            console.log('Paystack webhook event:', event.event);

            // Ignore events we do not process
            if (event.event !== 'charge.success') {
                return res.sendStatus(200);
            }

            const transaction = event.data;

            // Find associated order
            const order = await orderService.findOrderByReference(
                transaction.reference
            );

            if (!order) {
                console.error('Order not found:', transaction.reference);
                return res.sendStatus(200);
            }

            // Paystack sends amount in kobo
            const expectedAmount = Math.round(
                Number(order.totalAmount) * 100
            );

            const isValid =
                transaction.status === 'success' &&
                Number(transaction.amount) === expectedAmount &&
                transaction.currency === 'NGN' &&
                transaction.metadata?.orderId?.toString() ===
                    order._id.toString();

            if (!isValid) {
                console.error('Payment validation failed:', transaction.reference);
                return res.sendStatus(200);
            }

            // Avoid processing an already-paid order
            if (order.paymentStatus !== 'paid') {
                await orderService.updatePaymentStatus(
                    transaction.reference,
                    'paid'
                );
            }

            console.log('Payment successfully confirmed:', transaction.reference);

            return res.sendStatus(200);

        } catch (error) {
            console.error('Paystack webhook error:', error);
            return res.sendStatus(500);
        }
    }
);

module.exports = router;
