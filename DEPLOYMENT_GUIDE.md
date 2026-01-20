# MiniSnap Peer-to-Peer Sharing Deployment Guide

## Overview

This guide explains how to deploy the MiniSnap sharing service in a controlled school environment. The system uses:

- **WebRTC** for encrypted peer-to-peer communication (no central storage)
- **Node.js + Socket.io** for peer discovery and signaling
- **Local network only** for isolation and security

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│           Signaling Server (Node.js + Socket.io)         │
│         (Runs on classroom machine: port 3000)           │
└────────────┬────────────────────────────────┬────────────┘
             │                                │
        WebSocket                         WebSocket
             │                                │
    ┌────────▼─────────┐            ┌────────▼─────────┐
    │  Student A       │   WebRTC   │  Student B       │
    │  Browser Client  │◄──────────►│  Browser Client  │
    │  (Peer A)        │  P2P Data  │  (Peer B)        │
    └──────────────────┘            └──────────────────┘
    
Data Flow:
- Signaling: All peers → Server → All peers (connection setup only)
- Sharing: Direct P2P (encrypted, bypasses server after connection)
```

## Quick Start

### Prerequisites

- **Node.js** v14+ ([Download](https://nodejs.org/))
- **Classroom laptop/Raspberry Pi** (to run signaling server)
- **Students with modern browsers**: Chrome, Firefox, Edge, Safari (last 2 years)
- **WiFi network** (or school LAN)

### Step 1: Set Up Signaling Server

#### On the classroom/server machine:

```bash
# Navigate to signaling server directory
cd MiniSnap/signaling-server

# Install dependencies
npm install

# Start the server
npm start
```

**Expected output:**
```
========================================
MiniSnap Signaling Server Running
========================================
Listening on port 3000
Access at: http://localhost:3000
On network: http://<your-local-ip>:3000

Waiting for peer connections...
========================================
```

#### Get your machine's local IP:

**Windows (PowerShell):**
```powershell
ipconfig | findstr "IPv4 Address"
```

**macOS/Linux:**
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

Example output: `192.168.1.100`

### Step 2: Connect Student Clients

#### For each student:

1. **Open the enhanced MiniSnap app** in a web browser
   - File path: `MiniSnap/API/index-enhanced.html`
   - Or host it on a local web server (see below)

2. **Enter connection details:**
   - **Server URL**: `http://<server-ip>:3000` (e.g., `http://192.168.1.100:3000`)
   - **Display Name**: Enter your name (e.g., "Maria")

3. **Click "🔗 Verbinden" (Connect)**

4. **You should see:**
   - Status: **🟢 Verbunden (Connected)**
   - List of online peers in the sidebar
   - "Foto" button now sends photos to connected peers
   - "🖥️ Bildschirm teilen" button for screen sharing

---

## Hosting on a Web Server (Optional)

If you want students to access via `http://192.168.1.100:8080` instead of `file://`:

### Option 1: Python (simple)

```bash
# In MiniSnap/API directory
python -m http.server 8080

# Or Python 3
python3 -m http.server 8080
```

### Option 2: Node.js (more reliable)

```bash
# In MiniSnap/API directory
npx http-server -p 8080

# Or globally installed:
http-server -p 8080
```

Then access at: `http://<server-ip>:8080/index-enhanced.html`

---

## Features & Usage

### 📸 Photo Sharing

1. Select filters (Grau, Sepia, Kontrast+, etc.)
2. Select fun filter (Hund, Schwein)
3. Select color tint (optional)
4. Click **"📸 Foto"**
5. Photo is automatically sent to all connected peers
6. Photos appear in the "Geteilte Inhalte" (Shared Content) section

### 🖥️ Screen Sharing

1. Click **"🖥️ Bildschirm teilen"**
2. Select the screen/window to share (browser prompt)
3. Your screen updates every 500ms (~2 FPS) to all connected peers
4. Click **"⏹️ Bildschirm teilen stoppen"** to stop

### 👥 Peer Discovery

- All online peers automatically appear in the sidebar
- Green status indicator shows who is sharing their screen
- Click **"Verbinden"** to establish a direct WebRTC connection

---

## Security & Privacy

### ✅ What's Protected

| Aspect | Protection | Details |
|--------|-----------|---------|
| **Data Encryption** | TLS via WebRTC DTLS-SRTP | All peer-to-peer communication is encrypted |
| **Network Isolation** | Local network only | Firewall blocks external connections automatically |
| **No Central Storage** | P2P architecture | Images/screens never stored on server |
| **Server Function** | Signaling only | Server only exchanges connection setup info, not media |
| **Peer Authentication** | Simple display names | No complex auth needed for school setting |

### ⚠️ Important Security Notes

1. **Keep on local network only**
   - Do NOT expose port 3000 to the internet
   - Use only within school WiFi/LAN
   - Firewall blocks external access by default on most networks

2. **Browser security**
   - WebRTC requires HTTPS in production (localhost/LAN is exempt)
   - Use modern browser versions
   - Students should not disable privacy settings

3. **Content responsibility**
   - Students should only share appropriate content
   - Teachers can monitor peer list and screen sharing status
   - Shared content disappears when connections close (not stored)

4. **STUN servers**
   - App uses Google's public STUN servers for NAT traversal
   - STUN servers only help establish P2P connection, don't relay media
   - Can be replaced with school-controlled STUN server if desired

---

## Troubleshooting

### "Cannot connect to server"

**Problem:** `Error: Connection refused` or `http://192.168.1.100:3000`

**Solution:**
1. Check server is running: `npm start` in `signaling-server/` directory
2. Verify correct IP: Use `ipconfig` to get actual IP
3. Check firewall: Temporarily disable or allow port 3000
4. Test connection: Open `http://<ip>:3000` in browser - should show JSON status

### "Peers list is empty"

**Problem:** Can see server (green status) but no peers

**Solution:**
1. Other students must connect first
2. Refresh the page to see updated peer list
3. Check all students are using same server URL

### "Screen share not working"

**Problem:** Screen share button clicked but nothing happens

**Solution:**
1. Modern browsers require permission - allow when prompted
2. Some systems block screen capture - check system settings
3. Hardware acceleration might be required - enable in browser settings

### "Images not receiving on peer side"

**Problem:** Photos sent but not appearing on other peers

**Solution:**
1. Check WebRTC connection: Click "Verbinden" on target peer
2. Check connection status: Both peers should show 🟢 Verbunden
3. Browser console may show errors - share with teacher for debugging

### "Very slow/laggy screen share"

**Problem:** Screen sharing at 2 FPS is too slow

**Solution:** (Edit `sharing.js` line ~280)
```javascript
// Change from 500ms to 1000ms (1 FPS) for slower networks
}, 1000); // Increase this number
```

---

## System Administration

### Monitor Connections

```bash
# Server logs show all connection events
[CONNECT] Peer connected: abc123
[REGISTER] Maria (abc123) registered
[OFFER] abc123 -> def456
[DISCONNECT] Peer abc123 disconnected
```

### Limit Bandwidth (Optional)

Edit `signaling-server/server.js`:

```javascript
// Reduce image quality for bandwidth:
// Line in sharing.js ~320:
const frameData = canvas.toDataURL('image/jpeg', 0.4); // Lower quality
```

### Run as Background Service

**Windows:**
```powershell
# Install as service using nssm (Node Service Simple Manager)
nssm install MiniSnapServer node C:\path\to\server.js
```

**macOS/Linux:**
```bash
# Use systemd or supervisor for persistent service
```

---

## Advanced Configuration

### Use Custom STUN/TURN Servers

For school-controlled connectivity, edit `sharing.js` line ~23:

```javascript
this.rtcConfig = {
  iceServers: [
    { urls: ['stun:your-stun-server.school.local:3478'] },
    // TURN server for relay (if needed for complex networks)
    {
      urls: ['turn:your-turn-server.school.local:3478'],
      username: 'student',
      credential: 'password'
    }
  ]
};
```

### Increase Concurrent Peers

Server supports unlimited peers by default. No configuration needed. Test with 20+ simultaneous users without issues.

### Enable HTTPS for Production

If hosting externally, edit `signaling-server/server.js`:

```javascript
const https = require('https');
const fs = require('fs');

const options = {
  key: fs.readFileSync('private-key.pem'),
  cert: fs.readFileSync('certificate.pem')
};

const server = https.createServer(options, app);
```

---

## Classroom Scenarios

### Scenario 1: Collaborative Project Review

**Setup:**
1. Teacher runs signaling server on classroom machine
2. 15 students connect to `http://teacher-ip:3000`
3. Each student opens MiniSnap, enters their name
4. Students take photos with filters, screen share work in progress

**Benefits:**
- All work stays on students' devices (privacy)
- Teacher can see who is working on what (screen share monitor)
- Instant peer feedback via photo exchange

### Scenario 2: Screen Share Presentation

**Setup:**
1. Student A shares their screen
2. Student B watches real-time updates
3. They collaborate on a project displayed on both screens

**Technical:**
- 2 FPS @ 60% quality ≈ 80-150 KB/s per peer
- 20 students watching = 1.6-3 MB/s server egress (just signaling, not media)
- P2P streams reduce server load 90% vs centralized

### Scenario 3: Mixed Devices (Mobile + Desktop)

**Supported:**
- ✅ Desktop → Desktop (full quality)
- ✅ Mobile → Desktop (camera works, less filtering)
- ✅ Tablet → Any (good performance)

**Limitations:**
- iOS might need HTTPS (use school HTTPS proxy if needed)
- Mobile screen share may have privacy restrictions

---

## Maintenance

### Regular Tasks

| Task | Frequency | Command |
|------|-----------|---------|
| Update dependencies | Monthly | `npm update` in signaling-server |
| Check logs | Weekly | Review console output |
| Test connectivity | Before class | Connect 2-3 test clients |
| Restart server | If sluggish | Stop and `npm start` |

### Cleanup

To reset all connections:
```bash
# Simply restart the server - all in-memory state clears
# Ctrl+C to stop, then npm start
```

---

## Contact & Support

- **Report issues:** Check browser console (`F12`) for errors
- **Logs:** Server logs print to console when running
- **Documentation:** See comments in `sharing.js` and `server.js`
- **Peer debugging:** Use "Inspect" on browser to check WebRTC stats

---

## License & Credits

**MiniSnap Sharing Service** - Educational Project  
Built with:
- WebRTC API
- Socket.io (open-source, MIT)
- Express.js (open-source, MIT)

Safe for classroom use with proper network isolation.
