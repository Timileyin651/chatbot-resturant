require("dotenv").config();

const express = require("express");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const path = require("path");

const userRouter = require("./routes/user.route");
const webhookRouter = require("./routes/paystack.webhook");
const paymentRouter = require("./routes/payment.route");
const logger = require('./utils/logger')

const Menu = require("./models/menu.model");


const app = express();


app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

//trust render proxy i.e browser(client) -> render proxy -> nodeApplication
app.set('trust proxy', 1);

app.use(express.static(path.join(__dirname, "../public")));

//paystack webhook
app.use("/webhooks", webhookRouter);


app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//session
app.use(
    session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,

        store: MongoStore.create({
            mongoUrl: process.env.MONGODB_URL,
        }),

        cookie: {
            maxAge: 5 * 60 * 1000,
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
        },
    })
);


// User routes
app.use("/user", userRouter);

// Payment verification 
app.use("/payments", paymentRouter);

//homepage
const categoryOrder = ["food", "drinks", "desserts", "snacks"];

app.get("/", async (req, res, next) => {
    try {
        const items = await Menu.find().lean();

        items.sort((a, b) => {
            const categoryA = categoryOrder.indexOf(a.category);
            const categoryB = categoryOrder.indexOf(b.category);

            return categoryA - categoryB;
        });

        return res.render("index", { items });

    } catch (error) {
        return next(error);
    }
});

app.use((req, res) => {
    res.status(404).send("Page not found");
});


//global error handler
app.use((err, req, res, next) => {
    logger.error('Application Error',{error:err.message})
    // console.error("Application Error:", err);
    return res.status(500).send("Something went wrong. Please try again.");
});

module.exports = app;
