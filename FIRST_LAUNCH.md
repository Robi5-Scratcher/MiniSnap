# 🚀 First Launch Guide

**Estimated time: 10 minutes**

This guide walks you through running MiniSnap P2P for the first time.

---

## Step 1: Verify Prerequisites (2 minutes)

### Check Node.js is Installed

**Windows (PowerShell):**
```powershell
node --version
npm --version
```

**Mac/Linux (Terminal):**
```bash
node --version
npm --version
```

**Expected output:**
```
v18.0.0
9.0.0
```

**Not installed?** Download from: https://nodejs.org/ (LTS version)

### Check Files Exist

In your `MiniSnap/` folder, verify:
```
✓ API/index-enhanced.html
✓ signaling-server/server.js
✓ signaling-server/package.json
```

If missing, go back and recreate the files.

---

## Step 2: Install Server Dependencies (3 minutes)

### Open Terminal

**Windows:** PowerShell or Command Prompt  
**Mac/Linux:** Terminal app

### Navigate to Server Directory

```bash
cd MiniSnap/signaling-server
```

### Install Dependencies

```bash
npm install
```

You'll see:
```
added 45 packages in 12.34s
```

This creates a `node_modules/` folder (150 MB). That's normal.

---

## Step 3: Start the Server (1 minute)

### Run Server

```bash
npm start
```

### Expected Output

```
========================================
MiniSnap Signaling Server Running
========================================
Listening on port 3000
Access at: http://localhost:3000
On network: http://192.168.1.100:3000

Waiting for peer connections...
========================================
```

✅ **Server is running!**

Keep this terminal open. It shows connection logs as peers connect.

---

## Step 4: Get Your Network IP (1 minute)

Open a **new terminal window** (keep server running in first one).

### Get Your IP Address

**Windows (PowerShell):**
```powershell
ipconfig | findstr "IPv4"
```

**Mac/Linux (Terminal):**
```bash
ifconfig | grep "inet " | grep -v "127.0.0.1"
```

### Write Down Your IP

Look for something like:
```
IPv4 Address  . . . . . . . . . . . . : 192.168.1.100
```

**Note:** `127.0.0.1` or `localhost` = you only. Use the real IP for others!

Copy the IP: `192.168.1.100` (your IP will be different)

---

## Step 5: Open the App (2 minutes)

### On Your Computer

1. **Open File Explorer / Finder**
2. **Navigate to:** `MiniSnap/API/`
3. **Right-click on:** `index-enhanced.html`
4. **Select:** "Open with" → Choose your browser (Chrome, Firefox, Safari)

OR simply double-click `index-enhanced.html`

### App Should Open

You'll see:
- SnapMini header at top
- Camera preview in center
- 👥 button in top-right corner
- "Fotos mit Filter" section

### Allow Camera Access

Browser will ask: "Allow access to your camera?"
- Click **Allow**
- You should see live camera feed

✅ **App is open!**

---

## Step 6: Connect to Server (2 minutes)

### Open Connection Panel

Click the **👥** button in top-right corner

A panel slides out on the right with:
- Server URL field
- Display Name field
- Connect button
- Status indicator

### Enter Connection Details

**Server URL:**
- Replace with: `http://192.168.1.100:3000`
- (Use the IP you wrote down in Step 4)

**Display Name:**
- Type your name, e.g., `Maria`

### Click Connect Button

Button says: **"🔗 Verbinden"**

### Wait for Connection

Status should change from:
```
⚫ Nicht verbunden
```
to:
```
🟢 Verbunden
```

This takes 2-3 seconds. Be patient!

✅ **You're connected!**

---

## Step 7: Test Photo Sharing

### Take a Photo

1. **Select a filter** (optional)
   - Try: "Grau" or "Sepia"

2. **Select a fun filter** (optional)
   - Try: "Hund" (dog overlay)
   - You should see dog ears on your face

3. **Click the photo button**
   - Says: **"📸 Foto"**
   - A message appears: "✓ Foto gesendet"

### Check Server Terminal

In your first terminal window, you should see something like:
```
[REGISTER] Maria (abc123def456) registered
```

✅ **Photo captured and sent!**

---

## Step 8: Test with a Friend (Optional but Recommended)

### On Their Computer

Have them:
1. Open `MiniSnap/API/index-enhanced.html`
2. Click 👥
3. Enter server URL: `http://192.168.1.100:3000`
4. Enter their name (e.g., "Jan")
5. Click Connect

### Check Server Terminal

You should see:
```
[REGISTER] Maria (abc123) registered
[REGISTER] Jan (def456) registered
[OFFER] abc123 -> def456
[ANSWER] def456 -> abc123
```

### In Your App (Refresh the peer list)

Right panel should show:
```
Verfügbare Peers
┌──────────────────┐
│ Jan              │
│ ✓ Online         │
│ [Verbinden]      │
└──────────────────┘
```

### Take a Photo

1. Filters optional
2. Click **"📸 Foto"**
3. Message: "✓ Foto gesendet an verbundene Peers"

### On Friend's Screen

They should see in right panel:
```
Geteilte Inhalte
┌──────────────────────┐
│ 📸 Bild              │
│ Maria | 10:30        │
│ [image preview]      │
│ [⬇️ Herunterladen]    │
└──────────────────────┘
```

✅ **Photo successfully shared!**

---

## Step 9: Test Screen Sharing (Optional)

### Share Your Screen

1. Click **"🖥️ Bildschirm teilen"**
2. Browser asks: "Share your screen?"
3. **Select** your entire screen (or a window)
4. Click **"Share"**

### Check Your Button

It now says: **"⏹️ Bildschirm teilen stoppen"**

### On Friend's Screen

They should see:
```
Geteilte Inhalte
┌──────────────────────┐
│ 🖥️ Bildschirm        │
│ Maria | 10:31        │
│ [screen preview]     │
│ [⬇️ Herunterladen]    │
└──────────────────────┘
```

The preview updates every 0.5 seconds (you might notice a slight lag).

### Stop Screen Sharing

Click the button again: **"⏹️ Bildschirm teilen stoppen"**

Button goes back to: **"🖥️ Bildschirm teilen"**

✅ **Screen sharing works!**

---

## 🎉 Success!

You've verified:
- ✅ Server starts and listens
- ✅ App opens and requests camera
- ✅ Peer can connect via network
- ✅ Photos send between peers
- ✅ Screen sharing works

**You're ready for the classroom!**

---

## ⚠️ If Something Doesn't Work

### Problem: Server won't start

```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solution:** Port 3000 is in use.
```bash
# Option 1: Find what's using port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Option 2: Use different port
PORT=3001 npm start
```

### Problem: App won't open

**Solution:** 
- Make sure file path is correct: `MiniSnap/API/index-enhanced.html`
- Try opening in different browser
- If you get "Cannot find module", make sure you have the file

### Problem: Can't connect to server

```
Status stays: ⚫ Nicht verbunden
```

**Solution:**
1. Check server is running (terminal window 1)
2. Check IP address is correct
3. Make sure both computers on same WiFi
4. Try: `ping 192.168.1.100` from your friend's computer

### Problem: Photos not transferring

**Solution:**
1. Check both peers show 🟢
2. Check browser console (F12) for errors
3. Try clicking "Verbinden" again
4. Refresh the page

### Problem: Errors in browser console

**Solution:**
1. Press F12 to open DevTools
2. Go to "Console" tab
3. Look for red error messages
4. Take a screenshot
5. Check against [TECHNICAL_DOCUMENTATION.md - Troubleshooting](TECHNICAL_DOCUMENTATION.md#troubleshooting-guide-for-developers)

---

## 📚 Next Steps

### Ready to Use in Classroom?

Follow: [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)

### Want to Understand How It Works?

Read: [TECHNICAL_DOCUMENTATION.md](TECHNICAL_DOCUMENTATION.md)

### Need Quick Answers?

Check: [QUICK_REFERENCE.md](QUICK_REFERENCE.md)

### Want to Verify Everything?

Complete: [IMPLEMENTATION_CHECKLIST.md](IMPLEMENTATION_CHECKLIST.md)

---

## 🔄 Typical Usage Flow

### Before Class
```
1. Start server: npm start
2. Get IP: ipconfig
3. Open app: index-enhanced.html
4. Connect: 192.168.1.100:3000
5. Tell students: "Connect to http://[IP]:3000"
```

### During Class
```
6. Students connect (one by one)
7. Watch terminal: [REGISTER] logs appear
8. Activity: Students share photos/screens
9. Monitor right panel: See who's online
```

### After Class
```
10. Stop server: Ctrl+C in terminal
11. All connections closed (data deleted)
12. Next class: Just npm start again
```

---

**Congratulations! 🎉**

You now have a working peer-to-peer sharing system for MiniSnap.

**Questions?** See the documentation files.

---

**Quick Links:**
- [README.md](README.md) - Full overview
- [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) - Classroom setup
- [QUICK_REFERENCE.md](QUICK_REFERENCE.md) - Quick answers
- [TECHNICAL_DOCUMENTATION.md](TECHNICAL_DOCUMENTATION.md) - Deep dive

**Enjoy! 📸🖥️✨**
