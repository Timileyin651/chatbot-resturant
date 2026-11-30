require('dotenv').config();
async function initializeTransaction(payload){
    const {email, orderId, amount} = payload;
    if(!email || !orderId || !Number.isFinite(Number(amount)) || Number(amount) <= 0){
        throw new Error('Invalid payment information');
    }
    const callbackUrl = `${process.env.BASE_URL}/payments/verify`;
    console.log("CALLBACK URL:", callbackUrl);
    const response = await fetch(
        "https://api.paystack.co/transaction/initialize",
        {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                amount: Math.round(Number(amount) * 100),
                currency:"NGN",
                callback_url: `${process.env.BASE_URL}/payments/verify`,
                metadata: {
                    orderId: orderId.toString()
                }
            })
        }
    );
    const result = await response.json();

    if(!response.ok || !result.status){
        throw new Error(result.message || 'Payment Initialization failed');
    }

    return result;
}

async function verifyTransaction(reference){
    const response = await fetch(
        `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
        {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`
            }
        }
    );
    const result = await response.json();

    if(!response.ok || !result.status){
        throw new Error(result.message || "Unable to verify transaction");
    }
    return result.data;
}

module.exports = {
    initializeTransaction,
    verifyTransaction
}