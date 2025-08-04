const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Store the current products data
let sharedProducts = [];

// Serve static files
app.use(express.static(path.join(__dirname)));

// Socket.IO connection handling
io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    // Send current products to new client
    socket.emit('productsUpdate', sharedProducts);

    // Listen for admin changes
    socket.on('adminProductChange', (newProducts) => {
        console.log('Admin made changes, broadcasting to all clients');
        sharedProducts = newProducts;
        // Broadcast to all connected clients except the sender
        socket.broadcast.emit('productsUpdate', sharedProducts);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('Real-time synchronization enabled');
}); 