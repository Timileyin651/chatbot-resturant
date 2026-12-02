# Restaurant Chatbot

A real-time restaurant ordering chatbot built with **Node.js, Express, Socket.IO, MongoDB and Paystack**. Customers talk to the bot in a chat window: they check in, browse the menu, build a cart, pay online, and view past orders — no page reloads, everything flows over a single WebSocket connection.

## How it works

- The homepage (`/`) renders the menu (food → drinks → desserts → snacks) from MongoDB.
- The browser opens a Socket.IO connection; each chat command prompts the bot to run a server-side handler.
- Orders are priced **server-side** from the database (never from the client), saved to MongoDB, then charged through Paystack in NGN.
- Payment is confirmed twice for safety: by the callback URL (`/payments/verify`) and by a signature-verified Paystack webhook (`/webhooks/paystack`).

## Chat commands

| Type | Action |
| ---- | ------ |
| `1`  | Check in (name, email, phone) and show the menu |
| item button | Add a menu item + quantity to the cart |
| `97` | View the current cart |
| `0`  | Clear the cart |
| `99` | Check out and pay with Paystack |
| `98` | View previous paid orders |

## Project layout

```
src/
  server.js                HTTP + Socket.IO bootstrap, MongoDB connection
  app.js                   Express app, session, routes, error handling
  config/db.js             Mongoose connection
  models/                  User, Menu, Order schemas
  services/                user, order and Paystack logic
  controllers/             REST user creation
  routes/                  /user, /payments/verify, /webhooks/paystack
  sockets/chat.socket.js   Chat events: checkIn, checkOut, previousOrder
  validation/              Joi schemas
  middleware/validate.js   Joi validation middleware
  utils/logger.js          Winston logger (console + logs/app.log)
  seed.js                  Seeds the menu
  views/                   EJS pages (index, payment-success, payment-pending)
public/                    Client CSS and chat/menu JS
```

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Create a `.env` file in the project root**

   ```env
   PORT=3000
   NODE_ENV=development
   MONGODB_URL=mongodb://127.0.0.1:27017/restaurant-chatbot
   SESSION_SECRET=some-long-random-string
   PAYSTACK_SECRET_KEY=sk_test_xxxxxxxxxxxxxxxx
   BASE_URL=http://localhost:3000
   ```

   `BASE_URL` must be the public URL of the app, because Paystack redirects back to `${BASE_URL}/payments/verify`. For local testing, expose the app with a tunnel (or use a test key with a reachable callback URL).

3. **Seed the menu**

   ```bash
   npm run seed
   ```

4. **Start the app**

   ```bash
   npm run dev     # nodemon, auto-reload
   npm start       # plain node
   ```

5. Open **http://localhost:3000** and type `1` in the chat to begin.

6. **Paystack webhook (production)** — set the webhook URL in your Paystack dashboard to:

   ```
   https://your-domain.com/webhooks/paystack
   ```

## Notes

- Logs are written to `logs/app.log` and the console.
- Sessions are stored in MongoDB via `connect-mongo` and expire after 5 minutes.
- `GET /payments/verify?reference=...` verifies the transaction amount, currency and order metadata before marking the order `paid`.
