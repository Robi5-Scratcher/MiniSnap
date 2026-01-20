// SnapMini — simple photo app with filters and dog overlay
const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const captureBtn = document.getElementById('capture');
const filterSel = document.getElementById('filter');
const funSel = document.getElementById('funFilter');
const colorSel = document.getElementById('color');
const overlay = document.getElementById('overlay');
const colorOverlay = document.getElementById('colorOverlay');
const downloadLink = document.getElementById('downloadLink');
const message = document.getElementById('message');

let stream = null;
let overlayImage = null; // Image object for drawing overlay on capture
let faceDetector = null;
let tfModel = null;
let overlayItem = null; // DOM element inside overlay used for transforms

// smoothing variables for fluid tracking (like Snapchat)
let lastX = 0, lastY = 0, lastWidth = 0, lastHeight = 0, lastAngle = 0;
const SMOOTH_FACTOR = 0.7; // higher = more responsive, lower = smoother

async function startCamera(){
  try{
    stream = await navigator.mediaDevices.getUserMedia({video: {facingMode: 'user'}, audio:false});
    video.srcObject = stream;
    message.textContent = '';
    // create overlay-item container if not present
    if(!overlay.querySelector('.overlay-item')){
      overlayItem = document.createElement('div');
      overlayItem.className = 'overlay-item';
      overlay.appendChild(overlayItem);
      overlayItem.style.display = 'none';
    } else {
      overlayItem = overlay.querySelector('.overlay-item');
    }

    // initialize face detector (try native FaceDetector first)
    if('FaceDetector' in window){
      try{ faceDetector = new FaceDetector({fastMode:true, maxDetectedFaces:1}); }catch(e){ faceDetector = null; }
    }
    // if no native detector, we'll lazy-load TensorFlow face-landmarks-detection as fallback
    if(!faceDetector){
      loadTfFaceModel();
    }

    // start tracking loop (will only actively detect when a fun filter is selected)
    requestAnimationFrame(trackLoop);
  } catch(err){
    console.error(err);
    message.textContent = 'Kamera nicht verfügbar — erlaube Kamerazugriff.';
  }
}

// lazy load TF face landmarks model (fallback)
async function loadTfFaceModel(){
  try{
    if(window.tf == null){
      await import('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@3.21.0/dist/tf.min.js');
    }
    const mod = await import('https://cdn.jsdelivr.net/npm/@tensorflow-models/face-landmarks-detection');
    const model = mod.load(mod.SupportedPackages.mediapipeFacemesh);
    tfModel = await model;
  }catch(e){ console.warn('TF face model load failed', e); }
}

// Update preview filter
function updatePreviewFilter(){
  const f = filterSel.value || 'none';
  video.style.filter = f;
  // keep overlay visually consistent
  overlay.style.filter = f;
}

filterSel.addEventListener('change', updatePreviewFilter);

// Fun filter selection (preview + preload for capture)
funSel.addEventListener('change', ()=>{
  const v = funSel.value || 'none';
  if(v === 'pig'){
    const pigSVG = `<?xml version="1.0" encoding="UTF-8"?>
    <svg id="pigSVG" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid meet">
      <g fill="none" stroke="none">
        <g id="leftEar" transform="translate(0,0)">
          <path d="M160 120 C 90 40, 60 200, 190 230 C 200 140, 170 130, 160 120" fill="#f2b0b0" opacity="0.98"/>
        </g>
        <g id="rightEar" transform="translate(0,0)">
          <path d="M640 120 C 710 40, 740 200, 610 230 C 600 140, 630 130, 640 120" fill="#f2b0b0" opacity="0.98"/>
        </g>
        <g id="faceGroup" transform="translate(0,0)">
          <ellipse cx="400" cy="320" rx="220" ry="150" fill="rgba(255,255,255,0.02)" />
        </g>
        <g id="nose" transform="translate(0,0)">
          <ellipse cx="400" cy="370" rx="90" ry="60" fill="#f0a6a6" />
          <ellipse cx="370" cy="360" rx="12" ry="14" fill="#8b5a5a" />
          <ellipse cx="430" cy="360" rx="12" ry="14" fill="#8b5a5a" />
        </g>
      </g>
    </svg>`;
    // place SVG into the overlay-item rather than the whole overlay, so we can move it
    if(!overlayItem) overlayItem = overlay.querySelector('.overlay-item') || document.createElement('div');
    overlayItem.innerHTML = pigSVG;
    overlayItem.style.display = 'block';
    if(!overlayItem.parentElement) overlay.appendChild(overlayItem);
    overlayImage = new Image(); overlayImage.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(pigSVG);
  } else if(v === 'dog'){
    // inline dog SVG so it behaves like the pig overlay (transparent background)
    const dogSVG = `<?xml version="1.0" encoding="UTF-8"?>
      <svg id="dogSVG" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid meet">
        <g fill="none" stroke="none">
          <g id="leftEar" transform="translate(0,0)">
            <path d="M140 140 C 70 60, 40 220, 170 250 C 180 160, 150 150, 140 140" fill="#8B5A2B" opacity="0.95"/>
          </g>
          <g id="rightEar" transform="translate(0,0)">
            <path d="M660 140 C 730 60, 760 220, 630 250 C 620 160, 650 150, 660 140" fill="#8B5A2B" opacity="0.95"/>
          </g>
          <g id="faceGroup" transform="translate(0,0)">
            <ellipse cx="400" cy="330" rx="220" ry="160" fill="rgba(255,255,255,0.02)" />
          </g>
          <g id="nose" transform="translate(0,0)">
            <ellipse cx="400" cy="380" rx="34" ry="24" fill="#1f1f1f" />
            <path d="M380 365 C 400 345, 420 345, 440 365" stroke="#1f1f1f" stroke-width="6" fill="none" stroke-linecap="round"/>
          </g>
          <g id="tongue" transform="translate(0,0)">
            <path d="M388 400 C 394 430, 406 430, 412 400 Q400 420, 388 400" fill="#e86a78" opacity="0.95"/>
          </g>
        </g>
      </svg>`;
    if(!overlayItem) overlayItem = overlay.querySelector('.overlay-item') || document.createElement('div');
    overlayItem.innerHTML = dogSVG;
    overlayItem.style.display = 'block';
    if(!overlayItem.parentElement) overlay.appendChild(overlayItem);
    overlayImage = new Image(); overlayImage.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(dogSVG);
  } else {
    if(overlayItem){ overlayItem.innerHTML = ''; overlayItem.style.display = 'none'; }
    overlayImage = null;
  }
});

// Color tint selection for preview
colorSel.addEventListener('change', ()=>{
  const c = colorSel.value || 'none';
  if(c && c !== 'none'){
    colorOverlay.style.backgroundColor = c;
    colorOverlay.style.opacity = '0.25';
    colorOverlay.style.mixBlendMode = 'multiply';
  } else {
    colorOverlay.style.backgroundColor = '';
    colorOverlay.style.opacity = '';
    colorOverlay.style.mixBlendMode = '';
  }
});

// Capture a photo: draw video to canvas, apply filter, draw overlay if set
captureBtn.addEventListener('click', async ()=>{
  if(!stream){ message.textContent = 'Kamera läuft nicht.'; return; }
  const w = video.videoWidth; const h = video.videoHeight;
  if(!w || !h){ message.textContent = 'Warten auf Kamerabild...'; return; }

  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Mirror drawing so captured image matches preview (video is mirrored)
  ctx.save();
  ctx.translate(w,0); ctx.scale(-1,1);

  // apply filter to canvas drawing (uses CSS filter-like values)
  ctx.filter = filterSel.value || 'none';
  ctx.drawImage(video, 0, 0, w, h);
  ctx.filter = 'none';

  // draw overlay image (if any). We ensure overlayImage is loaded first
  // apply selected color tint to the captured image (tint rectangle)
  if(colorSel && colorSel.value && colorSel.value !== 'none'){
    const col = colorSel.value;
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = col;
    ctx.fillRect(0,0,w,h);
    ctx.restore();
  }

  if(overlayImage){
    try{
      if(!overlayImage.complete){
        await new Promise((res,rej)=>{ overlayImage.onload = res; overlayImage.onerror = rej; });
      }
      // draw overlay to cover full canvas (it is an SVG sized for the preview)
      ctx.drawImage(overlayImage, 0, 0, w, h);
    } catch(e){ console.warn('Overlay konnte nicht gezeichnet werden', e); }
  }

  ctx.restore();

  // Convert to data URL and provide download link
  const dataURL = canvas.toDataURL('image/png');
  downloadLink.href = dataURL;
  downloadLink.download = 'snapmini-photo.png';
  downloadLink.textContent = 'Bild herunterladen';
  downloadLink.classList.remove('hidden');

  // Send image via WebRTC if peer manager is available and connected
  if(typeof peerManager !== 'undefined' && peerManager && peerManager.isConnected){
    peerManager.sendImage(canvas);
    message.textContent = '✓ Foto gesendet an verbundene Peers';
    setTimeout(()=>{ message.textContent = ''; }, 3000);
  }
  // show a quick preview by opening the image in a new tab optionally
});

// start camera on load
if('mediaDevices' in navigator && navigator.mediaDevices.getUserMedia){
  startCamera();
} else {
  message.textContent = 'Dein Browser unterstützt keine Kamera-Funktion.';
}

// tracking loop: detect face and position overlayItem to follow face
async function trackLoop(){
  try{
    if(video.readyState >= 2){
      // only perform detection if a Fun Filter is selected
      if(!funSel || funSel.value === 'none'){
        requestAnimationFrame(trackLoop);
        return;
      }
      let face = null;
      // try native FaceDetector
      if(faceDetector){
        try{
          const faces = await faceDetector.detect(video);
          if(faces && faces.length) face = faces[0];
        }catch(e){ face = null; }
      }
      // fallback to tf model if available
      if(!face && tfModel){
        try{
          const predictions = await tfModel.estimateFaces({input:video});
          if(predictions && predictions.length) face = predictions[0];
        }catch(e){ face = null; }
      }

      if(face && overlayItem && overlayItem.firstElementChild){
        // determine landmark points for eyes to compute rotation & scale
        let leftEye=null, rightEye=null, box=null;
        if(face.landmarks){
          // TF model returns landmarks array of [x,y,z] points; FaceDetector may provide landmarks too
          const lm = face.landmarks;
          // try to find approximate eye points (use landmark indices known for facemesh)
          if(lm.length >= 468){
            // mediapipe facemesh: left eye average among indices
            const leftIdx = [33,133,160,159,158,157,173];
            const rightIdx = [362,263,387,386,385,384,398];
            const avg = (idxs)=>{
              let sx=0, sy=0;
              idxs.forEach(i=>{ sx+=lm[i][0]; sy+=lm[i][1]; });
              return [sx/idxs.length, sy/idxs.length];
            }
            leftEye = avg(leftIdx); rightEye = avg(rightIdx);
          } else if(Array.isArray(lm) && lm.length>=2){
            leftEye = lm[0]; rightEye = lm[1];
          }
        }
        // determine ear and nose positions from annotations if available (TF model)
        let nosePos=null, leftEarPos=null, rightEarPos=null;
        if(face.annotations){
          const ann = face.annotations;
          if(ann.noseTip && ann.noseTip.length) nosePos = ann.noseTip.reduce((a,p)=>[a[0]+p[0],a[1]+p[1]],[0,0]).map((v,i,arr)=>v/ann.noseTip.length);
          if(ann.leftEarUpper && ann.leftEarUpper.length) leftEarPos = ann.leftEarUpper.reduce((a,p)=>[a[0]+p[0],a[1]+p[1]],[0,0]).map((v,i,arr)=>v/ann.leftEarUpper.length);
          if(ann.rightEarUpper && ann.rightEarUpper.length) rightEarPos = ann.rightEarUpper.reduce((a,p)=>[a[0]+p[0],a[1]+p[1]],[0,0]).map((v,i,arr)=>v/ann.rightEarUpper.length);
        }
        if(face.boundingBox){
          box = face.boundingBox;
        } else if(face.box){
          box = face.box;
        }

        // compute position/size based on bounding box directly in overlay space
        if(box){
          // Get video element and overlay parent dimensions
          const videoRect = video.getBoundingClientRect();
          const overlayRect = overlay.getBoundingClientRect();
          
          // Extract face box coordinates (handle different formats)
          const bx = box.x ?? box.left ?? 0;
          const by = box.y ?? box.top ?? 0;
          const bw = box.width ?? (box.right - box.left) ?? 100;
          const bh = box.height ?? (box.bottom - box.top) ?? 100;
          
          // Compute face center in video coordinates
          const faceCenterX = bx + bw / 2;
          const faceCenterY = by + bh / 2;
          
          // Map from video space (0 to videoWidth/videoHeight) to overlay space (0 to overlayRect.width/height)
          // Account for video element position relative to overlay parent
          const videoOffsetX = videoRect.left - overlayRect.left;
          const videoOffsetY = videoRect.top - overlayRect.top;
          const scaleX = videoRect.width / video.videoWidth;
          const scaleY = videoRect.height / video.videoHeight;
          
          // Final position in overlay space (center of face)
          const centerX = faceCenterX * scaleX + videoOffsetX;
          const centerY = faceCenterY * scaleY + videoOffsetY;
          
          // Dynamic size: scale overlay based on face size (1.8x for fun filters)
          const scaleFactor = (funSel.value === 'pig' || funSel.value === 'dog') ? 1.8 : 1.4;
          const width = bw * scaleX * scaleFactor;
          const height = bh * scaleY * scaleFactor;
          
          // Apply smoothing for fluid movement (like Snapchat)
          const newX = lastX + (centerX - lastX) * SMOOTH_FACTOR;
          const newY = lastY + (centerY - lastY) * SMOOTH_FACTOR;
          const newWidth = lastWidth + (width - lastWidth) * SMOOTH_FACTOR;
          const newHeight = lastHeight + (height - lastHeight) * SMOOTH_FACTOR;
          
          lastX = newX;
          lastY = newY;
          lastWidth = newWidth;
          lastHeight = newHeight;
          
          // Apply transforms (centered positioning with translate(-50%, -50%))
          overlayItem.style.width = Math.max(40, newWidth) + 'px';
          overlayItem.style.height = Math.max(40, newHeight) + 'px';
          overlayItem.style.left = newX + 'px';
          overlayItem.style.top = newY + 'px';
        }

        // rotation from eyes with smoothing
        let angle = 0;
        if(leftEye && rightEye){
          const dx = rightEye[0] - leftEye[0];
          const dy = rightEye[1] - leftEye[1];
          angle = Math.atan2(dy, dx) * (180/Math.PI);
          
          // smooth rotation
          let angleDiff = angle - lastAngle;
          if(angleDiff > 180) angleDiff -= 360;
          if(angleDiff < -180) angleDiff += 360;
          const smoothAngle = lastAngle + angleDiff * SMOOTH_FACTOR;
          lastAngle = smoothAngle;
          
          overlayItem.style.transform = `translate(-50%,-50%) rotate(${smoothAngle}deg)`;
        } else {
          overlayItem.style.transform = 'translate(-50%,-50%) rotate(0deg)';
        }

        // position individual parts (nose, ears) inside the SVG if we have landmark positions
        try{
          const svg = overlayItem.querySelector('svg');
          if(svg){
            const svgW = 800, svgH = 600; // viewBox
            const pv = video.getBoundingClientRect();
            const ov = overlayItem.getBoundingClientRect();
            const toSvgCoords = (px, py)=>{
              // px,py are in video coordinate space; map to svg coordinate space inside overlayItem
              const centerVideoX = pv.left + pv.width/2;
              const centerVideoY = pv.top + pv.height/2;
              const offsetX = px - centerVideoX;
              const offsetY = py - centerVideoY;
              const svgX = (offsetX / pv.width) * ov.width / ov.width * svgW; // simplifies to offsetX/pv.width*svgW
              const svgY = (offsetY / pv.height) * svgH;
              return [svgX + svgW/2, svgY + svgH/2];
            };
            if(nosePos){
              const [nx,ny] = nosePos;
              const [sx,sy] = toSvgCoords(nx, ny);
              const el = svg.getElementById('nose');
              if(el) el.setAttribute('transform', `translate(${sx-400},${sy-370}) rotate(${angle})`);
            }
            if(leftEarPos){
              const [ex,ey] = leftEarPos;
              const [sx,sy] = toSvgCoords(ex, ey);
              const el = svg.getElementById('leftEar');
              if(el) el.setAttribute('transform', `translate(${sx-160},${sy-120}) rotate(${angle})`);
            }
            if(rightEarPos){
              const [ex,ey] = rightEarPos;
              const [sx,sy] = toSvgCoords(ex, ey);
              const el = svg.getElementById('rightEar');
              if(el) el.setAttribute('transform', `translate(${sx-640},${sy-120}) rotate(${angle})`);
            }
          }
        }catch(e){ /* ignore svg part placement errors */ }
      }
    }
  }catch(e){ /* ignore tracking errors */ }
  requestAnimationFrame(trackLoop);
}
