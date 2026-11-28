import * as THREE from 'three';

export function createCaveFloorTexture(accentHex: string, maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Base slate stone
  ctx.fillStyle = '#18223d';
  ctx.fillRect(0, 0, 512, 512);

  // Flagstone tiles with slight value variance
  const tile = 128;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const shade = 24 + ((row * 7 + col * 13) % 14);
      ctx.fillStyle = `rgb(${shade}, ${shade + 10}, ${shade + 32})`;
      ctx.fillRect(col * tile + 4, row * tile + 4, tile - 8, tile - 8);

      // Subtle bevel highlight
      ctx.strokeStyle = 'rgba(148, 197, 255, 0.08)';
      ctx.lineWidth = 2;
      ctx.strokeRect(col * tile + 5, row * tile + 5, tile - 10, tile - 10);
    }
  }

  // Digital rune circuit seams
  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 2;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(i * tile, 0);
    ctx.lineTo(i * tile, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i * tile);
    ctx.lineTo(512, i * tile);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Stone speckle micro-grain
  for (let i = 0; i < 600; i++) {
    const x = (i * 73) % 512;
    const y = (i * 137) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 8);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createRockBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 380; i++) {
    const x = (i * 53) % 256;
    const y = (i * 97) % 256;
    const r = 6 + (i % 18);
    const v = 90 + ((i * 29) % 85);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(3, 6, 18, 0.72)');
  grad.addColorStop(0.55, 'rgba(3, 6, 18, 0.35)');
  grad.addColorStop(1, 'rgba(3, 6, 18, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHoloScreenTexture(
  title: string,
  subtitle: string,
  accentHex: string,
  solved: boolean,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = solved ? '#082c25' : '#0f1733';
  ctx.fillRect(0, 0, 512, 320);

  // Outer border
  ctx.strokeStyle = solved ? '#34d399' : accentHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 488, 296);

  // Header strip
  ctx.fillStyle = solved ? 'rgba(52, 211, 153, 0.18)' : 'rgba(56, 189, 248, 0.15)';
  ctx.fillRect(20, 20, 472, 62);

  ctx.fillStyle = solved ? '#6ee7b7' : '#f8fafc';
  ctx.font = '700 28px sans-serif';
  ctx.fillText(solved ? 'TERVERIFIKASI AMAN' : title.slice(0, 28), 36, 60);

  // Body lines
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 22px sans-serif';
  const words = subtitle.split(' ');
  let line = '';
  let y = 134;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 430) {
      ctx.fillText(line, 36, y);
      line = w;
      y += 34;
      if (y > 250) break;
    } else {
      line = test;
    }
  }
  if (line && y <= 255) {
    ctx.fillText(line, 36, y);
  }

  // Action footer
  ctx.fillStyle = solved ? '#34d399' : '#fb923c';
  ctx.font = '700 20px sans-serif';
  ctx.fillText(solved ? 'Kristal Keamanan Diperoleh' : 'Tekan [E] atau Klik untuk Periksa', 36, 282);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
