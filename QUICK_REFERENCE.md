# MiniSnap Sharing - Quick Reference

## 🚀 For Students

### How to Connect

1. **Get the Server URL** from your teacher
   - Example: `http://192.168.1.100:3000`

2. **Open MiniSnap**
   - File: `MiniSnap/API/index-enhanced.html`
   - Or: Ask teacher for link

3. **Enter your details:**
   - **Server URL:** Paste what teacher gave you
   - **Your Name:** Enter your first name
   - Click **"🔗 Verbinden"** (Connect)

4. **Wait for 🟢 (Green light)**
   - Shows you're connected

### Share a Photo

1. **Select filters** (optional)
   - Filter: Grau, Sepia, Kontrast+, Sättigung+
   - Fun Filter: Hund, Schwein
   - Color: Rot, Grün, Blau, Gelb

2. **Click "📸 Foto"**
   - Photo automatically sent to all classmates
   - See confirmation: "✓ Foto gesendet"

3. **View received photos**
   - Right sidebar under "Geteilte Inhalte"
   - Click "⬇️ Herunterladen" to save

### Share Your Screen

1. **Click "🖥️ Bildschirm teilen"**

2. **Select what to share:**
   - Your entire screen
   - A specific window
   - Chrome tab (only you see)

3. **Click "Share" in popup**
   - Your screen updates every 0.5 seconds
   - Classmates see it in real-time

4. **Stop sharing:**
   - Click button again: "⏹️ Bildschirm teilen stoppen"
   - OR press "Stop" in browser notification

### Troubleshooting

| Problem | Solution |
|---------|----------|
| Can't connect | Check server URL, ask teacher |
| No peers visible | Refresh page, wait 2 seconds |
| Photos not sending | Check 🟢 is green, try "Verbinden" again |
| Screen share blocked | Allow permission in browser popup |
| Very slow/laggy | Check WiFi signal, try fewer filters |

---

## 👨‍🏫 For Teachers

### Setup (5 minutes)

```bash
# 1. Open Terminal/PowerShell

# 2. Navigate to signaling server
cd MiniSnap/signaling-server

# 3. Install (first time only)
npm install

# 4. Start server
npm start

# 5. Get your IP
# Windows: ipconfig | findstr "IPv4"
# Mac/Linux: ifconfig | grep "inet "

# 6. Tell students: "Connect to http://YOUR-IP:3000"
```

### Monitoring Students

**In signaling server terminal, you'll see:**

```
[REGISTER] Maria (abc123) registered
[REGISTER] Jan (def456) registered
[OFFER] abc123 -> def456
[ANSWER] def456 -> abc123
[DISCONNECT] abc123 disconnected
```

**What it means:**
- ✅ Students are connecting and finding each other
- ❌ If no output: No students connected yet

### Screen Share Monitoring

**Check who is sharing:**
- Left panel "Bildschirm teilen" button shows `🖥️ ...` when active
- Right sidebar shows 🖥️ icon next to their name

**To see a student's screen:**
- Click "Verbinden" next to their name
- This initiates a P2P connection
- Screen frames appear in real-time (might be lower res)

### Managing the Service

| Task | How |
|------|-----|
| **Stop server** | Press `Ctrl+C` in terminal |
| **Restart** | Press `Ctrl+C`, then `npm start` |
| **Restart WiFi broke connection?** | Students auto-reconnect (Socket.io) |
| **Delete old data?** | Just close terminal - all in-memory only |
| **View system load** | Check CPU/RAM in Task Manager (should be <5%) |

### Common Issues & Fixes

| Issue | Diagnosis | Fix |
|-------|-----------|-----|
| Students can't find server | No peers visible, 🟴 gray | Check IP is correct, allow firewall |
| Slow connection | Laggy screen share, delayed photos | Too many students, reduce quality in code |
| Server crashes | "Cannot read property of undefined" | Restart: `Ctrl+C`, then `npm start` |
| WiFi cutout | Students lose connection | They auto-reconnect when WiFi comes back |

### Safety & Privacy

✅ **What you're protecting:**
- All images encrypted between peers
- Nothing stored on server
- Works only on school network

✅ **What happens if you stop the server:**
- Students can't find new peers
- Existing connections keep working
- Photos still exchange if already connected

✅ **Student privacy:**
- No central record of shared photos
- No history kept anywhere
- Everything deleted when browser closes

---

## 🔧 Technical Quick Reference

### File Locations

```
index-enhanced.html     ← Main app (open this)
script.js               ← Original photo code (unchanged)
sharing.js              ← New peer sharing code
sharing.css             ← New UI styles
```

### Network Diagram

```
WiFi Router
├─ Signaling Server (port 3000)
├─ Student A 🖥️
├─ Student B 🖥️
├─ Student C 🖥️
└─ Student D 🖥️

All photos/screens: P2P (server not involved)
```

### Ports

| Port | Purpose | Exposed? |
|------|---------|----------|
| 3000 | Signaling Server | Local network only ✓ |
| 50000-60000 | WebRTC (random) | Local network only ✓ |

### Bandwidth

| Activity | Per Student | Total (20 students) |
|----------|------------|-------------------|
| Peer discovery | <1 KB/s | <20 KB/s |
| Photo send (1/min) | 150 KB/min | 3 MB/min |
| Screen share (1 FPS) | 120 KB/s | ~2.4 MB/s (but P2P!) |

**Key:** P2P means server doesn't relay media, only signaling.

---

## 📱 Supported Devices

| Device | Photo | Screen Share | Status |
|--------|-------|--------------|--------|
| Desktop (Chrome/Edge) | ✅ | ✅ | Full support |
| Mac (Safari) | ✅ | ✅ | Full support |
| iPad | ✅ | ⚠️ Limited | Camera works, screen share limited |
| iPhone | ✅ | ❌ | Camera only, no screen share |
| Chromebook | ✅ | ✅ | Full support |

---

## 🎯 Best Practices

### For Students
- ✅ Use same WiFi as teacher
- ✅ Check camera permission allowed
- ✅ Use reasonable filters (full effects = slower)
- ✅ Close other apps if screen share is slow

### For Teachers
- ✅ Start server before class starts
- ✅ Test with 1-2 students first
- ✅ Give students 30 seconds to connect
- ✅ Restart server if anyone can't connect (takes 10 seconds)

### For IT Administrators
- ✅ Allow port 3000 outbound on school network
- ✅ Allow UDP ports 50000-60000 (WebRTC)
- ✅ No special firewall rules needed beyond local network
- ✅ Can block port 3000 externally - that's correct!

---

## 🎬 Typical Classroom Flow

```
09:00 - Teacher starts server
        Teacher gives IP address to class: "192.168.1.100:3000"

09:01 - Students open index-enhanced.html
        Students enter name, click Verbinden
        Status changes: ⚫ → 🟢 (takes 2-3 seconds)

09:02 - Everyone connected
        Peers visible in sidebar
        Ready for activities

09:05 - Activity 1: Photo sharing
        Take filtered photos, share with class
        Collect 20 photos in 5 minutes

09:10 - Activity 2: Screen sharing demo
        Student A shares screen showing their work
        Others watch and provide feedback (via chat or photos)

09:15 - Continue activities...

09:50 - Teacher closes server
        Socket connection closes gracefully
        (if active P2P connections exist, they keep working)
```

---

## 📞 Emergency Recovery

**If everything breaks:**

1. **Students can't connect**
   ```bash
   # Teacher terminal: 
   Ctrl+C  (stop server)
   npm start  (restart)
   # Takes 5 seconds
   ```

2. **WebRTC not working**
   - Browser cache issue
   - Student: Refresh page (Ctrl+R) or Ctrl+Shift+R (hard refresh)

3. **Server won't start**
   ```bash
   # Is Node.js installed?
   node --version
   # Should print v14.0.0 or higher
   
   # Dependencies missing?
   npm install
   npm start
   ```

4. **WiFi lost**
   - Socket.io auto-reconnects
   - Wait 5 seconds, connection restored
   - P2P data channels also reconnect

---

## 🔍 Debug Tips

### For Teachers/IT

**Check if server is running:**
```
Open browser: http://localhost:3000
Should see: {"message":"MiniSnap WebRTC Signaling Server","status":"running","connectedPeers":5}
```

**Check peer count:**
```
Terminal shows: [REGISTER] and [DISCONNECT] lines
Or, open: http://localhost:3000/peers
Should show JSON list of connected peers
```

**Network troubleshooting:**
```bash
# Ping server from student device:
ping 192.168.1.100
# Should reply with <50ms latency

# Test port 3000:
telnet 192.168.1.100 3000
# Should connect (might look hung - that's OK, Ctrl+C to exit)
```

---

**Version:** 1.0 (January 2025)  
**Status:** Production Ready  
**Support:** Contact your teacher or IT department
