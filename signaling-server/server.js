const express = require('express');
const socketIO = require('socket.io');
const cors = require('cors');
const http = require('http');

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Store connected peers and their info
const peers = new Map(); // peerId -> { socketId, displayName, isScreenSharing }
const rooms = new Map(); // roomId -> Set of peerIds

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get('/', (req, res) => {
  res.json({ 
    message: 'MiniSnap WebRTC Signaling Server',
    status: 'running',
    connectedPeers: peers.size
  });
});

app.get('/peers', (req, res) => {
  const peerList = Array.from(peers.entries()).map(([id, data]) => ({
    id,
    displayName: data.displayName,
    isScreenSharing: data.isScreenSharing
  }));
  res.json({ peers: peerList });
});

// WebSocket events
io.on('connection', (socket) => {
  console.log(`[CONNECT] Peer connected: ${socket.id}`);

  // Register new peer with display name
  socket.on('register-peer', (data) => {
    const peerId = socket.id;
    const displayName = data.displayName || `User-${peerId.substring(0, 5)}`;
    
    peers.set(peerId, {
      socketId: socket.id,
      displayName: displayName,
      isScreenSharing: false
    });

    console.log(`[REGISTER] ${displayName} (${peerId}) registered`);

    // Broadcast updated peer list to all connected clients
    io.emit('peer-list-updated', getPeerList());
    
    // Send current peer list to newly connected peer
    socket.emit('peer-list-updated', getPeerList());
  });

  // Update peer's screen sharing status
  socket.on('update-screen-sharing', (data) => {
    if (peers.has(socket.id)) {
      peers.get(socket.id).isScreenSharing = data.isScreenSharing;
      io.emit('peer-list-updated', getPeerList());
      console.log(`[SCREEN-SHARE] ${socket.id}: ${data.isScreenSharing}`);
    }
  });

  // Relay WebRTC offer from initiator to target
  socket.on('webrtc-offer', (data) => {
    const { targetPeerId, offer } = data;
    console.log(`[OFFER] ${socket.id} -> ${targetPeerId}`);
    
    io.to(targetPeerId).emit('webrtc-offer', {
      from: socket.id,
      offer: offer
    });
  });

  // Relay WebRTC answer from target back to initiator
  socket.on('webrtc-answer', (data) => {
    const { fromPeerId, answer } = data;
    console.log(`[ANSWER] ${socket.id} -> ${fromPeerId}`);
    
    io.to(fromPeerId).emit('webrtc-answer', {
      from: socket.id,
      answer: answer
    });
  });

  // Relay ICE candidates for NAT traversal
  socket.on('webrtc-ice-candidate', (data) => {
    const { targetPeerId, candidate } = data;
    io.to(targetPeerId).emit('webrtc-ice-candidate', {
      from: socket.id,
      candidate: candidate
    });
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    peers.delete(socket.id);
    console.log(`[DISCONNECT] Peer ${socket.id} disconnected. Total peers: ${peers.size}`);
    
    // Notify all remaining peers of the disconnection
    io.emit('peer-disconnected', { peerId: socket.id });
    io.emit('peer-list-updated', getPeerList());
  });

  // Handle errors
  socket.on('error', (error) => {
    console.error(`[ERROR] Socket error from ${socket.id}:`, error);
  });
});

// Helper function to get current peer list
function getPeerList() {
  return Array.from(peers.entries()).map(([id, data]) => ({
    id,
    displayName: data.displayName,
    isScreenSharing: data.isScreenSharing
  }));
}

// Server startup
const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n========================================`);
  console.log(`MiniSnap Signaling Server Running`);
  console.log(`========================================`);
  console.log(`Listening on port ${PORT}`);
  console.log(`Access at: http://localhost:${PORT}`);
  console.log(`On network: http://<your-local-ip>:${PORT}`);
  console.log(`\nWaiting for peer connections...`);
  console.log(`========================================\n`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n[SHUTDOWN] Closing signaling server...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
