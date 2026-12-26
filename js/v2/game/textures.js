// Mathscape 2.0 — Pustaka Tekstur Prosedural (CanvasTexture, SRGBColorSpace, Tanpa Aset Eksternal)
import * as THREE from 'three';

export function makeLabelTexture(text, bg = '#2563EB', fg = '#FFFFFF', sub = '', { border = 'rgba(255,255,255,0.92)', font = 'Fredoka' } = {}) {
  const c = document.createElement('canvas');
  c.width = sub ? 320 : 256;
  c.height = sub ? 132 : 96;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);

  const r = 24;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(6, 6, c.width - 12, c.height - 12, r);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = border;
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (sub) {
    ctx.font = `700 34px "${font}", Nunito, system-ui, sans-serif`;
    ctx.fillText(text, c.width / 2, c.height * 0.39);
    ctx.font = '700 20px Nunito, system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    ctx.fillText(sub, c.width / 2, c.height * 0.72);
  } else {
    ctx.font = '700 46px "JetBrains Mono", monospace';
    ctx.fillText(text, c.width / 2, c.height / 2 + 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makePromptTexture(text, keyLabel = 'E', accent = '#10B981') {
  const c = document.createElement('canvas');
  c.width = 360;
  c.height = 96;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.beginPath();
  ctx.roundRect(8, 10, c.width - 16, c.height - 20, 22);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = accent;
  ctx.stroke();

  // Key cap badge
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.roundRect(22, 22, 52, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(keyLabel, 48, 49);

  // Label text
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 24px Nunito, system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(text, 88, 49);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeSkyTexture(top = '#38BDF8', mid = '#BAE6FD', horizon = '#E0F2FE', base = '#DCFCE7') {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 512;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, top);
  grad.addColorStop(0.38, mid);
  grad.addColorStop(0.72, horizon);
  grad.addColorStop(1.0, base);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeContactShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0, 'rgba(15,23,42,0.42)');
  g.addColorStop(0.55, 'rgba(15,23,42,0.16)');
  g.addColorStop(1, 'rgba(15,23,42,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function makeWindowGridTexture(baseHex = '#E0F2FE', frameHex = '#FFFFFF') {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = frameHex;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = baseHex;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      ctx.fillRect(14 + col * 36, 12 + row * 28, 22, 18);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeGrassTexture(baseHex = '#4ADE80', stripeHex = '#34D399', speckHex = '#86EFAC', maxAniso = 1) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle stylized meadow stripes
  ctx.fillStyle = stripeHex;
  ctx.globalAlpha = 0.28;
  for (let i = 0; i < 8; i++) {
    ctx.fillRect(i * 32, 0, 16, 256);
  }
  ctx.globalAlpha = 1;

  // Deterministic grass tufts & daisies
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = i % 5 === 0 ? '#22C55E' : speckHex;
    const x = rand() * 256;
    const y = rand() * 256;
    ctx.fillRect(x, y, 3, 5 + rand() * 4);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 7);
  tex.anisotropy = maxAniso;
  return tex;
}

export function makeWoodTexture(base = '#92400E', plank = '#B45309', maxAniso = 1) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 26) {
    ctx.fillStyle = plank;
    ctx.fillRect(0, y + 2, 128, 22);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(0, y, 128, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

export function makeWaterTexture(maxAniso = 1) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(255,255,255,0.38)';
  ctx.lineWidth = 4;
  for (let y = 20; y < 256; y += 36) {
    ctx.beginPath();
    for (let x = 0; x <= 256; x += 16) {
      const yy = y + Math.sin((x / 256) * Math.PI * 2) * 6;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 6);
  tex.anisotropy = maxAniso;
  return tex;
}

export function makeTrailTexture(maxAniso = 1) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(0, 0, 128, 128);
  let seed = 17;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < 120; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#FCD34D' : '#FEF3C7';
    ctx.beginPath();
    ctx.arc(rand() * 128, rand() * 128, 2 + rand() * 5, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}
