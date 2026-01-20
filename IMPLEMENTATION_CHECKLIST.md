# MiniSnap Implementation Checklist

Use this checklist to verify everything is set up correctly.

## ✅ Backend Setup

- [ ] **Node.js installed**
  ```bash
  node --version
  # Should output v14.0.0 or higher
  ```

- [ ] **Dependencies installed**
  ```bash
  cd signaling-server
  npm install
  # Should create node_modules/ directory
  ```

- [ ] **Server starts successfully**
  ```bash
  npm start
  # Should show: "MiniSnap Signaling Server Running"
  # Should show: "Listening on port 3000"
  ```

- [ ] **Server responds to HTTP requests**
  ```bash
  # In browser: http://localhost:3000
  # Should show JSON: {"message":"MiniSnap WebRTC Signaling Server",...}
  ```

- [ ] **Server responds to peers endpoint**
  ```bash
  # In browser: http://localhost:3000/peers
  # Should show JSON: {"peers":[]}
  ```

## ✅ Frontend Setup

- [ ] **All files present in API directory**
  ```
  index-enhanced.html    ✓
  script.js             ✓
  sharing.js            ✓ (NEW)
  sharing.css           ✓ (NEW)
  styles.css            ✓
  filters/dog.svg       ✓
  ```

- [ ] **index-enhanced.html opens in browser**
  - Right-click → Open in browser
  - OR: Host with `python -m http.server` and open `localhost:8000/index-enhanced.html`

- [ ] **No console errors on page load**
  - Open DevTools (F12)
  - Check Console tab
  - Should not show red error messages

- [ ] **Camera permission request appears**
  - Browser should ask: "Allow access to camera?"
  - Click "Allow"

- [ ] **Video preview shows your camera**
  - Black rectangle in center should show live camera feed

## ✅ Peer Connection Testing

### Single Client Test

- [ ] **Can see connection panel**
  - Click 👥 button in top right
  - Panel slides out from right

- [ ] **Can enter server URL**
  - Default: `http://localhost:3000`
  - Should be focused, ready to type

- [ ] **Can enter display name**
  - Type any name (e.g., "Test User")

- [ ] **Can click Connect button**
  - Button should not be disabled

### Two-Client Test (Requires two browsers/devices)

**Browser A:**
1. [ ] Open `index-enhanced.html`
2. [ ] Connection panel visible
3. [ ] Enter `http://localhost:3000` as server URL
4. [ ] Enter name "Alice"
5. [ ] Click "🔗 Verbinden"
6. [ ] Wait 2 seconds
7. [ ] Status should change to 🟢 Verbunden

**Browser B:**
1. [ ] Open `index-enhanced.html` (in different browser or incognito window)
2. [ ] Enter `http://localhost:3000` as server URL
3. [ ] Enter name "Bob"
4. [ ] Click "🔗 Verbinden"
5. [ ] Wait 2 seconds
6. [ ] Status should change to 🟢 Verbunden

**Back in Browser A:**
7. [ ] Refresh peer list (or wait 5 seconds)
8. [ ] Should see "Bob" in peer list with green light
9. [ ] "Verbinden" button should be available next to Bob's name

**Back in Browser B:**
10. [ ] Should see "Alice" in peer list

**Server Terminal:**
11. [ ] Should see log messages:
    ```
    [REGISTER] Alice (abc123) registered
    [REGISTER] Bob (def456) registered
    [OFFER] abc123 -> def456
    [ANSWER] def456 -> abc123
    ```

## ✅ Photo Sharing Test

**Both browsers connected (see above):**

- [ ] **Select filter in Browser A**
  - Try: "Grau" or "Sepia"

- [ ] **Select fun filter in Browser A**
  - Try: "Hund" or "Schwein"
  - Should see overlay on video

- [ ] **Click "📸 Foto" in Browser A**
  - Button should be clickable
  - Message should show: "✓ Foto gesendet"
  - After 3 seconds, message disappears

- [ ] **Check Browser B peer list**
  - Should see photo in "Geteilte Inhalte" section
  - Photo shows with:
    - Sender name: "Alice"
    - Type label: "📸 Bild"
    - Timestamp

- [ ] **Can download photo in Browser B**
  - Click "⬇️ Herunterladen"
  - Browser downloads JPEG file

## ✅ Screen Share Test

**Both browsers connected:**

- [ ] **Click "🖥️ Bildschirm teilen" in Browser A**
  - Browser asks: "Share your screen with this application?"
  - Chrome/Firefox shows window/tab/screen selector

- [ ] **Select screen to share**
  - Select your entire screen or a window
  - Click "Share" button

- [ ] **Button changes in Browser A**
  - Should now show: "⏹️ Bildschirm teilen stoppen"

- [ ] **Browser B receives screen frames**
  - In "Geteilte Inhalte" section
  - Should see screen capture with type: "🖥️ Bildschirm"
  - Image updates every 0.5 seconds (visible if you move mouse)

- [ ] **Stop screen share in Browser A**
  - Click "⏹️ Bildschirm teilen stoppen"
  - Button changes back to "🖥️ Bildschirm teilen"

- [ ] **Server shows status change**
  - Terminal shows: `[SCREEN-SHARE] abc123: true` then `[SCREEN-SHARE] abc123: false`

## ✅ Disconnect Test

- [ ] **Close Browser B**
  - Browser A should automatically update

- [ ] **Server logs the disconnect**
  - Terminal shows: `[DISCONNECT] Peer def456 disconnected`

- [ ] **Browser A peer list updates**
  - "Bob" disappears from peer list
  - Shows: "Keine anderen Peers verfügbar"

- [ ] **Click Disconnect in Browser A**
  - Status changes back to ⚫ Nicht verbunden
  - "Connect" button reappears
  - "Disconnect" button disappears

- [ ] **Server logs the disconnect**
  - Terminal shows: `[DISCONNECT] Peer abc123 disconnected`

## ✅ Error Handling Test

- [ ] **Wrong server URL**
  - Try: `http://localhost:9999`
  - Should show: "Connection error" or timeout after 5 seconds

- [ ] **Server stops**
  - In server terminal: Ctrl+C
  - Browser A shows: ⚫ Nicht verbunden
  - Auto-reconnect should work when you `npm start` again

- [ ] **Multiple connect attempts**
  - Click "Connect" twice
  - Should only connect once (no duplicate connections)

## ✅ Documentation Files Present

- [ ] **README.md** - Main overview
- [ ] **DEPLOYMENT_GUIDE.md** - Setup instructions
- [ ] **TECHNICAL_DOCUMENTATION.md** - Architecture details
- [ ] **QUICK_REFERENCE.md** - Quick lookup
- [ ] **signaling-server/README.md** - API documentation
- [ ] **.gitignore** - Git ignore rules

## ✅ File Structure Correct

```
MiniSnap/
├── API/
│   ├── index-enhanced.html        ✓
│   ├── index.html                 ✓
│   ├── script.js                  ✓ (modified)
│   ├── sharing.js                 ✓ (new)
│   ├── sharing.css                ✓ (new)
│   ├── styles.css                 ✓
│   └── filters/
│       ├── dog.svg                ✓
│       └── pig.svg                ✓
├── signaling-server/
│   ├── server.js                  ✓
│   ├── package.json               ✓
│   ├── README.md                  ✓
│   └── node_modules/              ✓
├── README.md                       ✓
├── DEPLOYMENT_GUIDE.md            ✓
├── TECHNICAL_DOCUMENTATION.md     ✓
├── QUICK_REFERENCE.md             ✓
└── .gitignore                     ✓
```

## ✅ Ready for Classroom

If all checkboxes above are ✓, you're ready!

### Final Classroom Setup

1. [ ] **Start server**
   ```bash
   cd signaling-server
   npm start
   ```

2. [ ] **Get your IP**
   ```bash
   # Windows: ipconfig | findstr "IPv4"
   # Mac: ifconfig | grep inet
   # Example: 192.168.1.100
   ```

3. [ ] **Tell students the URL**
   - "Connect to http://192.168.1.100:3000"

4. [ ] **First student connects**
   - Should see their name appear in peer list

5. [ ] **Additional students connect**
   - Each should see others in their peer list

6. [ ] **Test one photo share**
   - Student A takes photo
   - Student B sees it

7. [ ] **Test one screen share**
   - Student A shares screen
   - Student B sees it live

**✅ Success! System is working correctly**

---

## Troubleshooting Checklist

If something doesn't work:

- [ ] **Server not starting?**
  - Check Node.js installed: `node --version`
  - Check dependencies: `npm install` in signaling-server/
  - Check port 3000 free: `netstat -ano | findstr :3000`

- [ ] **Can't find server from student laptop?**
  - Check both on same WiFi
  - Check IP address is correct: `ipconfig`
  - Try `ping <server-ip>` from student laptop
  - Check firewall allows port 3000

- [ ] **Photos not transferring?**
  - Check both browsers say 🟢 Verbunden
  - Check server logs show [OFFER] and [ANSWER]
  - Try clicking "Verbinden" again
  - Try refreshing both browsers

- [ ] **Browser console has errors?**
  - Open F12 → Console tab
  - Take screenshot of error
  - Search error message in TECHNICAL_DOCUMENTATION.md
  - Check browser is modern (Chrome 90+, Firefox 88+, Safari 15+)

- [ ] **Connection drops frequently?**
  - Check WiFi signal strength
  - Try moving closer to router
  - Reduce number of concurrent screen shares
  - Increase quality threshold in sharing.js

---

**Checklist completed?** 🎉 Ready to teach!

**Need help?** See the documentation files listed above.
