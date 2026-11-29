const http = require('http');
const {Server } = require('socket.io')
const registerChatSocket = require('./sockets/chat.socket')
require('dotenv').config();

const app = require("./app");
const db = require('./config/db');
const PORT = process.env.PORT;
const HOST = process.env.HOST || "0.0.0.0";

const server = http.createServer(app);
const io = new Server(server);

app.set("io",io);


async function startServer(){
    try {
        await db.connectToMongoDB();
        registerChatSocket(io);

        server.listen(PORT, () => {
            console.log(`Server listening on port ${PORT}`);
        })
    } catch (error) {
        console.error('Server startup failed:', error);
    }
}

startServer().catch(error => {
    console.error('Server failed to start:', error)
});
