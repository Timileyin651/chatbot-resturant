Paystack webhook execution flow Self Guide
1. Receive notification from Paystack.
2. Extract timestamp and signatures.
3. Validate timestamp.
4. Generate your own cryptographic signature.
5. Compare signatures to authenticate the notification.
6. Parse the notification into a JavaScript object.
7. Check that the event is charge.success.
8. Extract transaction details.
9. Find the corresponding order in MongoDB.
10. Validate amount, currency, status and order ID.
11. Check whether the order has already been paid.
12. Update the order to paid.
13. Return HTTP 200 to Paystack.