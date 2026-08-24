const image1 = document.getElementById("image1");
const image2 = document.getElementById("image2");
const chooseButton = document.getElementById("chooseButton");
const dropZone = document.getElementById("dropZone");
const canvas = document.getElementById("bannerCanvas");
const ctx = canvas.getContext("2d");
const zoom = document.getElementById("zoom");
const offsetX = document.getElementById("offsetX");
const offsetY = document.getElementById("offsetY");
const resetButton = document.getElementById("resetButton");
const downloadButton = document.getElementById("downloadButton");
const status = document.getElementById("status");

const W = 2048;
const H = 2048;

/*
  IMPORTANT:
  image2 is the supplied 2048x2048 overlay with only the black photo-placeholder area made transparent.
  It is ALWAYS drawn at 2048x2048 onto the 2048x2048 canvas.
  No crop, no stretch, no resize.
*/
const PHOTO_CIRCLE = { cx: 1024, cy: 885, r: 600 };
const photo = new Image();
let photoReady = false;

function loadFile(file) {
  if (!file || !file.type.startsWith("image/")) return;
  const url = URL.createObjectURL(file);
  photo.onload = () => {
    photoReady = true;
    URL.revokeObjectURL(url);
    status.textContent = "फोटो चयन गरिएको — box drag/resize गर्नुहोस्";
    downloadButton.disabled = false;
    fitUploadedImage();
    render();
  };
  photo.src = url;
}

let imageRect = null;
let editorAction = null;
const PHOTO_AREA = { x: 424, y: 285, d: 1200 };

const editorBox = document.getElementById("imageEditorBox");

function fitUploadedImage() {
  if (!photoReady) return;
  const ratio = photo.naturalWidth / photo.naturalHeight;
  let w = PHOTO_AREA.d;
  let h = w / ratio;
  if (h > PHOTO_AREA.d) {
    h = PHOTO_AREA.d;
    w = h * ratio;
  }
  imageRect = {
    x: PHOTO_AREA.x + (PHOTO_AREA.d - w) / 2,
    y: PHOTO_AREA.y + (PHOTO_AREA.d - h) / 2,
    w, h
  };
  updateEditorBox();
}

function canvasPoint(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left) * (W / rect.width),
    y: (clientY - rect.top) * (H / rect.height)
  };
}

function updateEditorBox() {
  if (!photoReady || !imageRect) {
    editorBox.style.display = "none";
    return;
  }

  const rect = canvas.getBoundingClientRect();
  const sx = rect.width / W;
  const sy = rect.height / H;

  editorBox.style.display = "block";
  editorBox.style.left = `${imageRect.x * sx}px`;
  editorBox.style.top = `${imageRect.y * sy}px`;
  editorBox.style.width = `${imageRect.w * sx}px`;
  editorBox.style.height = `${imageRect.h * sy}px`;
}

function clampRect() {
  if (!imageRect) return;
  const minSize = 80;

  imageRect.w = Math.max(minSize, imageRect.w);
  imageRect.h = Math.max(minSize, imageRect.h);

  imageRect.x = Math.max(0, Math.min(W - imageRect.w, imageRect.x));
  imageRect.y = Math.max(0, Math.min(H - imageRect.h, imageRect.y));
}

function render() {
  ctx.clearRect(0, 0, W, H);

  // Uploaded image: NO MASKING and NO CROPPING.
  if (photoReady && imageRect) {
    ctx.drawImage(
      photo,
      imageRect.x,
      imageRect.y,
      imageRect.w,
      imageRect.h
    );
  } else {
    ctx.save();
    ctx.fillStyle = "rgba(20,0,0,.32)";
    ctx.fillRect(PHOTO_AREA.x, PHOTO_AREA.y, PHOTO_AREA.d, PHOTO_AREA.d);
    ctx.fillStyle = "rgba(255,220,140,.85)";
    ctx.font = "800 40px 'Noto Sans Devanagari', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("फोटो यहाँ राख्नुहोस्", W/2, PHOTO_AREA.y + PHOTO_AREA.d/2);
    ctx.restore();
  }

  // Exact supplied overlay on top, at native proportions.
  if (overlay.complete) {
    ctx.drawImage(
      overlay,
      0, 0,
      overlay.naturalWidth || W,
      overlay.naturalHeight || H,
      0, 0, W, H
    );
  }

  updateEditorBox();
}

function beginEditorAction(e, action) {
  if (!photoReady || !imageRect) return;
  e.preventDefault();
  e.stopPropagation();

  const p = canvasPoint(e.clientX, e.clientY);
  editorAction = {
    action,
    startX: p.x,
    startY: p.y,
    rect: {...imageRect}
  };
  editorBox.setPointerCapture?.(e.pointerId);
}

function moveEditorAction(e) {
  if (!editorAction) return;
  e.preventDefault();

  const p = canvasPoint(e.clientX, e.clientY);
  const dx = p.x - editorAction.startX;
  const dy = p.y - editorAction.startY;
  const r = editorAction.rect;
  const action = editorAction.action;
  const minSize = 80;

  if (action === "move") {
    imageRect = {
      x: r.x + dx,
      y: r.y + dy,
      w: r.w,
      h: r.h
    };
  } else {
    const aspect = r.w / r.h;

    let x = r.x, y = r.y, w = r.w, h = r.h;

    if (action === "se") {
      w = Math.max(minSize, r.w + dx);
      h = w / aspect;
    } else if (action === "sw") {
      w = Math.max(minSize, r.w - dx);
      h = w / aspect;
      x = r.x + r.w - w;
    } else if (action === "ne") {
      w = Math.max(minSize, r.w + dx);
      h = w / aspect;
      x = r.x;
      y = r.y + r.h - h;
    } else if (action === "nw") {
      w = Math.max(minSize, r.w - dx);
      h = w / aspect;
      x = r.x + r.w - w;
      y = r.y + r.h - h;
    }

    imageRect = {x, y, w, h};
  }

  clampRect();
  render();
}

function endEditorAction() {
  editorAction = null;
}

editorBox.addEventListener("pointerdown", (e) => {
  const handle = e.target.closest(".resize-handle");
  beginEditorAction(e, handle ? handle.dataset.handle : "move");
});

editorBox.addEventListener("pointermove", moveEditorAction);
editorBox.addEventListener("pointerup", endEditorAction);
editorBox.addEventListener("pointercancel", endEditorAction);
editorBox.addEventListener("lostpointercapture", endEditorAction);

// Touch-friendly fallback for browsers where pointer events are unreliable.
let touchEdit = null;

function touchToCanvas(t) {
  return canvasPoint(t.clientX, t.clientY);
}

editorBox.addEventListener("touchstart", (e) => {
  if (!photoReady || !imageRect) return;
  e.preventDefault();
  const t = e.touches[0];
  const handle = e.target.closest(".resize-handle");
  const p = touchToCanvas(t);
  touchEdit = {
    action: handle ? handle.dataset.handle : "move",
    startX: p.x,
    startY: p.y,
    rect: {...imageRect}
  };
}, {passive:false});

editorBox.addEventListener("touchmove", (e) => {
  if (!touchEdit) return;
  e.preventDefault();

  const p = touchToCanvas(e.touches[0]);
  const dx = p.x - touchEdit.startX;
  const dy = p.y - touchEdit.startY;
  const r = touchEdit.rect;
  const aspect = r.w / r.h;

  if (touchEdit.action === "move") {
    imageRect = {x:r.x+dx, y:r.y+dy, w:r.w, h:r.h};
  } else {
    let x=r.x, y=r.y, w=r.w, h=r.h;
    if (touchEdit.action === "se") {
      w=Math.max(80,r.w+dx); h=w/aspect;
    } else if (touchEdit.action === "sw") {
      w=Math.max(80,r.w-dx); h=w/aspect; x=r.x+r.w-w;
    } else if (touchEdit.action === "ne") {
      w=Math.max(80,r.w+dx); h=w/aspect; y=r.y+r.h-h;
    } else if (touchEdit.action === "nw") {
      w=Math.max(80,r.w-dx); h=w/aspect; x=r.x+r.w-w; y=r.y+r.h-h;
    }
    imageRect={x,y,w,h};
  }

  clampRect();
  render();
}, {passive:false});

editorBox.addEventListener("touchend", () => { touchEdit = null; }, {passive:false});
editorBox.addEventListener("touchcancel", () => { touchEdit = null; }, {passive:false});

function drawNativeOverlay() {
  // Native dimensions: 2048x2048. This is NOT cropped or stretched.
  ctx.drawImage(image2, 0, 0, 2048, 2048);
}

function render() {
  ctx.clearRect(0, 0, W, H);

  // Photo sits BEHIND overlay.
  // There is intentionally NO clip(), NO circle mask, and NO cropping.
  // The full uploaded image is placed normally inside the photo-area bounds.
  if (photoReady) {
    drawPhotoContain(
      photo,
      { x: 424, y: 285, d: 1200 },
      Number(zoom.value),
      Number(offsetX.value),
      Number(offsetY.value)
    );
  } else {
    ctx.save();
    ctx.fillStyle = "rgba(20,0,0,.32)";
    ctx.fillRect(424, 285, 1200, 1200);
    ctx.fillStyle = "rgba(255,220,140,.85)";
    ctx.font = "800 40px 'Noto Sans Devanagari', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("फोटो यहाँ राख्नुहोस्", 1024, 885 + 14);
    ctx.restore();
  }

  // Exact supplied overlay on top.
  if (image2.complete) drawNativeOverlay();
}

zoom.addEventListener("input", () => {
  if (!photoReady || !imageRect) return;
  const centerX = imageRect.x + imageRect.w / 2;
  const centerY = imageRect.y + imageRect.h / 2;
  const factor = Number(zoom.value) / 1;
  const ratio = imageRect.w / imageRect.h;
  imageRect.w = Math.max(80, Math.min(W, 800 * factor));
  imageRect.h = imageRect.w / ratio;
  imageRect.x = centerX - imageRect.w / 2;
  imageRect.y = centerY - imageRect.h / 2;
  clampRect();
  render();
});
offsetX.addEventListener("input", () => {
  if (!photoReady || !imageRect) return;
  imageRect.x = PHOTO_AREA.x + Number(offsetX.value);
  clampRect();
  render();
});
offsetY.addEventListener("input", () => {
  if (!photoReady || !imageRect) return;
  imageRect.y = PHOTO_AREA.y + Number(offsetY.value);
  clampRect();
  render();
});
resetButton.addEventListener("click", () => {
  zoom.value = 1;
  offsetX.value = 0;
  offsetY.value = 0;
  render();
});
chooseButton.addEventListener("click", () => image1.click());
image1.addEventListener("change", e => loadFile(e.target.files[0]));

["dragenter", "dragover"].forEach(type => {
  dropZone.addEventListener(type, e => {
    e.preventDefault();
    dropZone.style.borderColor = "#8e0808";
  });
});
["dragleave", "drop"].forEach(type => {
  dropZone.addEventListener(type, e => {
    e.preventDefault();
    dropZone.style.borderColor = "";
  });
});
dropZone.addEventListener("drop", e => loadFile(e.dataTransfer.files[0]));

downloadButton.addEventListener("click", () => {
  if (!photoReady) return;
  render();
  canvas.toBlob(blob => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "teej-geet-pratiyogita-2026-banner.png";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, "image/png");
});

image2.addEventListener("load", render);
if (image2.complete) render();

overlay.onload = render;
window.addEventListener("resize", updateEditorBox);
