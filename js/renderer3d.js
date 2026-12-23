// DEUCE 99 — BallSZN-Style HD-2D Renderer: Real 3D Three.js Stadium + Crisp Chibi Pixel-Art Sprites!
(function (global) {
  'use strict';

  const CourtSZN = (global.CourtSZN = global.CourtSZN || {});

  const SX = 5.75;
  const SZ = 11.8;
  const SY = 5.8;

  // Razor-sharp HD-2D resolution (zero blur, crisp 1:1 pixel-art sprites!)
  const RENDER_W = 1280;
  const RENDER_H = 720;

  function to3D(wx, wy, wz = 0) {
    return new THREE.Vector3(wx * SX, wz * SY, wy * SZ);
  }

  function shadeHex(hex, pct) {
    const num = parseInt(hex.replace('#', ''), 16);
    const amt = Math.round(2.55 * pct);
    const R = Math.max(0, Math.min(255, (num >> 16) + amt));
    const G = Math.max(0, Math.min(255, ((num >> 8) & 0x00ff) + amt));
    const B = Math.max(0, Math.min(255, (num & 0x0000ff) + amt));
    return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
  }

  // ==================== CRISP BALLSZN CHIBI PIXEL-ART SPRITE ENGINE ====================
  // Renders a crisp 32x38 pixel-art character frame onto an offscreen canvas with 1px black outline!
  function drawChibiTennisSprite(ctx, appearance, racketColor, shoeColor, isOpponent, pose, jerseyNum) {
    ctx.clearRect(0, 0, 32, 38);
    ctx.imageSmoothingEnabled = false;

    const skin = appearance.skin || '#f7d1b0';
    const skinDark = shadeHex(skin, -18);
    const hair = appearance.hair || '#1b1b22';
    const hairHi = shadeHex(hair, 18);
    const shirt = appearance.shirt || '#3b82f6';
    const shirtDark = shadeHex(shirt, -22);
    const shorts = '#111827';
    const headband = appearance.headband;
    const shoe = shoeColor || '#f8fafc';
    const racket = racketColor || '#38bdf8';

    // Helper: draw pixel rect
    const p = (x, y, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    // Fluid BallSZN 4-frame run cycle + 2-frame athletic split-step idle + dynamic swing offsets!
    const bob =
      pose === 'idle2' ? 1 :
      pose === 'run1' || pose === 'run3' ? -1 :
      pose === 'serve' ? -2 : 0;

    let lLegY = 0, rLegY = 0, lLegX = 0, rLegX = 0;
    if (pose === 'run1') { lLegY = -2; lLegX = -2; rLegY = 1; rLegX = 2; }
    else if (pose === 'run2') { lLegY = 0; lLegX = -1; rLegY = -1; rLegX = 1; }
    else if (pose === 'run3') { lLegY = 1; lLegX = 2; rLegY = -2; rLegX = -2; }
    else if (pose === 'run4') { lLegY = -1; lLegX = 1; rLegY = 0; rLegX = -1; }
    else if (pose === 'run_l1') { lLegX = -4; lLegY = -2; rLegX = 3; rLegY = 1; }
    else if (pose === 'run_l2') { lLegX = 1; lLegY = 1; rLegX = -2; rLegY = -2; }
    else if (pose === 'run_r1') { lLegX = -3; lLegY = 1; rLegX = 4; rLegY = -2; }
    else if (pose === 'run_r2') { lLegX = 2; lLegY = -2; rLegX = -1; rLegY = 1; }
    else if (pose === 'idle2') { lLegX = -1; rLegX = 1; }
    else if (pose === 'charge') { lLegX = -2; rLegX = 2; }
    else if (pose === 'swing_fh' || pose === 'swing_bh' || pose === 'smash') { lLegX = -2; rLegX = 2; lLegY = -1; }
    else if (pose === 'kneel_win') { lLegY = 2; rLegY = 2; lLegX = -2; rLegX = 2; }
    else if (pose === 'dive_l') { lLegX = 3; rLegX = 5; lLegY = -2; rLegY = -3; }
    else if (pose === 'dive_r') { lLegX = -5; rLegX = -3; lLegY = -3; rLegY = -2; }

    // 1. Legs, White Socks & Sneakers (stride naturally in X & Y!)
    p(11 + lLegX, 29 + lLegY, 4, 4, skin);
    p(11 + lLegX, 32 + lLegY, 4, 2, '#ffffff');
    p(10 + lLegX, 34 + lLegY, 5, 3, shoe);
    p(10 + lLegX, 36 + lLegY, 5, 1, '#cbd5e1');

    p(17 + rLegX, 29 + rLegY, 4, 4, skin);
    p(17 + rLegX, 32 + rLegY, 4, 2, '#ffffff');
    p(17 + rLegX, 34 + rLegY, 5, 3, shoe);
    p(17 + rLegX, 36 + rLegY, 5, 1, '#cbd5e1');

    const isFemale = appearance.gender === 'female';
    // 2. Athletic Shorts (Men) or Pleated Tennis Skirt (Women!)
    if (isFemale) {
      p(9, 25 + bob, 14, 5, shirt === '#f8fafc' ? '#1e293b' : '#ffffff');
      p(8, 28 + bob, 16, 2, shirt === '#f8fafc' ? '#334155' : '#e2e8f0');
    } else {
      p(10, 25 + bob, 12, 5, shorts);
      p(10, 26 + bob, 1, 3, shirt);
      p(21, 26 + bob, 1, 3, shirt);
    }

    // 3. Jersey Torso (classic BallSZN blocky-cute proportions!)
    p(9, 17 + bob, 14, 9, shirt);
    p(19, 17 + bob, 4, 9, shirtDark);
    // Shoulder trim
    p(9, 17 + bob, 2, 2, '#ffffff');
    p(21, 17 + bob, 2, 2, '#ffffff');

    // Back jersey number on near player
    if (!isOpponent) {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 6px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(String(jerseyNum || '01'), 16, 24 + bob);
    } else {
      // Front chest stripe on opponent
      p(10, 20 + bob, 12, 2, 'rgba(255,255,255,0.35)');
    }

    // 4. Big Expressive BallSZN Chibi Head!
    p(9, 6 + bob, 14, 11, skin);
    p(20, 7 + bob, 3, 10, skinDark);

    // Sculpted Pixel Hair (+ ponytail for female players!)
    p(8, 3 + bob, 16, 4, hair);
    p(9, 2 + bob, 14, 2, hair);
    p(11, 3 + bob, 6, 1, hairHi);
    if (isFemale) {
      p(22, 6 + bob, 4, 3, hair);
      p(24, 9 + bob, 3, 5, hair);
      p(25, 13 + bob, 2, 2, hairHi);
    }
    if (!isOpponent) {
      // Back of head hair fuller
      p(9, 6 + bob, 14, 5, hair);
      p(8, 6 + bob, 2, 4, hair);
      p(22, 6 + bob, 2, 4, hair);
    } else {
      // Sideburns + expressive pixel eyes & determined brows!
      p(8, 6 + bob, 2, 4, hair);
      p(22, 6 + bob, 2, 4, hair);
      p(12, 11 + bob, 2, 2, '#090d1a');
      p(18, 11 + bob, 2, 2, '#090d1a');
      p(12, 11 + bob, 1, 1, '#ffffff'); // eye shine
      p(18, 11 + bob, 1, 1, '#ffffff');
      p(14, 14 + bob, 4, 1, '#7c2d12'); // mouth
    }

    // Headband
    if (headband && headband !== 'none') {
      p(8, 7 + bob, 16, 2, headband);
    }

    // 5. Off-arm (Left)
    if (pose === 'serve' || pose === 'celebrate' || pose === 'kneel_win') {
      p(6, 10 + bob, 3, 8, skin);
    } else if (pose === 'sad') {
      // Hands on head / disappointed!
      p(6, 10 + bob, 3, 6, skin);
      p(8, 8 + bob, 3, 2, skin);
    } else if (pose === 'run_l1' || pose === 'run_r2') {
      // Pumping arm forward-left during sprint
      p(5, 16 + bob, 4, 5, skin);
    } else if (pose === 'run_l2' || pose === 'run_r1') {
      // Pumping arm back-right during sprint
      p(7, 19 + bob, 3, 6, skin);
    } else {
      p(6, 18 + bob, 3, 6, skin);
      p(6, 22 + bob, 3, 2, headband && headband !== 'none' ? headband : '#ffffff');
    }

    // 6. Racket Arm + Crisp Pixel Tennis Racket (19 Rich Expressive Poses!)
    if (pose === 'kneel_win') {
      // Iconic kneeling championship double fist-pump!
      p(23, 8 + bob, 3, 9, skin);
      p(24, 3 + bob, 2, 5, '#1e293b');
      p(22, 0 + bob, 6, 4, racket);
      p(3, 8 + bob, 3, 3, '#facc15'); // golden energy sparkle
      p(26, 6 + bob, 3, 3, '#facc15');
    } else if (pose === 'sad') {
      // Disappointed slump — racket hanging low
      p(23, 20 + bob, 3, 6, skin);
      p(23, 26 + bob, 2, 4, '#1e293b');
      p(21, 30 + bob, 6, 5, racket);
    } else if (pose === 'smash') {
      // Dramatic leaping OVERHEAD SMASH + fiery arc!
      p(22, 8 + bob, 3, 8, skin);
      p(20, 3 + bob, 3, 5, '#1e293b');
      p(14, 0 + bob, 8, 5, racket);
      p(15, 1 + bob, 6, 3, 'rgba(255,255,255,0.85)');
      p(8, 2 + bob, 6, 4, 'rgba(249,115,22,0.92)');
      p(6, 6 + bob, 4, 4, 'rgba(250,204,21,0.9)');
    } else if (pose === 'serve_hit') {
      // Peak leaping serve contact!
      p(22, 9 + bob, 3, 8, skin);
      p(21, 4 + bob, 2, 5, '#1e293b');
      p(18, 0 + bob, 7, 5, racket);
      p(19, 1 + bob, 5, 3, 'rgba(255,255,255,0.85)');
      p(25, 2 + bob, 3, 5, 'rgba(74,222,128,0.9)');
    } else if (pose === 'dive_l') {
      // Horizontal dive reaching far left!
      p(3, 16 + bob, 6, 3, skin);
      p(1, 14 + bob, 3, 2, '#1e293b');
      p(0, 8 + bob, 6, 6, racket);
      p(24, 22 + bob, 5, 2, 'rgba(255,255,255,0.8)');
    } else if (pose === 'dive_r') {
      // Horizontal dive reaching far right!
      p(23, 16 + bob, 6, 3, skin);
      p(28, 14 + bob, 3, 2, '#1e293b');
      p(26, 8 + bob, 6, 6, racket);
      p(3, 22 + bob, 5, 2, 'rgba(255,255,255,0.8)');
    } else if (pose === 'celebrate') {
      // Victory fist pump!
      p(23, 9 + bob, 3, 8, skin);
      p(24, 4 + bob, 2, 5, '#1e293b');
      p(22, 0 + bob, 6, 5, racket);
      p(23, 1 + bob, 4, 3, 'rgba(255,255,255,0.7)');
    } else if (pose === 'serve') {
      p(23, 11 + bob, 3, 7, skin);
      p(24, 6 + bob, 2, 5, '#1e293b');
      p(22, 1 + bob, 6, 6, racket);
      p(23, 2 + bob, 4, 4, 'rgba(255,255,255,0.65)');
    } else if (pose === 'charge') {
      p(23, 18 + bob, 4, 3, skin);
      p(26, 16 + bob, 2, 4, '#1e293b');
      p(25, 10 + bob, 6, 7, racket);
      p(26, 11 + bob, 4, 5, 'rgba(255,255,255,0.65)');
    } else if (pose === 'slice') {
      // Low sweeping cyan slice/drop shot!
      p(22, 20 + bob, 4, 4, skin);
      p(16, 22 + bob, 6, 2, '#1e293b');
      p(10, 20 + bob, 6, 5, racket);
      p(11, 21 + bob, 4, 3, 'rgba(255,255,255,0.75)');
      p(6, 23 + bob, 10, 2, 'rgba(56,189,248,0.9)');
    } else if (pose === 'lob') {
      // High upward golden lob!
      p(22, 12 + bob, 3, 6, skin);
      p(20, 7 + bob, 3, 5, '#1e293b');
      p(16, 2 + bob, 7, 5, racket);
      p(17, 3 + bob, 5, 3, 'rgba(255,255,255,0.75)');
      p(12, 2 + bob, 4, 3, 'rgba(250,204,21,0.9)');
    } else if (pose === 'lunge') {
      // Wide stretched diving reach!
      p(23, 17 + bob, 5, 3, skin);
      p(27, 15 + bob, 3, 2, '#1e293b');
      p(26, 10 + bob, 5, 6, racket);
      p(4, 24 + bob, 4, 2, 'rgba(255,255,255,0.75)');
    } else if (pose === 'swing_fh') {
      p(22, 16 + bob, 3, 5, skin);
      p(15, 12 + bob, 7, 2, '#1e293b');
      p(8, 8 + bob, 7, 6, racket);
      p(9, 9 + bob, 5, 4, 'rgba(255,255,255,0.75)');
      p(24, 10 + bob, 2, 5, 'rgba(255,255,255,0.85)');
      p(21, 7 + bob, 4, 2, 'rgba(255,255,255,0.85)');
    } else if (pose === 'swing_bh') {
      p(23, 15 + bob, 4, 4, skin);
      p(25, 9 + bob, 6, 7, racket);
      p(26, 10 + bob, 4, 5, 'rgba(255,255,255,0.75)');
      p(4, 13 + bob, 3, 5, 'rgba(255,255,255,0.85)');
    } else {
      p(23, 18 + bob, 3, 6, skin);
      p(24, 14 + bob, 2, 5, '#1e293b');
      p(23, 8 + bob, 6, 7, racket);
      p(24, 9 + bob, 4, 5, 'rgba(255,255,255,0.65)');
    }

    // 7. Crisp 1px Automatic Black Pixel-Art Outline Pass (THE BallSZN Signature Look!)
    const img = ctx.getImageData(0, 0, 32, 38);
    const d = img.data;
    const out = new Uint8ClampedArray(d);
    const idx = (x, y) => (y * 32 + x) * 4;
    for (let y = 1; y < 37; y++) {
      for (let x = 1; x < 31; x++) {
        const i = idx(x, y);
        if (d[i + 3] === 0) {
          // If any 4-neighbor is opaque, paint crisp dark pixel outline!
          if (
            d[idx(x - 1, y) + 3] > 180 ||
            d[idx(x + 1, y) + 3] > 180 ||
            d[idx(x, y - 1) + 3] > 180 ||
            d[idx(x, y + 1) + 3] > 180
          ) {
            out[i] = 10;
            out[i + 1] = 14;
            out[i + 2] = 26;
            out[i + 3] = 255;
          }
        }
      }
    }
    ctx.putImageData(new ImageData(out, 32, 38), 0, 0);
  }

  function createPlayerSpriteSet(appearance, racketColor, shoeColor, isOpponent, jerseyNum) {
    const poses = [
      'idle1', 'idle2', 'run1', 'run2', 'run3', 'run4',
      'run_l1', 'run_l2', 'run_r1', 'run_r2',
      'charge', 'serve', 'serve_hit', 'swing_fh', 'swing_bh',
      'slice', 'lob', 'smash', 'lunge', 'dive_l', 'dive_r',
      'celebrate', 'kneel_win', 'sad',
    ];
    const textures = {};
    poses.forEach((pose) => {
      const c = document.createElement('canvas');
      c.width = 32;
      c.height = 38;
      const ctx = c.getContext('2d');
      drawChibiTennisSprite(ctx, appearance, racketColor, shoeColor, isOpponent, pose, jerseyNum);
      const tex = new THREE.CanvasTexture(c);
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      tex.generateMipmaps = false;
      textures[pose] = tex;
    });
    return textures;
  }

  // Crisp Pixel-Art Sideline Characters (Line Judges, Photographers, Cheerleaders/Ball Kids!)
  function makeSidelinePersonTex(shirtCol, skinCol, hairCol, holdingCamera = false, armsUp = false) {
    const c = document.createElement('canvas');
    c.width = 20;
    c.height = 26;
    const ctx = c.getContext('2d');
    const p = (x, y, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(x, y, w, h);
    };
    // Legs
    p(6, 19, 3, 5, '#1e293b');
    p(11, 19, 3, 5, '#1e293b');
    // Body
    p(5, 12, 10, 8, shirtCol);
    // Head & Hair
    p(6, 4, 8, 8, skinCol);
    p(5, 2, 10, 3, hairCol);
    p(8, 7, 1, 2, '#090d1a');
    p(11, 7, 1, 2, '#090d1a');
    // Arms
    if (armsUp) {
      p(2, 5, 3, 8, skinCol);
      p(15, 5, 3, 8, skinCol);
    } else if (holdingCamera) {
      p(3, 12, 3, 5, skinCol);
      p(14, 12, 3, 5, skinCol);
      p(6, 9, 8, 5, '#1e293b');
      p(8, 10, 4, 3, '#38bdf8'); // camera lens!
    } else {
      p(3, 13, 2, 6, skinCol);
      p(15, 13, 2, 6, skinCol);
    }
    // 1px black pixel outline
    const img = ctx.getImageData(0, 0, 20, 26);
    const d = img.data;
    const out = new Uint8ClampedArray(d);
    const idx = (x, y) => (y * 20 + x) * 4;
    for (let y = 1; y < 25; y++) {
      for (let x = 1; x < 19; x++) {
        const i = idx(x, y);
        if (d[i + 3] === 0 && (d[idx(x - 1, y) + 3] > 180 || d[idx(x + 1, y) + 3] > 180 || d[idx(x, y - 1) + 3] > 180 || d[idx(x, y + 1) + 3] > 180)) {
          out[i] = 10; out[i + 1] = 14; out[i + 2] = 26; out[i + 3] = 255;
        }
      }
    }
    ctx.putImageData(new ImageData(out, 20, 26), 0, 0);
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    return tex;
  }

  function makeSkyDomeTexture(surfaceId) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');

    const palettes = {
      grass: ['#0284c7', '#38bdf8', '#bae6fd', '#fef9c3'],
      clay: ['#0369a1', '#38bdf8', '#93c5fd', '#ffedd5'],
      hard: ['#1d4ed8', '#3b82f6', '#93c5fd', '#e0f2fe'],
      street: ['#5b21b6', '#ea580c', '#fb923c', '#fef08a'],
    };
    const pal = palettes[surfaceId] || palettes.grass;

    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, pal[0]);
    grad.addColorStop(0.4, pal[1]);
    grad.addColorStop(0.7, pal[2]);
    grad.addColorStop(1.0, pal[3]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Bright pixel-styled sun & clouds
    const sunX = surfaceId === 'street' ? 256 : 365;
    const sunY = surfaceId === 'street' ? 148 : 86;
    const sGrad = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 64);
    sGrad.addColorStop(0, 'rgba(255,255,235,1)');
    sGrad.addColorStop(0.35, 'rgba(254,240,138,0.65)');
    sGrad.addColorStop(1, 'rgba(254,240,138,0)');
    ctx.fillStyle = sGrad;
    ctx.fillRect(sunX - 70, sunY - 70, 140, 140);

    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    [[55, 76, 46], [150, 56, 56], [260, 82, 44], [340, 62, 52], [445, 74, 48]].forEach(([cx, cy, cw]) => {
      ctx.fillRect(cx - cw * 0.4, cy, cw * 0.8, 12);
      ctx.fillRect(cx - cw * 0.25, cy - 8, cw * 0.5, 10);
    });

    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    return tex;
  }

  function makeCourtTexture(surface) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 1024;
    const ctx = c.getContext('2d');

    ctx.fillStyle = surface.outerColor;
    ctx.fillRect(0, 0, c.width, c.height);

    // Crisp pixel-art texture grain
    if (surface.id === 'grass') {
      for (let y = 0; y < c.height; y += 32) {
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(0, y, c.width, 16);
      }
    } else if (surface.id === 'clay') {
      for (let i = 0; i < 2600; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,228,196,0.1)' : 'rgba(110,30,10,0.08)';
        ctx.fillRect((i * 73) % 512, (i * 197) % 1024, 4, 4);
      }
    }

    const mx = (wx) => ((wx + 2.2) / 4.4) * c.width;
    const my = (wy) => ((wy + 1.6) / 3.2) * c.height;

    const dx1 = mx(-1.34), dx2 = mx(1.34);
    const dy1 = my(-1.0), dy2 = my(1.0);
    ctx.fillStyle = surface.courtColor;
    ctx.fillRect(dx1, dy1, dx2 - dx1, dy2 - dy1);

    const sx1 = mx(-1.0), sx2 = mx(1.0);
    ctx.fillStyle = surface.courtInner;
    ctx.fillRect(sx1, dy1, sx2 - sx1, dy2 - dy1);

    if (surface.id === 'grass') {
      for (let i = -1.0; i < 1.0; i += 0.25) {
        const yA = my(i);
        const yB = my(i + 0.125);
        ctx.fillStyle = 'rgba(255,255,255,0.09)';
        ctx.fillRect(dx1, yA, dx2 - dx1, yB - yA);
      }
    }

    ctx.strokeStyle = surface.lineColor;
    ctx.lineWidth = 7;
    const line = (x1, y1, x2, y2) => {
      ctx.beginPath();
      ctx.moveTo(mx(x1), my(y1));
      ctx.lineTo(mx(x2), my(y2));
      ctx.stroke();
    };
    line(-1.34, -1.0, 1.34, -1.0);
    line(-1.34, 1.0, 1.34, 1.0);
    line(-1.34, -1.0, -1.34, 1.0);
    line(1.34, -1.0, 1.34, 1.0);
    line(-1.0, -1.0, -1.0, 1.0);
    line(1.0, -1.0, 1.0, 1.0);
    line(-1.0, -0.52, 1.0, -0.52);
    line(-1.0, 0.52, 1.0, 0.52);
    line(0, -0.52, 0, 0.52);
    line(0, -1.0, 0, -0.92);
    line(0, 1.0, 0, 0.92);

    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    return tex;
  }

  function makeNetTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 64);
    ctx.fillStyle = 'rgba(15,23,42,0.22)';
    ctx.fillRect(0, 7, 256, 57);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= 256; x += 8) {
      ctx.beginPath(); ctx.moveTo(x, 7); ctx.lineTo(x, 64); ctx.stroke();
    }
    for (let y = 11; y <= 64; y += 8) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 256, 8);
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    return tex;
  }

  function makeBannerTexture(text, bg, fg) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 64);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 248, 56);
    ctx.fillStyle = fg;
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(text, 128, 42);
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    return tex;
  }

  class Renderer3D {
    constructor(webglCanvas, overlayCanvas) {
      this.webglCanvas = webglCanvas;
      this.overlayCanvas = overlayCanvas;
      this.oCtx = overlayCanvas.getContext('2d');

      this.renderer = new THREE.WebGLRenderer({ canvas: webglCanvas, antialias: true, powerPreference: 'high-performance' });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(44, RENDER_W / RENDER_H, 0.5, 220);
      this.cameraMode = 'tv';
      this._lastW = 0;
      this._lastH = 0;
      this._syncViewport();

      this.stadiumGroup = new THREE.Group();
      this.scene.add(this.stadiumGroup);

      this.playerSprite = null;
      this.playerShadow = null;
      this.playerRing = null;
      this.playerTextures = null;

      this.oppSprite = null;
      this.oppShadow = null;
      this.oppTextures = null;
      this.partnerSprite = null;
      this.partnerShadow = null;
      this.partnerTextures = null;
      this.opp2Sprite = null;
      this.opp2Shadow = null;
      this.opp2Textures = null;
      this.machineMesh = null;

      this.crowdSprites = [];

      // Live Jumbotron
      this.jumboCanvas = document.createElement('canvas');
      this.jumboCanvas.width = 256;
      this.jumboCanvas.height = 96;
      this.jumboCtx = this.jumboCanvas.getContext('2d');
      this.jumboTex = new THREE.CanvasTexture(this.jumboCanvas);
      this.jumboTex.magFilter = THREE.NearestFilter;
      this.lastJumboKey = '';

      this._initDynamicObjects();
      this._camX = 0;
      this._camZ = 24.4;
      this._camY = 11.8;
      this._lookY = 0.4;
      this._lookZ = 0.5;
    }

    setCameraMode(mode) {
      if (['tv', 'behind', 'top'].includes(mode)) {
        this.cameraMode = mode;
      }
    }

    _syncViewport() {
      const rect = this.webglCanvas.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width || RENDER_W));
      const h = Math.max(200, Math.round(rect.height || RENDER_H));
      if (w === this._lastW && h === this._lastH) return;
      this._lastW = w;
      this._lastH = h;
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      if (this.overlayCanvas) {
        this.overlayCanvas.width = w;
        this.overlayCanvas.height = h;
      }
    }

    _initDynamicObjects() {
      this.ballMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xc4f82a })
      );
      this.ballMesh.visible = false;
      this.scene.add(this.ballMesh);

      this.tossBallMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xc4f82a })
      );
      this.tossBallMesh.visible = false;
      this.scene.add(this.tossBallMesh);

      this.ballShadow = new THREE.Mesh(
        new THREE.CircleGeometry(0.29, 14),
        new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.44 })
      );
      this.ballShadow.rotation.x = -Math.PI / 2;
      this.ballShadow.position.y = 0.03;
      this.ballShadow.visible = false;
      this.scene.add(this.ballShadow);

      this.trailMeshes = [];
      for (let i = 0; i < 10; i++) {
        const tm = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 6, 6),
          new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.4 })
        );
        tm.visible = false;
        this.scene.add(tm);
        this.trailMeshes.push(tm);
      }

      this.targetRing = new THREE.Mesh(
        new THREE.RingGeometry(0.42, 0.62, 22),
        new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.92, side: THREE.DoubleSide })
      );
      this.targetRing.rotation.x = -Math.PI / 2;
      this.targetRing.position.y = 0.04;
      this.targetRing.visible = false;
      this.scene.add(this.targetRing);

      this.drillRing = new THREE.Mesh(
        new THREE.RingGeometry(0.9, 1.35, 24),
        new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.82, side: THREE.DoubleSide })
      );
      this.drillRing.rotation.x = -Math.PI / 2;
      this.drillRing.position.y = 0.04;
      this.drillRing.visible = false;
      this.scene.add(this.drillRing);

      // Pool of 36 3D Pixel Dust / Spark Particles!
      this.particleMeshes = [];
      for (let i = 0; i < 36; i++) {
        const pm = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 0.14, 0.14),
          new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 })
        );
        pm.visible = false;
        this.scene.add(pm);
        this.particleMeshes.push(pm);
      }

      // Expanding 3D Bounce Ripple Ring on court!
      this.bounceRing = new THREE.Mesh(
        new THREE.RingGeometry(0.24, 0.36, 20),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide })
      );
      this.bounceRing.rotation.x = -Math.PI / 2;
      this.bounceRing.position.y = 0.035;
      this.bounceRing.visible = false;
      this.scene.add(this.bounceRing);

      // 3D Racket-Ball Contact Shockwave Ring!
      this.impactRing = new THREE.Mesh(
        new THREE.RingGeometry(0.18, 0.34, 24),
        new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0, side: THREE.DoubleSide })
      );
      this.impactRing.visible = false;
      this.scene.add(this.impactRing);
    }

    setupMatchScene(surface, playerCfg, oppCfg, mode, doublesExtras = null, lighting = 'day') {
      while (this.stadiumGroup.children.length) {
        this.stadiumGroup.remove(this.stadiumGroup.children[0]);
      }
      if (this.playerSprite) this.scene.remove(this.playerSprite, this.playerShadow, this.playerRing);
      if (this.oppSprite) this.scene.remove(this.oppSprite, this.oppShadow);
      if (this.partnerSprite) this.scene.remove(this.partnerSprite, this.partnerShadow);
      if (this.opp2Sprite) this.scene.remove(this.opp2Sprite, this.opp2Shadow);
      if (this.machineMesh) this.scene.remove(this.machineMesh);
      this.partnerSprite = null;
      this.opp2Sprite = null;
      this.crowdSprites = [];

      this.surface = surface;
      const isNight = lighting === 'night';
      const isSunset = lighting === 'sunset';
      const fogColors = { grass: 0xbbe8ff, clay: 0xfde8cd, hard: 0x93c5fd, street: 0xfdba74 };
      const fogCol = isNight ? 0x070e22 : isSunset ? 0xfdba74 : (fogColors[surface.id] || 0xbbe8ff);
      this.scene.fog = new THREE.Fog(fogCol, isNight ? 62 : 78, isNight ? 175 : 200);

      // 1. Panoramic Sky Dome (Day / Paris Golden Sunset / NYC Starry Night!)
      let skyTex = makeSkyDomeTexture(surface.id);
      if (isNight || isSunset) {
        const sc = document.createElement('canvas');
        sc.width = 256;
        sc.height = 128;
        const sctx = sc.getContext('2d');
        const g = sctx.createLinearGradient(0, 0, 0, 128);
        if (isNight) {
          g.addColorStop(0, '#020617');
          g.addColorStop(0.55, '#0b1636');
          g.addColorStop(1, '#1e293b');
          sctx.fillStyle = g;
          sctx.fillRect(0, 0, 256, 128);
          for (let i = 0; i < 95; i++) {
            sctx.fillStyle = i % 4 === 0 ? '#fef08a' : '#e2e8f0';
            sctx.fillRect((i * 37) % 256, (i * 19) % 68, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
          }
          // Glowing crescent moon
          sctx.fillStyle = '#fef9c3';
          sctx.beginPath();
          sctx.arc(204, 26, 7, 0, Math.PI * 2);
          sctx.fill();
        } else {
          g.addColorStop(0, '#4c1d95');
          g.addColorStop(0.38, '#ea580c');
          g.addColorStop(0.75, '#fb923c');
          g.addColorStop(1, '#fde68a');
          sctx.fillStyle = g;
          sctx.fillRect(0, 0, 256, 128);
        }
        skyTex = new THREE.CanvasTexture(sc);
        skyTex.magFilter = THREE.NearestFilter;
      }
      const skyDome = new THREE.Mesh(
        new THREE.SphereGeometry(140, 24, 16),
        new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
      );
      this.stadiumGroup.add(skyDome);

      const parkCol = isNight ? 0x0f291e : surface.id === 'street' ? 0x4d7c0f : surface.id === 'clay' ? 0x65a30d : 0x16a34a;
      const worldGround = new THREE.Mesh(
        new THREE.CircleGeometry(135, 32),
        new THREE.MeshLambertMaterial({ color: parkCol })
      );
      worldGround.rotation.x = -Math.PI / 2;
      worldGround.position.y = -0.08;
      this.stadiumGroup.add(worldGround);

      // 2. Dynamic Time-of-Day Stadium Lighting!
      if (isNight) {
        const hemi = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.72);
        const flood1 = new THREE.DirectionalLight(0xe0f2fe, 0.88);
        flood1.position.set(16, 26, 16);
        const flood2 = new THREE.DirectionalLight(0xfef9c3, 0.55);
        flood2.position.set(-16, 24, -14);
        this.stadiumGroup.add(hemi, flood1, flood2);
      } else if (isSunset) {
        const hemi = new THREE.HemisphereLight(0xffedd5, 0x431407, 0.90);
        const sun = new THREE.DirectionalLight(0xfdba74, 0.95);
        sun.position.set(-22, 16, 18);
        this.stadiumGroup.add(hemi, sun);
      } else {
        const hemi = new THREE.HemisphereLight(0xffffff, 0x334155, 0.92);
        const sun = new THREE.DirectionalLight(0xfffbeb, 0.85);
        sun.position.set(16, 28, 18);
        this.stadiumGroup.add(hemi, sun);
      }

      // 3. 3D Court Surface
      const courtPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(4.4 * SX, 3.2 * SZ),
        new THREE.MeshLambertMaterial({ map: makeCourtTexture(surface) })
      );
      courtPlane.rotation.x = -Math.PI / 2;
      this.stadiumGroup.add(courtPlane);

      // 4. 3D Net + Posts (extended cleanly past wide doubles alleys!)
      const netMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(2.88 * SX, 0.94),
        new THREE.MeshBasicMaterial({ map: makeNetTexture(), transparent: true, side: THREE.DoubleSide })
      );
      netMesh.position.set(0, 0.47, 0);
      this.stadiumGroup.add(netMesh);

      const postMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
      const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.12, 8), postMat);
      postL.position.set(-1.44 * SX, 0.56, 0);
      const postR = postL.clone();
      postR.position.x = 1.44 * SX;
      this.stadiumGroup.add(postL, postR);

      // 5. BallSZN-Style Rich Stadium, Hanging Flags, Photographers, Pixel Crowd & Outdoor Trees!
      this._buildBallSZNStadium(surface);

      // 6. Crisp Chibi BallSZN Pixel-Art Player Billboards (scaled authentically to court size!)
      this.playerTextures = createPlayerSpriteSet(playerCfg.appearance, playerCfg.racketColor, playerCfg.shoeColor, false, '01');
      this.playerSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.playerTextures.idle1, transparent: true }));
      this.playerSprite.scale.set(2.05, 2.42, 1);
      this.playerShadow = new THREE.Mesh(
        new THREE.CircleGeometry(0.56, 16),
        new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.42 })
      );
      this.playerShadow.rotation.x = -Math.PI / 2;
      this.playerShadow.position.y = 0.03;

      this.playerRing = new THREE.Mesh(
        new THREE.RingGeometry(0.62, 0.74, 24),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
      );
      this.playerRing.rotation.x = -Math.PI / 2;
      this.playerRing.position.y = 0.035;
      this.scene.add(this.playerSprite, this.playerShadow, this.playerRing);

      if (mode === 'match') {
        this.oppTextures = createPlayerSpriteSet(oppCfg.appearance, oppCfg.racketColor, oppCfg.shoeColor, true, '');
        this.oppSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.oppTextures.idle1, transparent: true }));
        this.oppSprite.scale.set(2.05, 2.42, 1);
        this.oppShadow = new THREE.Mesh(
          new THREE.CircleGeometry(0.56, 16),
          new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.42 })
        );
        this.oppShadow.rotation.x = -Math.PI / 2;
        this.oppShadow.position.y = 0.03;
        this.scene.add(this.oppSprite, this.oppShadow);
        this.machineMesh = null;

        // 2v2 Doubles Partner & 2nd Opponent Sprites!
        if (doublesExtras && doublesExtras.partner && doublesExtras.opp2) {
          this.partnerTextures = createPlayerSpriteSet(doublesExtras.partner.appearance, doublesExtras.partner.racketColor, doublesExtras.partner.shoeColor, false, '07');
          this.partnerSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.partnerTextures.idle1, transparent: true }));
          this.partnerSprite.scale.set(2.05, 2.42, 1);
          this.partnerShadow = new THREE.Mesh(
            new THREE.CircleGeometry(0.56, 16),
            new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.42 })
          );
          this.partnerShadow.rotation.x = -Math.PI / 2;
          this.partnerShadow.position.y = 0.03;
          this.scene.add(this.partnerSprite, this.partnerShadow);

          this.opp2Textures = createPlayerSpriteSet(doublesExtras.opp2.appearance, doublesExtras.opp2.racketColor, doublesExtras.opp2.shoeColor, true, '');
          this.opp2Sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.opp2Textures.idle1, transparent: true }));
          this.opp2Sprite.scale.set(2.05, 2.42, 1);
          this.opp2Shadow = new THREE.Mesh(
            new THREE.CircleGeometry(0.56, 16),
            new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.42 })
          );
          this.opp2Shadow.rotation.x = -Math.PI / 2;
          this.opp2Shadow.position.y = 0.03;
          this.scene.add(this.opp2Sprite, this.opp2Shadow);
        }
      } else {
        this.oppSprite = null;
        this.oppShadow = null;
        const mGrp = new THREE.Group();
        const box = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.9), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
        box.position.y = 0.55;
        const top = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.25, 0.8), new THREE.MeshLambertMaterial({ color: 0xfacc15 }));
        top.position.y = 1.2;
        mGrp.add(box, top);
        mGrp.position.copy(to3D(0, -0.96, 0));
        this.machineMesh = mGrp;
        this.scene.add(mGrp);
      }
    }

    _buildBallSZNStadium(surface) {
      const isStreet = surface.id === 'street';
      const isClay = surface.id === 'clay';
      const isGrass = surface.id === 'grass';

      const wallCol = isStreet ? 0x475569 : isClay ? 0x166534 : isGrass ? 0x14532d : 0x1e3a8a;
      const accentHex = isStreet ? '#f97316' : isClay ? '#facc15' : isGrass ? '#facc15' : '#38bdf8';
      const wallMat = new THREE.MeshLambertMaterial({ color: wallCol });

      // Back & Side Padded Walls
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(24.4, 2.0, 0.8), wallMat);
      backWall.position.set(0, 1.0, -19.2);
      this.stadiumGroup.add(backWall);

      const sp1 = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 1.3), new THREE.MeshBasicMaterial({ map: makeBannerTexture('DEUCE TOUR', '#0f172a', accentHex) }));
      sp1.position.set(-6.9, 1.0, -18.75);
      const sp2 = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 1.3), new THREE.MeshBasicMaterial({ map: makeBannerTexture(isGrass ? 'GRAND SLAM' : isClay ? 'PARIS CLAY' : 'PRO TOUR', '#0f172a', '#4ade80') }));
      sp2.position.set(6.9, 1.0, -18.75);
      this.stadiumGroup.add(sp1, sp2);

      const sideWallGeo = new THREE.BoxGeometry(0.8, 1.7, 36);
      const wallL = new THREE.Mesh(sideWallGeo, wallMat);
      wallL.position.set(-12.2, 0.85, -1.2);
      const wallR = wallL.clone();
      wallR.position.x = 12.2;
      this.stadiumGroup.add(wallL, wallR);

      // 3D Jumbotron Scoreboard
      const jumboFrame = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.0, 0.7), new THREE.MeshLambertMaterial({ color: 0x0f172a }));
      jumboFrame.position.set(0, 3.8, -19.6);
      const jumboScreen = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 2.5), new THREE.MeshBasicMaterial({ map: this.jumboTex }));
      jumboScreen.position.set(0, 3.8, -19.22);
      this.stadiumGroup.add(jumboFrame, jumboScreen);

      // Sideline Pixel Photographers, Line Judges & Ball Kids (just like BallSZN!)
      const photoTex = makeSidelinePersonTex('#1e293b', '#f7d1b0', '#1b1b22', true, false);
      const judgeTex = makeSidelinePersonTex('#f8fafc', '#e5b288', '#4a2c18', false, false);
      [-8.5, -4.5, 4.5, 8.5].forEach((px, idx) => {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: idx % 2 === 0 ? photoTex : judgeTex, transparent: true }));
        sp.scale.set(1.75, 2.25, 1);
        sp.position.set(px, 1.15, -17.6);
        this.stadiumGroup.add(sp);
      });

      // Pixel Umpire in 3D Chair on Left of Net
      const chair = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.1, 0.9), new THREE.MeshLambertMaterial({ color: 0x334155 }));
      chair.position.set(-8.8, 1.05, 0);
      this.stadiumGroup.add(chair);
      const ump = new THREE.Sprite(new THREE.SpriteMaterial({ map: judgeTex, transparent: true }));
      ump.scale.set(1.85, 2.35, 1);
      ump.position.set(-8.8, 2.95, 0);
      this.stadiumGroup.add(ump);

      // Hanging Championship Flags along upper stadium!
      const flagCols = [0xef4444, 0x3b82f6, 0xfacc15, 0x22c55e, 0xa855f7];
      if (!isStreet) {
        [-10.2, -6.2, 6.2, 10.2].forEach((fx, i) => {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.8, 6), new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
          pole.position.set(fx, 6.8, -22.2);
          const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), new THREE.MeshBasicMaterial({ color: flagCols[i % flagCols.length], side: THREE.DoubleSide }));
          flag.position.set(fx + 0.7, 7.6, -22.2);
          this.stadiumGroup.add(pole, flag);
        });

        // Tiered Bleachers (rich warm stone/slate — never blinding white!)
        const tierMat = new THREE.MeshLambertMaterial({ color: isClay ? 0x9a3412 : isGrass ? 0x1e293b : 0x1e293b });
        const tiers = isClay ? 3 : 4;
        const shirts = ['#ef4444', '#3b82f6', '#facc15', '#22c55e', '#f8fafc', '#f97316', '#a855f7', '#38bdf8'];
        const skins = ['#f7d1b0', '#e5b288', '#c68652', '#8d5524'];
        // Pre-build 8 reusable pixel crowd textures
        const crowdTexPool = shirts.map((sh, i) => makeSidelinePersonTex(sh, skins[i % skins.length], i % 2 === 0 ? '#1b1b22' : '#4a2c18', false, i % 3 === 0));

        for (let t = 0; t < tiers; t++) {
          const yH = 2.0 + t * 1.15;
          const zB = -20.5 - t * 1.6;
          const stand = new THREE.Mesh(new THREE.BoxGeometry(27.5, 1.15, 1.6), tierMat);
          stand.position.set(0, yH, zB);
          this.stadiumGroup.add(stand);

          // Full 3-tier Left & Right Side Bleachers PACKED with Pixel Spectators!
          if (t < 3) {
            const xS = 13.5 + t * 1.5;
            const ySide = 1.85 + t * 1.12;
            const sL = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.15, 35), tierMat);
            sL.position.set(-xS, ySide, -1.5);
            const sR = sL.clone();
            sR.position.x = xS;
            this.stadiumGroup.add(sL, sR);

            // Fill LEFT and RIGHT side stands completely with cheering pixel crowd!
            for (let z = -17.5; z <= 13.5; z += 1.65) {
              if (Math.random() < 0.08) continue;
              // Left stand spectator
              const texL = crowdTexPool[Math.floor(Math.random() * crowdTexPool.length)];
              const spL = new THREE.Sprite(new THREE.SpriteMaterial({ map: texL, transparent: true }));
              spL.scale.set(1.55, 1.95, 1);
              const byL = ySide + 1.25;
              spL.position.set(-xS + 0.1, byL, z);
              this.stadiumGroup.add(spL);
              this.crowdSprites.push({ sprite: spL, baseY: byL, phase: Math.random() * 6.28 });

              // Right stand spectator
              const texR = crowdTexPool[Math.floor(Math.random() * crowdTexPool.length)];
              const spR = new THREE.Sprite(new THREE.SpriteMaterial({ map: texR, transparent: true }));
              spR.scale.set(1.55, 1.95, 1);
              spR.position.set(xS - 0.1, byL, z);
              this.stadiumGroup.add(spR);
              this.crowdSprites.push({ sprite: spR, baseY: byL, phase: Math.random() * 6.28 });
            }
          }

          // Packed Back Bleachers Pixel-Art Crowd!
          for (let x = -12.2; x <= 12.2; x += 1.18) {
            if (Math.abs(x) < 4.0 && t < 3) continue;
            if (Math.random() < 0.08) continue;
            const tex = crowdTexPool[Math.floor(Math.random() * crowdTexPool.length)];
            const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
            sp.scale.set(1.55, 1.95, 1);
            const baseY = yH + 1.25;
            sp.position.set(x, baseY, zB + 0.15);
            this.stadiumGroup.add(sp);
            this.crowdSprites.push({ sprite: sp, baseY, phase: Math.random() * 6.28 });
          }
        }
      }

      // Lush Outdoor Trees & Rolling Hills outside the stadium
      const trunkMat = new THREE.MeshLambertMaterial({ color: 0x78350f });
      const leaf1 = new THREE.MeshLambertMaterial({ color: 0x22c55e });
      const leaf2 = new THREE.MeshLambertMaterial({ color: 0x15803d });
      [
        [-22, -26, 1.3], [-16, -32, 1.5], [16, -32, 1.5], [22, -26, 1.3],
        [-24, -12, 1.2], [24, -12, 1.2],
      ].forEach(([tx, tz, sc]) => {
        const g = new THREE.Group();
        const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * sc, 0.36 * sc, 2.2 * sc, 6), trunkMat);
        tr.position.y = 1.1 * sc;
        const crown = isClay
          ? new THREE.Mesh(new THREE.ConeGeometry(1.35 * sc, 6.2 * sc, 7), leaf2)
          : new THREE.Mesh(new THREE.SphereGeometry(2.1 * sc, 8, 7), leaf1);
        crown.position.y = isClay ? 4.6 * sc : 3.2 * sc;
        g.add(tr, crown);
        g.position.set(tx, 0, tz);
        this.stadiumGroup.add(g);
      });
    }

    _updateJumbotron(scoreInfo, time) {
      const flash = scoreInfo.ledFlash && Math.floor(time * 7) % 2 === 0;
      const key = `${scoreInfo.pGames}-${scoreInfo.oGames}-${scoreInfo.pPts}-${scoreInfo.oPts}-${scoreInfo.ledFlash}-${flash}`;
      if (key === this.lastJumboKey) return;
      this.lastJumboKey = key;

      const ctx = this.jumboCtx;
      ctx.fillStyle = flash ? '#14532d' : '#090f1f';
      ctx.fillRect(0, 0, 256, 96);
      ctx.strokeStyle = flash ? '#4ade80' : '#facc15';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, 248, 88);

      ctx.fillStyle = flash ? '#4ade80' : '#facc15';
      ctx.font = 'bold 20px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(scoreInfo.ledFlash || 'DEUCE LIVE', 128, 34);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 28px monospace';
      const line2 = scoreInfo.drillText || `${scoreInfo.pGames}-${scoreInfo.oGames}  (${scoreInfo.pPts}:${scoreInfo.oPts})`;
      ctx.fillText(line2, 128, 74);
      this.jumboTex.needsUpdate = true;
    }

    _pickPose(actor, time) {
      if (actor.kneelTimer > 0) return 'kneel_win';
      if (actor.sadTimer > 0) return 'sad';
      if (actor.celebrateTimer > 0) return 'celebrate';
      if (actor.servingPhase === 'meter') return 'serve';
      if (actor.swingTimer > 0) {
        if (actor.lastShotType === 'serve_hit') return 'serve_hit';
        if (actor.lastShotType === 'smash') return 'smash';
        if (actor.isLunge) return (actor.swingSide || 1) > 0 ? 'dive_r' : 'dive_l';
        if (actor.lastShotType === 'slice' || actor.lastShotType === 'drop') return 'slice';
        if (actor.lastShotType === 'lob') return 'lob';
        return (actor.swingSide || 1) > 0 ? 'swing_fh' : 'swing_bh';
      }
      if (actor.charging) return 'charge';
      const vx = actor.vx || 0;
      const vy = actor.vy || 0;
      const spd = Math.hypot(vx, vy);
      if (spd > 0.08) {
        if (Math.abs(vx) > Math.abs(vy) * 1.1 && Math.abs(vx) > 0.25) {
          const step = Math.floor(time * (10 + spd * 3.5)) % 2;
          return vx < 0 ? `run_l${step + 1}` : `run_r${step + 1}`;
        }
        const frame = Math.floor(time * (10 + spd * 3.5)) % 4;
        return `run${frame + 1}`;
      }
      return Math.floor(time * 3.2) % 2 === 0 ? 'idle1' : 'idle2';
    }

    _applySpriteMotion(sprite, actor, time) {
      const spd = Math.hypot(actor.vx || 0, actor.vy || 0);
      let lean = spd > 0.08 ? Math.max(-0.14, Math.min(0.14, -(actor.vx || 0) * 0.085)) : 0;

      let sx = 2.05;
      let sy = 2.42;
      let hopY = 0;
      if (actor.kneelTimer > 0) {
        sy = 2.15;
        hopY = -0.14;
      } else if (actor.sadTimer > 0) {
        sy = 2.28;
        lean = Math.sin(time * 10) * 0.05;
      } else if (actor.celebrateTimer > 0) {
        hopY = Math.abs(Math.sin(time * 12)) * 0.34;
        sy = 2.52;
      } else if (actor.swingTimer > 0) {
        const p = actor.swingTimer / 0.28;
        if (actor.lastShotType === 'smash' || actor.lastShotType === 'serve_hit') {
          hopY = 0.56 * Math.sin(p * Math.PI);
          sy = 2.56;
        } else if (actor.isLunge) {
          lean = (actor.swingSide || 1) > 0 ? -0.28 : 0.28;
          sx = 2.32;
          sy = 2.18;
          hopY = 0.08 * Math.sin(p * Math.PI);
        } else {
          sx = 2.05 * (1 + 0.12 * Math.sin(p * Math.PI));
          sy = 2.42 * (1 - 0.06 * Math.sin(p * Math.PI));
          hopY = 0.14 * Math.sin(p * Math.PI);
        }
      } else if (actor.servingPhase === 'meter') {
        sy = 2.52;
        hopY = 0.12;
      } else if (spd > 0.08) {
        hopY = Math.abs(Math.sin(time * 13)) * 0.14;
      }
      sprite.material.rotation = lean;
      sprite.scale.set(sx, sy, 1);
      return hopY;
    }

    renderFrame(state) {
      const {
        player, opponent, partner, opp2, ball, targetMarker, drillTarget,
        particles, bounceEffect, impactEffect,
        scoreInfo, time, crowdExcitement, shakeTime, shakeMag, mode, phase,
      } = state;

      this._syncViewport();

      // Dynamic 3D Camera with 3 clearly distinct, zero-clipping presets (TV / Behind / Top)
      const isServeZoom = phase === 'serve_prep';
      const presets = {
        tv: {
          y: isServeZoom ? 11.2 : 12.0,
          z: isServeZoom ? 23.8 : 24.8,
          lookY: 0.4,
          lookZ: 0.5,
          fov: 44,
          follow: 0.36,
          maxX: 3.2,
        },
        behind: {
          y: isServeZoom ? 5.6 : 6.2,
          z: isServeZoom ? 21.8 : 22.8,
          lookY: 1.3,
          lookZ: -3.2,
          fov: 54,
          follow: 0.62,
          maxX: 4.8,
        },
        top: {
          y: isServeZoom ? 22.8 : 23.8,
          z: isServeZoom ? 24.0 : 25.0,
          lookY: 0.0,
          lookZ: 2.2,
          fov: 46,
          follow: 0.22,
          maxX: 2.2,
        },
      };
      const cp = presets[this.cameraMode] || presets.tv;
      if (Math.abs(this.camera.fov - cp.fov) > 0.1) {
        this.camera.fov += (cp.fov - this.camera.fov) * 0.12;
        this.camera.updateProjectionMatrix();
      }
      const trackX = ball.active ? player.x * 0.62 + ball.x * 0.38 : player.x;
      const desiredX = Math.max(-cp.maxX, Math.min(cp.maxX, trackX * SX * cp.follow));
      this._camX += (desiredX - this._camX) * 0.1;
      this._camZ += (cp.z - this._camZ) * 0.09;
      this._camY += (cp.y - this._camY) * 0.09;
      this._lookY += (cp.lookY - this._lookY) * 0.09;
      this._lookZ += (cp.lookZ - this._lookZ) * 0.09;

      const shakeX = shakeTime > 0 ? (Math.random() - 0.5) * shakeMag * 0.12 : 0;
      const shakeY = shakeTime > 0 ? (Math.random() - 0.5) * shakeMag * 0.12 : 0;
      this.camera.position.set(this._camX + shakeX, this._camY + shakeY, this._camZ);
      this.camera.lookAt(this._camX * 0.45, this._lookY, this._lookZ);

      // Update Near Player Pixel Sprite with Fluid BallSZN Lean & Bounce
      if (this.playerSprite && this.playerTextures) {
        const pose = this._pickPose(player, time);
        if (this.playerSprite.material.map !== this.playerTextures[pose]) {
          this.playerSprite.material.map = this.playerTextures[pose];
          this.playerSprite.material.needsUpdate = true;
        }
        const hop = this._applySpriteMotion(this.playerSprite, player, time);
        this.playerSprite.position.set(player.x * SX, (player.z || 0) * SY + 1.18 + hop, player.y * SZ);
        this.playerShadow.position.set(player.x * SX, 0.03, player.y * SZ);
        this.playerRing.position.set(player.x * SX, 0.035, player.y * SZ);
        this.playerRing.material.color.setHex(player.charging ? 0xfacc15 : 0x38bdf8);
      }

      // Update Opponent Pixel Sprite
      if (mode === 'match' && this.oppSprite && this.oppTextures) {
        const oPose = this._pickPose(opponent, time);
        if (this.oppSprite.material.map !== this.oppTextures[oPose]) {
          this.oppSprite.material.map = this.oppTextures[oPose];
          this.oppSprite.material.needsUpdate = true;
        }
        const oHop = this._applySpriteMotion(this.oppSprite, opponent, time);
        this.oppSprite.position.set(opponent.x * SX, (opponent.z || 0) * SY + 1.18 + oHop, opponent.y * SZ);
        this.oppShadow.position.set(opponent.x * SX, 0.03, opponent.y * SZ);
      }

      // Update 2v2 Doubles Partner & 2nd Opponent Pixel Sprites
      if (partner && this.partnerSprite && this.partnerTextures) {
        const pPose = this._pickPose(partner, time);
        if (this.partnerSprite.material.map !== this.partnerTextures[pPose]) {
          this.partnerSprite.material.map = this.partnerTextures[pPose];
          this.partnerSprite.material.needsUpdate = true;
        }
        const pHop = this._applySpriteMotion(this.partnerSprite, partner, time);
        this.partnerSprite.position.set(partner.x * SX, (partner.z || 0) * SY + 1.18 + pHop, partner.y * SZ);
        this.partnerShadow.position.set(partner.x * SX, 0.03, partner.y * SZ);
      }
      if (opp2 && this.opp2Sprite && this.opp2Textures) {
        const o2Pose = this._pickPose(opp2, time);
        if (this.opp2Sprite.material.map !== this.opp2Textures[o2Pose]) {
          this.opp2Sprite.material.map = this.opp2Textures[o2Pose];
          this.opp2Sprite.material.needsUpdate = true;
        }
        const o2Hop = this._applySpriteMotion(this.opp2Sprite, opp2, time);
        this.opp2Sprite.position.set(opp2.x * SX, (opp2.z || 0) * SY + 1.18 + o2Hop, opp2.y * SZ);
        this.opp2Shadow.position.set(opp2.x * SX, 0.03, opp2.y * SZ);
      }

      // Update 3D Ball, Toss Ball, Shadow & Trail
      if (ball.active) {
        this.ballMesh.visible = true;
        this.ballShadow.visible = true;
        this.ballMesh.position.set(ball.x * SX, Math.max(0.24, ball.z * SY + 0.24), ball.y * SZ);
        const speedMag = Math.hypot(ball.vx || 0, ball.vy || 0);
        const stretch = Math.min(1.28, 1 + speedMag * 0.055);
        this.ballMesh.scale.set(1 / Math.sqrt(stretch), 1 / Math.sqrt(stretch), stretch);
        this.ballMesh.rotation.x += speedMag * 0.14;
        this.ballShadow.position.set(ball.x * SX, 0.03, ball.y * SZ);
        const sScale = Math.max(0.45, 1.15 - ball.z * 0.45);
        this.ballShadow.scale.set(sScale, sScale, 1);

        const trailColor =
          ball.shotType === 'smash' ? 0xf97316
          : ball.shotType === 'volley' ? 0x22d3ee
          : ball.shotType === 'drop' ? 0xc084fc
          : ball.quality === 'perfect' ? 0x4ade80
          : ball.shotType === 'slice' ? 0x38bdf8
          : ball.shotType === 'lob' ? 0xfacc15
          : 0xd9f99d;
        for (let i = 0; i < this.trailMeshes.length; i++) {
          const tm = this.trailMeshes[i];
          const tPt = ball.trail[i];
          if (tPt) {
            tm.visible = true;
            tm.position.set(tPt.x * SX, Math.max(0.2, tPt.z * SY + 0.2), tPt.y * SZ);
            const f = (i + 1) / this.trailMeshes.length;
            tm.scale.setScalar(f * (ball.shotType === 'smash' ? 1.15 : 0.92));
            tm.material.color.setHex(trailColor);
            tm.material.opacity = f * (ball.shotType === 'smash' ? 0.72 : 0.58);
          } else {
            tm.visible = false;
          }
        }
      } else {
        this.ballMesh.visible = false;
        this.ballShadow.visible = false;
        this.trailMeshes.forEach((tm) => (tm.visible = false));
      }

      if (mode === 'match' && player.servingPhase === 'meter') {
        const tossH = Math.sin(Math.min(1, player.serveMeter) * Math.PI * 0.92) * 2.2 + 1.35;
        this.tossBallMesh.visible = true;
        this.tossBallMesh.position.set(player.x * SX - 0.42, tossH, player.y * SZ - 0.2);
      } else {
        this.tossBallMesh.visible = false;
      }

      if (targetMarker && targetMarker.active) {
        this.targetRing.visible = true;
        this.targetRing.position.set(targetMarker.x * SX, 0.04, targetMarker.y * SZ);
        const pulse = 0.9 + Math.sin(time * 14) * 0.14;
        this.targetRing.scale.set(pulse, pulse, 1);
        this.targetRing.material.color.setHex(targetMarker.inRange ? 0x4ade80 : 0xfacc15);
      } else {
        this.targetRing.visible = false;
      }

      if (mode === 'drill' && drillTarget) {
        this.drillRing.visible = true;
        this.drillRing.position.set(drillTarget.x * SX, 0.04, drillTarget.y * SZ);
      } else {
        this.drillRing.visible = false;
      }

      // Render 3D Pixel Dust & Spark Particles!
      const pList = particles || [];
      for (let i = 0; i < this.particleMeshes.length; i++) {
        const pm = this.particleMeshes[i];
        const pt = pList[i];
        if (pt && pt.life > 0) {
          pm.visible = true;
          pm.position.set(pt.x * SX, Math.max(0.08, pt.z * SY + 0.08), pt.y * SZ);
          pm.material.color.set(pt.color || '#ffffff');
          pm.material.opacity = Math.max(0, Math.min(1, pt.life / pt.maxLife));
          const sc = (pt.size || 2) * 0.45;
          pm.scale.setScalar(sc);
        } else {
          pm.visible = false;
        }
      }

      // Expanding 3D Court Bounce Ripple Ring!
      if (bounceEffect && bounceEffect.timer > 0) {
        const prog = 1 - bounceEffect.timer / 0.35;
        this.bounceRing.visible = true;
        this.bounceRing.position.set(bounceEffect.x * SX, 0.035, bounceEffect.y * SZ);
        this.bounceRing.scale.setScalar(1 + prog * 2.2);
        this.bounceRing.material.opacity = (1 - prog) * 0.65;
      } else {
        this.bounceRing.visible = false;
      }

      // Expanding 3D Racket-Ball Impact Shockwave Ring!
      if (impactEffect && impactEffect.timer > 0) {
        const maxT = impactEffect.maxTimer || 0.24;
        const prog = 1 - impactEffect.timer / maxT;
        this.impactRing.visible = true;
        this.impactRing.position.set(impactEffect.x * SX, Math.max(0.45, impactEffect.z * SY + 0.28), impactEffect.y * SZ);
        this.impactRing.lookAt(this.camera.position);
        this.impactRing.scale.setScalar(0.8 + prog * 2.8);
        this.impactRing.material.color.set(impactEffect.color || '#4ade80');
        this.impactRing.material.opacity = (1 - prog) * 0.85;
      } else {
        this.impactRing.visible = false;
      }

      // Animate Pixel Crowd cheering!
      const cSpd = crowdExcitement > 0.2 ? 14 : 2.6;
      const cAmp = crowdExcitement > 0.2 ? 0.36 : 0.06;
      for (let i = 0; i < this.crowdSprites.length; i++) {
        const cs = this.crowdSprites[i];
        cs.sprite.position.y = cs.baseY + Math.max(0, Math.sin(time * cSpd + cs.phase)) * cAmp;
      }

      this._updateJumbotron(scoreInfo, time);
      this.renderer.render(this.scene, this.camera);
      this._renderOverlay(state);
    }

    _projectToOverlay(wx, wy, wz) {
      const v = to3D(wx, wy, wz);
      v.project(this.camera);
      return {
        x: (v.x * 0.5 + 0.5) * this.overlayCanvas.width,
        y: (-v.y * 0.5 + 0.5) * this.overlayCanvas.height,
      };
    }

    _renderOverlay(state) {
      const ctx = this.oCtx;
      const W = this.overlayCanvas.width;
      const H = this.overlayCanvas.height;
      ctx.clearRect(0, 0, W, H);

      const { player, popups, banner, mode, phase, greenZone, servingPrompt, aimX } = state;

      // Subtle directional aim arrow when charging or serving with Left/Right held!
      if (Math.abs(aimX || 0) > 0.15 && (player.charging || player.servingPhase === 'meter')) {
        const pFrom = this._projectToOverlay(player.x, player.y - 0.15, 0.05);
        const pTo = this._projectToOverlay(player.x + aimX * 0.65, player.y - 0.85, 0.05);
        ctx.save();
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.78)';
        ctx.lineWidth = 4;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(pFrom.x, pFrom.y);
        ctx.lineTo(pTo.x, pTo.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#4ade80';
        ctx.beginPath();
        ctx.arc(pTo.x, pTo.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Sleek, compact in-match popups (never block the court or ball!)
      for (const pop of popups) {
        const p = this._projectToOverlay(pop.x, pop.y, pop.z + 0.14);
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(0.86, pop.life / 0.25));
        ctx.font = `800 ${pop.big ? 13 : 11}px "Chakra Petch", sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(2,6,23,0.9)';
        ctx.strokeText(pop.text, p.x, p.y);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, p.x, p.y);
        ctx.restore();
      }

      if (mode === 'match' && phase === 'serve_prep' && player.servingPhase === 'meter') {
        this._drawMeter(ctx, player, player.serveMeter, greenZone.min, greenZone.max, 'SERVİS');
      } else if (player.charging) {
        this._drawMeter(ctx, player, player.chargeVal, greenZone.min, greenZone.max, 'GÜÇ');
      }

      if (banner && banner.timer > 0) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(0.92, banner.timer / 0.22));
        const bw = 290, bh = 28;
        const bx = (W - bw) / 2, by = 10;
        ctx.fillStyle = 'rgba(2,6,23,0.82)';
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = banner.color || '#4ade80';
        ctx.lineWidth = 1.8;
        ctx.strokeRect(bx, by, bw, bh);
        ctx.fillStyle = banner.color || '#4ade80';
        ctx.font = '800 13px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(banner.text, W / 2, by + 19);
        ctx.restore();
      }

      // Serve Prompt positioned cleanly near top-center (compact & unobtrusive; orange alert on 2nd serve!)
      if (servingPrompt) {
        const isSecondSrv = servingPrompt.startsWith('2.');
        const promptCol = isSecondSrv ? '#f97316' : '#4ade80';
        const pw = 340, ph = 26;
        const px = (W - pw) / 2, py = 44;
        ctx.fillStyle = 'rgba(2,6,23,0.78)';
        ctx.fillRect(px, py, pw, ph);
        ctx.strokeStyle = promptCol;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(px, py, pw, ph);
        ctx.fillStyle = promptCol;
        ctx.font = '700 12px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(servingPrompt, W / 2, py + 17);
      }
    }

    _drawMeter(ctx, actor, val, gMin, gMax, label) {
      const p = this._projectToOverlay(actor.x, actor.y, 0.25);
      const mx = Math.min(this.overlayCanvas.width - 48, Math.max(36, Math.round(p.x + 56)));
      const my = Math.min(this.overlayCanvas.height - 165, Math.max(76, Math.round(p.y - 110)));
      const mw = 18;
      const mh = 96;

      ctx.fillStyle = '#020617';
      ctx.fillRect(mx - 4, my - 4, mw + 8, mh + 8);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.strokeRect(mx - 4, my - 4, mw + 8, mh + 8);

      const yOf = (v) => my + mh * (1 - v);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(mx, yOf(gMin), mw, mh * gMin);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(mx, yOf(gMax), mw, mh * (gMax - gMin));
      const mid = (gMin + gMax) * 0.5;
      ctx.fillStyle = '#dcfce7';
      ctx.fillRect(mx, yOf(mid + 0.015), mw, mh * 0.03);
      if (gMax < 1) {
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(mx, my, mw, mh * (1 - gMax));
      }

      const cy = Math.round(yOf(Math.max(0, Math.min(1, val))));
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(mx - 6, cy - 3, mw + 12, 6);
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(mx - 6, cy - 3, mw + 12, 6);

      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#020617';
      ctx.strokeText(label, mx + mw / 2, my - 10);
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(label, mx + mw / 2, my - 10);
    }
  }

  CourtSZN.Renderer3D = Renderer3D;
})(window);
