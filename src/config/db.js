const mongoose = require('mongoose');
require('dotenv').config();
const MONGODB_URL = process.env.MONGODB_URL;

function connectToMongoDB(){
    mongoose.connect(MONGODB_URL);

    mongoose.connection.on('connected', () =>{
        console.log('Connected to mongodb');
    });

    mongoose.connection.on('error', (error)=> {
        console.error('Database connection error', error)
    });
}

module.exports = { connectToMongoDB};



