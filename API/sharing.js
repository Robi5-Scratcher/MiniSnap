/**
 * WebRTC Peer-to-Peer Sharing Module for MiniSnap
 * Handles:
 * - Signaling server connection
 * - Peer discovery
 * - Screen/image sharing over WebRTC data channels
 */

class PeerManager {
  constructor() {
    this.socket = null;
    this.localPeerId = null;
    this.displayName = '';
    this.peers = new Map(); // peerId -> { peerConnection, dataChannel, displayName, isScreenSharing }
    this.serverUrl = 'http://localhost:3000';
    this.isConnected = false;
    this.isScreenSharing = false;
    
    // WebRTC configuration
    this.rtcConfig = {
      iceServers: [
        { urls: ['stun:stun.l.google.com:19302'] },
        { urls: ['stun:stun1.l.google.com:19302'] }
      ]
    };

    this.setupUIListeners();
  }

  setupUIListeners() {
    document.getElementById('connectBtn').addEventListener('click', () => this.connectToServer());
    document.getElementById('disconnectBtn').addEventListener('click', () => this.disconnectFromServer());
    document.getElementById('screenShare').addEventListener('click', () => this.toggleScreenShare());
    document.getElementById('toggleConnectionPanel').addEventListener('click', () => this.togglePanel());
    document.getElementById('closePanel').addEventListener('click', () => this.togglePanel());
    document.getElementById('capture').addEventListener('click', (e) => {
      e.stopPropagation();
      // Original capture still works independently
    });
  }

  togglePanel() {
    document.getElementById('connectionPanel').classList.toggle('hidden');
  }

  async connectToServer() {
    this.serverUrl = document.getElementById('serverUrl').value || 'http://localhost:3000';
    this.displayName = document.getElementById('displayName').value || `User-${Math.random().toString(36).substring(7)}`;

    try {
      // Initialize Socket.io connection
      this.socket = io(this.serverUrl, {
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5
      });

      this.setupSocketListeners();
      this.isConnected = true;
      this.updateConnectionStatus(true);

    } catch (error) {
      console.error('Failed to connect:', error);
      this.updateConnectionStatus(false);
      alert('Verbindung zum Server fehlgeschlagen: ' + error.message);
    }
  }

  setupSocketListeners() {
    // Connected to server
    this.socket.on('connect', () => {
      console.log('Connected to signaling server');
      this.localPeerId = this.socket.id;
      
      // Register this peer with the server
      this.socket.emit('register-peer', {
        displayName: this.displayName
      });
    });

    // Receive updated peer list
    this.socket.on('peer-list-updated', (peerList) => {
      console.log('Peer list updated:', peerList);
      this.updatePeerList(peerList);
    });

    // Another peer disconnected
    this.socket.on('peer-disconnected', (data) => {
      const { peerId } = data;
      if (this.peers.has(peerId)) {
        this.closePeerConnection(peerId);
      }
    });

    // Receive WebRTC offer from another peer
    this.socket.on('webrtc-offer', async (data) => {
      const { from, offer } = data;
      console.log('Received offer from', from);
      
      if (!this.peers.has(from)) {
        this.createPeerConnection(from);
      }

      const peerConn = this.peers.get(from).peerConnection;
      try {
        await peerConn.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await peerConn.createAnswer();
        await peerConn.setLocalDescription(answer);

        this.socket.emit('webrtc-answer', {
          fromPeerId: from,
          answer: answer
        });
      } catch (error) {
        console.error('Error handling offer:', error);
      }
    });

    // Receive WebRTC answer from another peer
    this.socket.on('webrtc-answer', async (data) => {
      const { from, answer } = data;
      console.log('Received answer from', from);

      if (this.peers.has(from)) {
        try {
          const peerConn = this.peers.get(from).peerConnection;
          await peerConn.setRemoteDescription(new RTCSessionDescription(answer));
        } catch (error) {
          console.error('Error handling answer:', error);
        }
      }
    });

    // Receive ICE candidate
    this.socket.on('webrtc-ice-candidate', async (data) => {
      const { from, candidate } = data;

      if (this.peers.has(from)) {
        try {
          const peerConn = this.peers.get(from).peerConnection;
          if (candidate) {
            await peerConn.addIceCandidate(new RTCIceCandidate(candidate));
          }
        } catch (error) {
          console.error('Error adding ICE candidate:', error);
        }
      }
    });

    // Connection errors
    this.socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      this.updateConnectionStatus(false);
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from signaling server');
      this.isConnected = false;
      this.updateConnectionStatus(false);
      this.peers.forEach((_, peerId) => this.closePeerConnection(peerId));
    });
  }

  createPeerConnection(peerId) {
    console.log('Creating peer connection with', peerId);

    const peerConn = new RTCPeerConnection(this.rtcConfig);
    const dataChannel = peerConn.createDataChannel('minisnap-sharing', {
      ordered: true
    });

    this.setupDataChannel(dataChannel, peerId);

    // Handle ICE candidates
    peerConn.onicecandidate = (event) => {
      if (event.candidate) {
        this.socket.emit('webrtc-ice-candidate', {
          targetPeerId: peerId,
          candidate: event.candidate
        });
      }
    };

    // Handle remote data channels
    peerConn.ondatachannel = (event) => {
      console.log('Received data channel from', peerId);
      this.setupDataChannel(event.channel, peerId);
    };

    // Store connection
    this.peers.set(peerId, {
      peerConnection: peerConn,
      dataChannel: dataChannel,
      displayName: '',
      isScreenSharing: false
    });

    return peerConn;
  }

  setupDataChannel(channel, peerId) {
    channel.onopen = () => {
      console.log('Data channel opened with', peerId);
    };

    channel.onmessage = (event) => {
      const message = JSON.parse(event.data);
      console.log('Received message from', peerId, message.type);

      switch (message.type) {
        case 'image':
          this.handleReceivedImage(message, peerId);
          break;
        case 'screen-frame':
          this.handleReceivedScreenFrame(message, peerId);
          break;
        case 'peer-info':
          if (this.peers.has(peerId)) {
            this.peers.get(peerId).displayName = message.displayName;
          }
          break;
      }
    };

    channel.onerror = (error) => {
      console.error('Data channel error:', error);
    };

    channel.onclose = () => {
      console.log('Data channel closed with', peerId);
    };

    // Update data channel in peer info
    if (this.peers.has(peerId)) {
      this.peers.get(peerId).dataChannel = channel;
    }

    // Send peer info
    this.sendMessageToChannel(channel, {
      type: 'peer-info',
      displayName: this.displayName
    });
  }

  updatePeerList(peerList) {
    const peersList = document.getElementById('peersList');
    
    // Filter out self from peer list
    const otherPeers = peerList.filter(p => p.id !== this.localPeerId);

    if (otherPeers.length === 0) {
      peersList.innerHTML = '<p class="empty-state">Keine anderen Peers verfügbar</p>';
      return;
    }

    peersList.innerHTML = otherPeers.map(peer => `
      <div class="peer-item">
        <div class="peer-info">
          <span class="peer-name">${peer.displayName}</span>
          <span class="peer-status">${peer.isScreenSharing ? '🖥️ Bildschirm wird geteilt' : '✓ Online'}</span>
        </div>
        <div class="peer-actions">
          <button class="btn-small" onclick="peerManager.initiateConnection('${peer.id}')">
            Verbinden
          </button>
        </div>
      </div>
    `).join('');
  }

  async initiateConnection(peerId) {
    console.log('Initiating connection with', peerId);

    if (!this.peers.has(peerId)) {
      this.createPeerConnection(peerId);
    }

    const peerConn = this.peers.get(peerId).peerConnection;

    try {
      const offer = await peerConn.createOffer();
      await peerConn.setLocalDescription(offer);

      this.socket.emit('webrtc-offer', {
        targetPeerId: peerId,
        offer: offer
      });
    } catch (error) {
      console.error('Error creating offer:', error);
    }
  }

  async sendImage(canvas, peerId = null) {
    const imageData = canvas.toDataURL('image/jpeg', 0.8);
    const message = {
      type: 'image',
      data: imageData,
      timestamp: new Date().toISOString(),
      senderName: this.displayName
    };

    if (peerId && this.peers.has(peerId)) {
      // Send to specific peer
      const channel = this.peers.get(peerId).dataChannel;
      if (channel && channel.readyState === 'open') {
        this.sendMessageToChannel(channel, message);
      }
    } else {
      // Broadcast to all connected peers
      this.peers.forEach((peerInfo, id) => {
        if (peerInfo.dataChannel && peerInfo.dataChannel.readyState === 'open') {
          this.sendMessageToChannel(peerInfo.dataChannel, message);
        }
      });
    }
  }

  async toggleScreenShare() {
    if (!this.isScreenSharing) {
      // Start screen sharing
      try {
        const displayStream = await navigator.mediaDevices.getDisplayMedia({
          video: { cursor: 'always' },
          audio: false
        });

        this.isScreenSharing = true;
        this.updateScreenShareButton();

        // Update server about screen sharing status
        if (this.socket) {
          this.socket.emit('update-screen-sharing', { isScreenSharing: true });
        }

        // Send screen frames to connected peers
        this.streamScreenToPeers(displayStream);

        // Stop sharing when user clicks stop in browser UI
        displayStream.getVideoTracks()[0].onended = () => {
          this.stopScreenShare();
        };

      } catch (error) {
        console.error('Screen share denied:', error);
      }
    } else {
      this.stopScreenShare();
    }
  }

  stopScreenShare() {
    this.isScreenSharing = false;
    if (this.socket) {
      this.socket.emit('update-screen-sharing', { isScreenSharing: false });
    }
    this.updateScreenShareButton();
  }

  updateScreenShareButton() {
    const btn = document.getElementById('screenShare');
    btn.textContent = this.isScreenSharing ? '⏹️ Bildschirm teilen stoppen' : '🖥️ Bildschirm teilen';
    btn.classList.toggle('active', this.isScreenSharing);
  }

  streamScreenToPeers(displayStream) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const videoTrack = displayStream.getVideoTracks()[0];
    const video = document.createElement('video');
    video.srcObject = displayStream;
    video.play();

    // Capture screen frames every 500ms (2 FPS for bandwidth efficiency)
    const frameInterval = setInterval(() => {
      if (!this.isScreenSharing) {
        clearInterval(frameInterval);
        video.pause();
        return;
      }

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      ctx.drawImage(video, 0, 0);
      const frameData = canvas.toDataURL('image/jpeg', 0.6);

      const message = {
        type: 'screen-frame',
        data: frameData,
        timestamp: new Date().toISOString()
      };

      this.peers.forEach((peerInfo) => {
        if (peerInfo.dataChannel && peerInfo.dataChannel.readyState === 'open') {
          // Send in chunks to avoid message size limits
          this.sendLargeMessage(peerInfo.dataChannel, message);
        }
      });
    }, 500);
  }

  sendMessageToChannel(channel, message) {
    try {
      if (channel.readyState === 'open') {
        const serialized = JSON.stringify(message);
        
        // Check message size (WebRTC data channel has 64KB limit typically)
        if (serialized.length > 60000) {
          this.sendLargeMessage(channel, message);
        } else {
          channel.send(serialized);
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
    }
  }

  sendLargeMessage(channel, message) {
    const serialized = JSON.stringify(message);
    const chunkSize = 50000; // 50KB chunks
    
    // Send metadata
    channel.send(JSON.stringify({
      type: 'large-message-start',
      totalSize: serialized.length,
      chunks: Math.ceil(serialized.length / chunkSize)
    }));

    // Send chunks
    for (let i = 0; i < serialized.length; i += chunkSize) {
      channel.send(JSON.stringify({
        type: 'message-chunk',
        chunk: serialized.substring(i, i + chunkSize),
        index: Math.floor(i / chunkSize)
      }));
    }

    // Send end marker
    channel.send(JSON.stringify({
      type: 'large-message-end'
    }));
  }

  handleReceivedImage(message, peerId) {
    console.log('Received image from', peerId);
    this.displaySharedContent(message, peerId);
  }

  handleReceivedScreenFrame(message, peerId) {
    console.log('Received screen frame from', peerId);
    this.displaySharedContent(message, peerId, true);
  }

  displaySharedContent(message, peerId, isScreenShare = false) {
    const peerName = this.peers.get(peerId)?.displayName || `Peer-${peerId.substring(0, 5)}`;
    const sharedContent = document.getElementById('sharedContent');
    
    // Remove empty state if it exists
    const emptyState = sharedContent.querySelector('.empty-state');
    if (emptyState) emptyState.remove();

    // Create content card
    const card = document.createElement('div');
    card.className = `content-card ${isScreenShare ? 'screen-share' : 'image-share'}`;
    card.innerHTML = `
      <div class="content-header">
        <span class="content-sender">${peerName}</span>
        <span class="content-type">${isScreenShare ? '🖥️ Bildschirm' : '📸 Bild'}</span>
        <span class="content-time">${new Date(message.timestamp).toLocaleTimeString()}</span>
      </div>
      <img src="${message.data}" alt="Shared content" class="content-image"/>
      <button class="btn-download" onclick="downloadImage('${message.data}', '${peerName}')">
        ⬇️ Herunterladen
      </button>
    `;

    sharedContent.insertBefore(card, sharedContent.firstChild);

    // Keep only last 10 items
    const cards = sharedContent.querySelectorAll('.content-card');
    for (let i = 10; i < cards.length; i++) {
      cards[i].remove();
    }
  }

  closePeerConnection(peerId) {
    if (this.peers.has(peerId)) {
      const peerInfo = this.peers.get(peerId);
      if (peerInfo.peerConnection) {
        peerInfo.peerConnection.close();
      }
      this.peers.delete(peerId);
    }
  }

  disconnectFromServer() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    
    // Close all peer connections
    this.peers.forEach((_, peerId) => this.closePeerConnection(peerId));
    this.peers.clear();

    this.isConnected = false;
    this.updateConnectionStatus(false);
  }

  updateConnectionStatus(isConnected) {
    const status = document.getElementById('connectionStatus');
    const connectBtn = document.getElementById('connectBtn');
    const disconnectBtn = document.getElementById('disconnectBtn');

    if (isConnected) {
      status.textContent = '🟢 Verbunden';
      status.classList.remove('disconnected');
      status.classList.add('connected');
      connectBtn.classList.add('hidden');
      disconnectBtn.classList.remove('hidden');
    } else {
      status.textContent = '⚫ Nicht verbunden';
      status.classList.add('disconnected');
      status.classList.remove('connected');
      connectBtn.classList.remove('hidden');
      disconnectBtn.classList.add('hidden');
    }
  }
}

// Global instance
let peerManager = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  peerManager = new PeerManager();
});

// Helper function to download shared images
function downloadImage(dataUrl, senderName) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `minisnap-from-${senderName}-${Date.now()}.jpg`;
  link.click();
}
