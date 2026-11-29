require('dotenv').config();
const mongoose = require("mongoose");
const Menu = require('./models/menu.model');
const MONGO_URL = process.env.MONGODB_URL;

const MenuData = [
  { name: "Grilled Chicken Burger", price: 3500, category: "food" },
  { name: "Margherita Pizza",       price: 4500, category: "food" },
  { name: "Beef Lasagna",           price: 5000, category: "food" },
  { name: "Chicken Fried Rice",     price: 3000, category: "food" },
  { name: "Fresh Orange Juice",     price: 1500, category: "drinks" },
  { name: "Iced Latte",             price: 2000, category: "drinks" },
  { name: "Mango Smoothie",         price: 2500, category: "drinks" },
  { name: "Sparkling Water",        price: 1000, category: "drinks" },
  { name: "Chocolate Brownie",      price: 2000, category: "desserts" },
  { name: "Cheesecake Slice",       price: 2500, category: "desserts" },
  { name: "Vanilla Ice Cream",      price: 1500, category: "desserts" },
  { name: "Chicken Wings (6 pcs)",  price: 3500, category: "snacks" },
  { name: "French Fries",           price: 1500, category: "snacks" },
  { name: "Spring Rolls",           price: 2000, category: "snacks" }
]

async function seed(){
    try {
        await mongoose.connect(MONGO_URL);
        console.log('Connected to Mongodb');
        await Menu.deleteMany({});
        const seedMenu = await Menu.insertMany(MenuData);
        console.log(`Seeded ${seedMenu.length} menu items`)
    } catch (error) {
        console.log("Seeding failed", error.message);
        process.exit(1);
    }finally {
        await mongoose.disconnect()
    }
}

seed()