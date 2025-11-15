import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';
import { fileURLToPath } from 'url';
import { getRoom } from './rooms.js'; // Import the room manager
import cors from 'cors'; // <--- 1. ADD THIS LINE

// --- Server Setup ---
const app = express();
app.use(cors()); // <--- 2. ADD THIS LINE
const httpServer = createServer(app);

// --- 3. CONFIGURE CORS FOR SOCKET.IO ---
const io = new Server(httpServer, {
  cors: {
    origin: "*", // <--- 4. ADD THIS LINE
    methods: ["GET", "POST"] // <--- 5. ADD THIS LINE
  }
});

// --- Path Configuration ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientPath = path.join(__dirname, '..', 'client');

// Serve static client files (CSS, JS)
app.use(express.static(clientPath));

// --- WebSocket Connection Handling ---
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // 1. Listen for a user to join a specific room
  socket.on('join_room', (roomId) => {
    socket.join(roomId); // Join the socket.io room
    socket.roomId = roomId; // Store roomId on the socket object
    console.log(`Socket ${socket.id} joined room ${roomId}`);

    // Get this room's state manager
    const roomState = getRoom(roomId);
    
    // Send the entire canvas history *for this room* to the new user.
    socket.emit('canvas_history', roomState.getHistory());
  });

  // 2. Listen for a new drawing segment
  socket.on('draw_segment', (data) => {
    const { roomId, ...segment } = data;
    if (!roomId) return;
    
    const roomState = getRoom(roomId);
    roomState.addOperation(segment); // Add operation to this room's state

    // Broadcast this new segment to all *other* clients *in the same room*.
    socket.broadcast.to(roomId).emit('new_segment', segment);
  });

  // 3. Listen for an "undo" request
  socket.on('request_undo', (data) => {
    const { roomId } = data;
    if (!roomId) return;
    
    const roomState = getRoom(roomId);
    const newHistory = roomState.undoOperation();
    
    // Broadcast the *entire* updated log to *all* clients *in this room*.
    io.to(roomId).emit('rebuild_canvas', newHistory);
  });

  // 4. Listen for a "redo" request
  socket.on('request_redo', (data) => {
    const { roomId } = data;
    if (!roomId) return;
    
    const roomState = getRoom(roomId);
    const newHistory = roomState.redoOperation();

    // Broadcast the *entire* updated log to *all* clients *in this room*.
    io.to(roomId).emit('rebuild_canvas', newHistory);
  });

  // 5. Handle disconnection
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
    // Note: Room state is not cleaned up here, but you could add logic
    // to remove a room if it becomes empty.
  });
});

// --- Route Handling ---
// This catch-all route serves the 'index.html' file for any path.
// This allows us to use URLs like /room1, /my-drawing, etc.
app.get('*', (req, res) => {
  res.sendFile(path.join(clientPath, 'index.html'));
});

// --- Start Server ---
const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});