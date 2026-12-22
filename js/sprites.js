// CourtSZN — Mario Tennis 3D Camera + BallSZN Crisp 512x288 Pixel-Art Renderer
(function (global) {
  'use strict';

  const CourtSZN = (global.CourtSZN = global.CourtSZN || {});

  const VIEW_W = 512;
  const VIEW_H = 288;

  // Dynamic 3D Camera (Mario Tennis behind-the-player elevated angle)
  const camera = {
    x: 0,
    y: 2.38,
    z: 1.32,
    lookX: 0,
    lookY: -0.22,
    lookZ: 0.04,
    focal: 345,
  };

  function updateCamera(targetX, zoomFactor = 0, dt = 0.016) {
    const desiredX = Math.max(-0.55, Math.min(0.55, targetX * 0.34));
    const desiredY = 2.38 - zoomFactor * 0.28;
    const desiredZ = 1.32 - zoomFactor * 0.14;
    const k = Math.min(1, dt * 5.5);
    camera.x += (desiredX - camera.x) * k;
    camera.y += (desiredY - camera.y) * k;
    camera.z += (desiredZ - camera.z) * k;
    camera.lookX = camera.x * 0.45;
  }

  // True 3D Pinhole Perspective Projection
  // World coords: x in [-1, 1] (singles), y in [-1, 1] (-1 far, +1 near), z >= 0 (up)
  function project(wx, wy, wz = 0) {
    // Forward vector from camera to lookAt
    let fx = camera.lookX - camera.x;
    let fy = camera.lookY - camera.y;
    let fz = camera.lookZ - camera.z;
    const fLen = Math.hypot(fx, fy, fz) || 1;
    fx /= fLen;
    fy /= fLen;
    fz /= fLen;

    // Right vector pointing toward +X on screen when looking from +Y toward -Y
    let rx = -fy;
    let ry = fx;
    const rLen = Math.hypot(rx, ry) || 1;
    rx /= rLen;
    ry /= rLen;

    // Camera Up = cross(forward, right) -> points toward +Z
    const ux = -fz * ry;
    const uy = fz * rx;
    const uz = fx * ry - fy * rx;

    const dx = wx - camera.x;
    const dy = wy - camera.y;
    const dz = wz - camera.z;

    const camRight = dx * rx + dy * ry;
    const camUp = dx * ux + dy * uy + dz * uz;
    const camDepth = Math.max(0.25, dx * fx + dy * fy + dz * fz);

    const scale = camera.focal / camDepth;
    const sx = VIEW_W * 0.5 + camRight * scale;
    const sy = VIEW_H * 0.47 - camUp * scale;
    return { x: sx, y: sy, scale: scale / 145, depth: camDepth };
  }

  function poly3D(ctx, pts, fill, stroke = null, lineW = 1) {
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const p = project(pts[i][0], pts[i][1], pts[i][2]);
      if (i === 0) ctx.moveTo(Math.round(p.x), Math.round(p.y));
      else ctx.lineTo(Math.round(p.x), Math.round(p.y));
    }
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineW;
      ctx.stroke();
    }
  }

  function line3D(ctx, x1, y1, z1, x2, y2, z2, color, width = 1.5) {
    const p1 = project(x1, y1, z1);
    const p2 = project(x2, y2, z2);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(Math.round(p1.x) + 0.5, Math.round(p1.y) + 0.5);
    ctx.lineTo(Math.round(p2.x) + 0.5, Math.round(p2.y) + 0.5);
    ctx.stroke();
  }

  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
  }

  function shadeColor(hex, percent) {
    const num = parseInt(hex.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.max(0, Math.min(255, (num >> 16) + amt));
    const G = Math.max(0, Math.min(255, ((num >> 8) & 0x00ff) + amt));
    const B = Math.max(0, Math.min(255, (num & 0x0000ff) + amt));
    return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
  }

  function drawCourtEnvironment(ctx, surface, time, crowdExcitement, scoreInfo) {
    // 1. Crisp Banded Pixel Sky
    const skyBands = 6;
    for (let i = 0; i < skyBands; i++) {
      const f = i / (skyBands - 1);
      ctx.fillStyle = lerpColor(surface.skyTop, surface.skyBottom, f);
      ctx.fillRect(0, Math.floor((i * 98) / skyBands), VIEW_W, Math.ceil(98 / skyBands) + 1);
    }

    // Distant Pixel Sun / Stadium Floodlights in Sky
    if (surface.id === 'street') {
      px(ctx, 232, 16, 48, 28, '#f59e0b');
      px(ctx, 238, 12, 36, 36, '#fde68a');
      // Distant pixel skyline
      const bldgs = [
        [10, 32, 32, 46], [48, 22, 26, 56], [82, 38, 34, 40], [124, 28, 28, 50],
        [360, 26, 30, 52], [398, 36, 26, 42], [430, 20, 34, 58], [472, 34, 32, 44],
      ];
      bldgs.forEach(([bx, by, bw, bh]) => {
        px(ctx, bx, by, bw, bh, '#1b1730');
        for (let wy = by + 5; wy < by + bh - 8; wy += 7) {
          for (let wx = bx + 4; wx < bx + bw - 5; wx += 6) {
            if ((wx + wy) % 3 !== 0) px(ctx, wx, wy, 2, 3, '#fbbf24');
          }
        }
      });
    } else if (surface.id === 'hard' || surface.id === 'grass') {
      // 3D Floodlight Towers at far stadium corners
      drawFloodlightTower(ctx, -2.15, -1.95, surface.id === 'grass' ? '#fef08a' : '#bae6fd');
      drawFloodlightTower(ctx, 2.15, -1.95, surface.id === 'grass' ? '#fef08a' : '#bae6fd');
    } else if (surface.id === 'clay') {
      // Pixel clouds
      const drift = Math.floor((time * 6) % (VIEW_W + 80));
      px(ctx, drift - 40, 14, 38, 7, 'rgba(255,255,255,0.28)');
      px(ctx, drift - 32, 10, 22, 5, 'rgba(255,255,255,0.28)');
      px(ctx, ((drift + 240) % (VIEW_W + 80)) - 40, 24, 44, 7, 'rgba(255,255,255,0.22)');
    }

    // 2. Full 3D Enclosed Ground Surround Slab
    const outerCol = surface.outerColor;
    const outerDark = shadeColor(outerCol, -16);
    poly3D(ctx, [[-2.4, -1.85, 0], [2.4, -1.85, 0], [2.8, 2.2, 0], [-2.8, 2.2, 0]], outerCol);

    // 3D Surround Depth Stripes / Floor Tiles
    for (let gy = -1.6; gy < 1.6; gy += 0.4) {
      poly3D(
        ctx,
        [[-2.2, gy, 0], [2.2, gy, 0], [2.2, gy + 0.2, 0], [-2.2, gy + 0.2, 0]],
        'rgba(0,0,0,0.06)'
      );
    }

    // 3. 3D Enclosed Stadium Bowl (Back Wall + Angled Left & Right Stands!)
    draw3DStadiumBowl(ctx, surface, time, crowdExcitement, scoreInfo);

    // 4. 3D Court Surface (Doubles & Singles)
    poly3D(ctx, [[-1.22, -1.0, 0], [1.22, -1.0, 0], [1.22, 1.0, 0], [-1.22, 1.0, 0]], surface.courtColor);
    poly3D(ctx, [[-1.0, -1.0, 0], [1.0, -1.0, 0], [1.0, 1.0, 0], [-1.0, 1.0, 0]], surface.courtInner);

    // Surface-specific 3D perspective patterns
    if (surface.id === 'grass') {
      for (let y = -1.0; y < 1.0; y += 0.25) {
        poly3D(ctx, [[-1.22, y, 0], [1.22, y, 0], [1.22, y + 0.125, 0], [-1.22, y + 0.125, 0]], 'rgba(255,255,255,0.07)');
      }
    } else if (surface.id === 'clay') {
      // Subtle clay baseline wear
      poly3D(ctx, [[-0.55, 0.85, 0], [0.55, 0.85, 0], [0.55, 1.04, 0], [-0.55, 1.04, 0]], 'rgba(255,220,185,0.12)');
      poly3D(ctx, [[-0.55, -1.04, 0], [0.55, -1.04, 0], [0.55, -0.85, 0], [-0.55, -0.85, 0]], 'rgba(255,220,185,0.10)');
    } else if (surface.id === 'street') {
      // Concrete seam lines
      line3D(ctx, -1.22, -0.5, 0, 1.22, -0.5, 0, 'rgba(15,23,42,0.18)', 1);
      line3D(ctx, -1.22, 0.5, 0, 1.22, 0.5, 0, 'rgba(15,23,42,0.18)', 1);
    }

    // Cast shadow from far wall onto outer floor
    poly3D(ctx, [[-2.0, -1.65, 0], [2.0, -1.65, 0], [2.0, -1.45, 0], [-2.0, -1.45, 0]], 'rgba(0,0,0,0.22)');

    // 5. Crisp 3D White Court Lines
    const lc = surface.lineColor;
    line3D(ctx, -1.22, -1.0, 0, 1.22, -1.0, 0, lc, 1.5);
    line3D(ctx, -1.22, 1.0, 0, 1.22, 1.0, 0, lc, 2.2);
    line3D(ctx, -1.22, -1.0, 0, -1.22, 1.0, 0, lc, 1.8);
    line3D(ctx, 1.22, -1.0, 0, 1.22, 1.0, 0, lc, 1.8);

    line3D(ctx, -1.0, -1.0, 0, -1.0, 1.0, 0, lc, 1.8);
    line3D(ctx, 1.0, -1.0, 0, 1.0, 1.0, 0, lc, 1.8);

    line3D(ctx, -1.0, -0.52, 0, 1.0, -0.52, 0, lc, 1.5);
    line3D(ctx, -1.0, 0.52, 0, 1.0, 0.52, 0, lc, 1.8);
    line3D(ctx, 0, -0.52, 0, 0, 0.52, 0, lc, 1.6);

    line3D(ctx, 0, -1.0, 0, 0, -0.92, 0, lc, 1.5);
    line3D(ctx, 0, 1.0, 0, 0, 0.92, 0, lc, 2.0);

    // 6. 3D Sideline Props (Umpire Chair on Left, Player Benches on Right)
    draw3DUmpireChair(ctx);
    draw3DBench(ctx, 1.62, -0.18);
    draw3DBench(ctx, 1.62, 0.22);
  }

  function drawFloodlightTower(ctx, wx, wy, glowColor) {
    const base = project(wx, wy, 0);
    const top = project(wx, wy, 1.55);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.lineTo(top.x, top.y);
    ctx.stroke();

    // Light bank head
    px(ctx, top.x - 10, top.y - 6, 20, 8, '#0f172a');
    for (let i = -7; i <= 5; i += 4) {
      px(ctx, top.x + i, top.y - 4, 3, 4, glowColor);
    }
  }

  function draw3DStadiumBowl(ctx, surface, time, excitement, scoreInfo) {
    const isStreet = surface.id === 'street';
    const isClay = surface.id === 'clay';
    const isGrass = surface.id === 'grass';

    const wallCol = isStreet ? '#334155' : isClay ? '#166534' : isGrass ? '#14532d' : '#1e3a5f';
    const wallTop = shadeColor(wallCol, 18);
    const trimCol = isStreet ? '#f97316' : isClay ? '#facc15' : isGrass ? '#facc15' : '#38bdf8';

    // 3D Back Perimeter Wall (y = -1.65, height 0 -> 0.34)
    poly3D(ctx, [[-2.05, -1.65, 0], [2.05, -1.65, 0], [2.05, -1.65, 0.34], [-2.05, -1.65, 0.34]], wallCol, '#090d1a', 1);
    // Wall top cap ledge (gives real 3D thickness!)
    poly3D(ctx, [[-2.05, -1.65, 0.34], [2.05, -1.65, 0.34], [2.05, -1.78, 0.34], [-2.05, -1.78, 0.34]], wallTop);
    line3D(ctx, -2.05, -1.65, 0.34, 2.05, -1.65, 0.34, trimCol, 1.5);

    // 3D Left & Right Angled Side Walls (true Mario Tennis 3D court enclosure!)
    poly3D(ctx, [[-2.05, -1.65, 0], [-2.05, 1.35, 0], [-2.05, 1.35, 0.30], [-2.05, -1.65, 0.34]], shadeColor(wallCol, -12), '#090d1a', 1);
    poly3D(ctx, [[2.05, -1.65, 0], [2.05, 1.35, 0], [2.05, 1.35, 0.30], [2.05, -1.65, 0.34]], shadeColor(wallCol, -18), '#090d1a', 1);
    line3D(ctx, -2.05, -1.65, 0.34, -2.05, 1.35, 0.30, trimCol, 1.5);
    line3D(ctx, 2.05, -1.65, 0.34, 2.05, 1.35, 0.30, trimCol, 1.5);

    // 3D Back Tiered Stands & Animated Pixel Crowd (for Clay, Hard, Grass)
    if (!isStreet) {
      const tiers = isClay ? 2 : 4;
      for (let t = 0; t < tiers; t++) {
        const yF = -1.78 - t * 0.22;
        const yB = yF - 0.22;
        const z0 = 0.34 + t * 0.14;
        const z1 = z0 + 0.14;
        poly3D(ctx, [[-2.2, yF, z0], [2.2, yF, z0], [2.2, yF, z1], [-2.2, yF, z1]], t % 2 === 0 ? '#111827' : '#1e293b');
        poly3D(ctx, [[-2.2, yF, z1], [2.2, yF, z1], [2.2, yB, z1], [-2.2, yB, z1]], '#0f172a');

        // 3D Crowd Spectators sitting along this tier!
        draw3DCrowdRow(ctx, -1.95, 1.95, yF - 0.08, z1, time, excitement, t);
      }

      // 3D Left & Right Side Bleachers!
      for (let t = 0; t < 2; t++) {
        const xL = -2.14 - t * 0.22;
        const xR = 2.14 + t * 0.22;
        const z0 = 0.32 + t * 0.14;
        poly3D(ctx, [[xL, -1.65, z0], [xL, 1.2, z0], [xL - 0.22, 1.2, z0 + 0.14], [xL - 0.22, -1.65, z0 + 0.14]], '#111827');
        poly3D(ctx, [[xR, -1.65, z0], [xR, 1.2, z0], [xR + 0.22, 1.2, z0 + 0.14], [xR + 0.22, -1.65, z0 + 0.14]], '#111827');
      }
    } else {
      // Street chain-link fence rising above back wall
      for (let x = -2.0; x <= 2.0; x += 0.16) {
        line3D(ctx, x, -1.65, 0.34, x, -1.65, 0.72, 'rgba(203,213,225,0.28)', 1);
      }
      line3D(ctx, -2.05, -1.65, 0.72, 2.05, -1.65, 0.72, '#94a3b8', 1.5);
    }

    // 3D Center Scoreboard Tower on Back Wall (flashes ACE! / WINNER! on big plays!)
    const sbL = project(-0.66, -1.64, 0.70);
    const sbR = project(0.66, -1.64, 0.35);
    const sbW = Math.max(96, Math.round(sbR.x - sbL.x));
    const sbH = Math.max(25, Math.round(sbR.y - sbL.y));
    const flashBig = scoreInfo && scoreInfo.ledFlash && Math.floor(time * 8) % 2 === 0;
    px(ctx, sbL.x - 2, sbL.y - 2, sbW + 4, sbH + 4, '#020617');
    px(ctx, sbL.x, sbL.y, sbW, sbH, flashBig ? '#14532d' : '#0f172a');
    ctx.strokeStyle = flashBig ? '#4ade80' : trimCol;
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(sbL.x) + 0.5, Math.round(sbL.y) + 0.5, sbW - 1, sbH - 1);

    ctx.fillStyle = flashBig ? '#4ade80' : trimCol;
    ctx.font = 'bold 7px monospace';
    ctx.textAlign = 'center';
    const topTxt = scoreInfo && scoreInfo.ledFlash ? scoreInfo.ledFlash : isGrass ? 'GRAND SLAM' : isClay ? 'PARIS CLAY' : isStreet ? 'STREET COURT' : 'MATCHPOINT PRO';
    ctx.fillText(topTxt, sbL.x + sbW / 2, sbL.y + 9);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 9px monospace';
    const sc = scoreInfo ? `${scoreInfo.pGames}-${scoreInfo.oGames} (${scoreInfo.pPts}:${scoreInfo.oPts})` : '0-0 (0:0)';
    ctx.fillText(sc, sbL.x + sbW / 2, sbL.y + 20);
  }

  function draw3DCrowdRow(ctx, xStart, xEnd, wy, wz, time, excitement, rowIdx) {
    const shirts = ['#ef4444', '#3b82f6', '#facc15', '#22c55e', '#f8fafc', '#f97316', '#a855f7', '#38bdf8'];
    const skins = ['#f7d1b0', '#e5b288', '#c68652', '#8d5524'];
    let i = 0;
    for (let x = xStart; x <= xEnd; x += 0.14) {
      i++;
      if ((i + rowIdx * 3) % 7 === 0) continue;
      if (Math.abs(x) < 0.65 && rowIdx < 2) continue; // Keep clear behind scoreboard
      const p = project(x, wy, wz);
      const speed = excitement > 0.2 ? 14 : 2.5;
      const bob = Math.sin(time * speed + i * 1.7 + rowIdx) > 0.35 ? (excitement > 0.2 ? -3 : -1) : 0;
      const idx = i * 13 + rowIdx * 29;
      px(ctx, p.x - 2, p.y - 4 + bob, 5, 4, shirts[idx % shirts.length]);
      px(ctx, p.x - 1, p.y - 7 + bob, 3, 3, skins[idx % skins.length]);
    }
  }

  function draw3DUmpireChair(ctx) {
    const b = project(-1.55, 0, 0);
    const t = project(-1.55, 0, 0.42);
    // Shadow
    poly3D(ctx, [[-1.65, -0.06, 0], [-1.35, -0.06, 0], [-1.35, 0.08, 0], [-1.65, 0.08, 0]], 'rgba(0,0,0,0.28)');
    // Legs
    line3D(ctx, -1.62, -0.05, 0, -1.58, -0.03, 0.34, '#cbd5e1', 1.5);
    line3D(ctx, -1.48, -0.05, 0, -1.52, -0.03, 0.34, '#cbd5e1', 1.5);
    line3D(ctx, -1.62, 0.06, 0, -1.58, 0.03, 0.34, '#94a3b8', 1.5);
    line3D(ctx, -1.48, 0.06, 0, -1.52, 0.03, 0.34, '#94a3b8', 1.5);
    // Seat & Umpire
    px(ctx, t.x - 5, t.y + 4, 10, 6, '#1e293b');
    px(ctx, t.x - 3, t.y - 2, 6, 6, '#f8fafc');
    px(ctx, t.x - 2, t.y - 6, 4, 4, '#f7d1b0');
    px(ctx, t.x - 3, t.y - 7, 6, 2, '#0f172a');
  }

  function draw3DBench(ctx, wx, wy) {
    poly3D(ctx, [[wx - 0.08, wy - 0.12, 0.08], [wx + 0.08, wy - 0.12, 0.08], [wx + 0.08, wy + 0.12, 0.08], [wx - 0.08, wy + 0.12, 0.08]], '#475569', '#090d1a', 1);
    line3D(ctx, wx - 0.06, wy - 0.1, 0, wx - 0.06, wy - 0.1, 0.08, '#94a3b8', 1.5);
    line3D(ctx, wx - 0.06, wy + 0.1, 0, wx - 0.06, wy + 0.1, 0.08, '#94a3b8', 1.5);
  }

  function drawNet(ctx) {
    // Ground shadow cast by net
    poly3D(ctx, [[-1.32, -0.02, 0], [1.32, -0.02, 0], [1.32, 0.06, 0], [-1.32, 0.06, 0]], 'rgba(0,0,0,0.28)');

    // 3D Net mesh panel
    poly3D(ctx, [[-1.32, 0, 0], [1.32, 0, 0], [1.32, 0, 0.17], [0, 0, 0.15], [-1.32, 0, 0.17]], 'rgba(15,23,42,0.38)');

    // Crisp pixel mesh
    for (let x = -1.28; x <= 1.28; x += 0.08) {
      const h = 0.15 + Math.abs(x / 1.32) * 0.02;
      line3D(ctx, x, 0, 0, x, 0, h, 'rgba(241,245,249,0.28)', 1);
    }
    for (let z = 0.04; z <= 0.13; z += 0.045) {
      line3D(ctx, -1.32, 0, z, 1.32, 0, z, 'rgba(241,245,249,0.28)', 1);
    }

    // White top tape (3D segmented for subtle center sag)
    line3D(ctx, -1.32, 0, 0.17, 0, 0, 0.15, '#ffffff', 2.4);
    line3D(ctx, 0, 0, 0.15, 1.32, 0, 0.17, '#ffffff', 2.4);
    // Center strap
    line3D(ctx, 0, 0, 0, 0, 0, 0.15, '#e2e8f0', 1.6);

    // 3D Net Posts
    const lp = project(-1.32, 0, 0);
    const lpt = project(-1.32, 0, 0.185);
    const rp = project(1.32, 0, 0);
    const rpt = project(1.32, 0, 0.185);
    px(ctx, lpt.x - 2, lpt.y, 4, lp.y - lpt.y + 1, '#090d1a');
    px(ctx, lpt.x - 1, lpt.y + 1, 2, lp.y - lpt.y - 1, '#cbd5e1');
    px(ctx, rpt.x - 2, rpt.y, 4, rp.y - rpt.y + 1, '#090d1a');
    px(ctx, rpt.x - 1, rpt.y + 1, 2, rp.y - rpt.y - 1, '#cbd5e1');
  }

  // Hand-Crafted BallSZN / Mario Tennis Pixel-Art Player Sprite (1px black outlines + cel shading!)
  function drawPixelPlayer(ctx, actor, isNearPlayer, time) {
    const pos = project(actor.x, actor.y, actor.z || 0);
    const ground = project(actor.x, actor.y, 0);
    const s = Math.max(0.75, pos.scale * 1.16);

    // Ground contact shadow
    ctx.fillStyle = 'rgba(0,0,0,0.40)';
    ctx.beginPath();
    ctx.ellipse(Math.round(ground.x), Math.round(ground.y) + 1, Math.round(10 * s), Math.round(4 * s), 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle outer strike-reach halo + inner player foot ring
    if (isNearPlayer) {
      ctx.strokeStyle = actor.charging ? 'rgba(250,204,21,0.42)' : 'rgba(56,189,248,0.22)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.ellipse(Math.round(ground.x), Math.round(ground.y) + 1, Math.round(32 * s), Math.round(12 * s), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = actor.charging ? '#facc15' : 'rgba(56,189,248,0.72)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(Math.round(ground.x), Math.round(ground.y) + 1, Math.round(13 * s), Math.round(5 * s), 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const moving = Math.hypot(actor.vx || 0, actor.vy || 0) > 0.08;
    const stride = moving ? Math.sin(time * 18) * 3.2 * s : 0;
    const bob = moving ? Math.abs(Math.sin(time * 18)) * 2 * s : Math.sin(time * 4) * 0.7 * s;

    const cx = Math.round(pos.x);
    const fy = Math.round(pos.y - bob);

    const skin = actor.appearance.skin || '#f7d1b0';
    const skinDark = shadeColor(skin, -18);
    const hair = actor.appearance.hair || '#1b1b22';
    const shirt = actor.appearance.shirt || '#3b82f6';
    const shirtDark = shadeColor(shirt, -26);
    const shorts = '#111827';
    const headband = actor.appearance.headband;
    const shoeColor = actor.shoeColor || '#f8fafc';
    const racketColor = actor.racketColor || '#38bdf8';

    // Pixel sprite helper with crisp 1px dark outline
    const box = (ox, oy, w, h, fill) => {
      const rx = Math.round(cx + ox * s);
      const ry = Math.round(fy + oy * s);
      const rw = Math.max(2, Math.round(w * s));
      const rh = Math.max(2, Math.round(h * s));
      px(ctx, rx - 1, ry - 1, rw + 2, rh + 2, '#090d1a');
      px(ctx, rx, ry, rw, rh, fill);
    };

    // Legs, white socks, and sneakers
    box(-5.2, -7.5 + stride * 0.5, 3.6, 5.5, skin);
    box(-5.2, -3.5 + stride * 0.5, 3.6, 2, '#f8fafc');
    box(-6.2, -2 + stride * 0.5, 5.2, 2.5, shoeColor);

    box(1.6, -7.5 - stride * 0.5, 3.6, 5.5, skin);
    box(1.6, -3.5 - stride * 0.5, 3.6, 2, '#f8fafc');
    box(1.0, -2 - stride * 0.5, 5.2, 2.5, shoeColor);

    // Shorts
    box(-6.2, -13, 12.4, 6.2, shorts);

    // Jersey with 2-tone cel shading & chest stripe
    box(-7, -23.5, 14, 11, shirt);
    px(ctx, cx + 2.5 * s, fy - 23 * s, 4 * s, 10 * s, shirtDark);
    px(ctx, cx - 6.5 * s, fy - 19 * s, 13 * s, 2.2 * s, 'rgba(255,255,255,0.28)');

    // Off-arm + wristband
    const swingSide = actor.swingSide || 1;
    const offX = swingSide > 0 ? -9.8 : 6.8;
    box(offX, -22, 3, 7.5, skin);
    px(ctx, cx + offX * s, fy - 16.5 * s, 3 * s, 1.8 * s, headband && headband !== 'none' ? headband : '#ffffff');

    // Head with shading
    box(-5.2, -32.5, 10.4, 9.2, skin);
    px(ctx, cx + 2.5 * s, fy - 32 * s, 2.5 * s, 8.5 * s, skinDark);

    // Hair
    box(-5.8, -35, 11.6, isNearPlayer ? 6.5 : 4.2, hair);

    // Headband
    if (headband && headband !== 'none') {
      box(-5.6, -31.2, 11.2, 2.2, headband);
    }

    // Eyes on far opponent
    if (!isNearPlayer) {
      px(ctx, cx - 2.8 * s, fy - 27.5 * s, 1.8 * s, 1.8 * s, '#090d1a');
      px(ctx, cx + 1.2 * s, fy - 27.5 * s, 1.8 * s, 1.8 * s, '#090d1a');
    }

    // Racket Arm & Pixel Racket with Mario Tennis Swoosh Arc!
    const swingProg = actor.swingTimer > 0 ? 1 - actor.swingTimer / 0.24 : 0;
    let armX = cx + swingSide * 7.2 * s;
    let armY = fy - 18.5 * s;
    let angle = swingSide > 0 ? -0.52 : 0.52;

    if (actor.servingPhase === 'toss' || actor.servingPhase === 'meter') {
      armY -= 7 * s;
      angle = -2.35;
    } else if (actor.charging) {
      angle = swingSide > 0 ? 1.15 : -1.15;
    } else if (actor.swingTimer > 0) {
      const startA = swingSide > 0 ? 1.35 : -1.35;
      const endA = swingSide > 0 ? -1.75 : 1.75;
      angle = startA + (endA - startA) * Math.min(1, swingProg * 1.45);

      ctx.strokeStyle = actor.lastSwingQuality === 'perfect' ? 'rgba(74,222,128,0.92)' : 'rgba(255,255,255,0.62)';
      ctx.lineWidth = Math.max(2, 3 * s);
      ctx.beginPath();
      ctx.arc(cx, fy - 18 * s, 17 * s, startA - 1.2, angle - 1.2, swingSide > 0);
      ctx.stroke();
    }

    // Real Serve Ball Toss Visual above non-racket hand!
    if (isNearPlayer && actor.servingPhase === 'meter') {
      const tossHeight = Math.sin(Math.min(1, actor.serveMeter) * Math.PI * 0.92) * 0.42 + 0.16;
      const tossPos = project(actor.x - 0.05, actor.y, tossHeight);
      ctx.fillStyle = '#090d1a';
      ctx.beginPath();
      ctx.arc(Math.round(tossPos.x), Math.round(tossPos.y), 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#bef264';
      ctx.beginPath();
      ctx.arc(Math.round(tossPos.x), Math.round(tossPos.y), 3.2, 0, Math.PI * 2);
      ctx.fill();
      px(ctx, tossPos.x - 1, tossPos.y - 1, 1.5, 1.5, '#ffffff');
    }

    ctx.save();
    ctx.translate(Math.round(armX), Math.round(armY));
    ctx.rotate(angle);
    // Forearm & Handle
    px(ctx, -1.8 * s, -3 * s, 3.6 * s, 7 * s, '#090d1a');
    px(ctx, -1.2 * s, -2.5 * s, 2.4 * s, 6 * s, skin);
    px(ctx, -1.2 * s, -10.5 * s, 2.4 * s, 8 * s, '#1e293b');
    // Racket Head
    ctx.fillStyle = 'rgba(255,255,255,0.32)';
    ctx.beginPath();
    ctx.ellipse(0, -16 * s, 4.8 * s, 6.2 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#090d1a';
    ctx.lineWidth = Math.max(2.6, 3.2 * s);
    ctx.stroke();
    ctx.strokeStyle = racketColor;
    ctx.lineWidth = Math.max(1.5, 1.8 * s);
    ctx.stroke();
    ctx.restore();
  }

  function drawBallAndEffects(ctx, ball, targetMarker, particles, popups, time) {
    // 1. Mario Tennis Style 3D Ground Target Ring (crystal clear bounce spot!)
    if (targetMarker && targetMarker.active) {
      const mPos = project(targetMarker.x, targetMarker.y, 0);
      const pulse = 0.85 + Math.sin(time * 15) * 0.15;
      const rx = 14 * mPos.scale * pulse;
      const ry = 5.8 * mPos.scale * pulse;

      ctx.fillStyle = targetMarker.inRange ? 'rgba(74, 222, 128, 0.25)' : 'rgba(250, 204, 21, 0.18)';
      ctx.beginPath();
      ctx.ellipse(Math.round(mPos.x), Math.round(mPos.y), rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = targetMarker.inRange ? '#4ade80' : '#facc15';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(Math.round(mPos.x), Math.round(mPos.y), rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Inner pixel crosshair
      px(ctx, mPos.x - 1, mPos.y - 1, 2, 2, targetMarker.inRange ? '#4ade80' : '#facc15');
    }

    // 2. Pixel Particles
    for (const pt of particles) {
      const pPos = project(pt.x, pt.y, pt.z);
      ctx.globalAlpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
      px(ctx, pPos.x - pt.size * 0.5, pPos.y - pt.size * 0.5, pt.size, pt.size, pt.color);
    }
    ctx.globalAlpha = 1;

    // 3. Mario Tennis Colored Spin Trail (Green = Perfect, Cyan = Slice, Gold = Lob, Lime = Topspin)
    if (ball.active && ball.trail.length > 1) {
      for (let i = 0; i < ball.trail.length; i++) {
        const tPt = ball.trail[i];
        const p = project(tPt.x, tPt.y, tPt.z);
        const f = (i + 1) / ball.trail.length;
        ctx.fillStyle =
          ball.quality === 'perfect'
            ? `rgba(74, 222, 128, ${f * 0.72})`
            : ball.shotType === 'slice'
            ? `rgba(56, 189, 248, ${f * 0.62})`
            : ball.shotType === 'lob'
            ? `rgba(250, 204, 21, ${f * 0.62})`
            : `rgba(217, 249, 157, ${f * 0.55})`;
        const rad = Math.max(1.4, 3.6 * p.scale * f);
        ctx.beginPath();
        ctx.arc(Math.round(p.x), Math.round(p.y), rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4. Crisp 3D Ball & Ground Shadow
    if (ball.active) {
      const shadow = project(ball.x, ball.y, 0);
      const bPos = project(ball.x, ball.y, ball.z);
      const shrink = Math.max(0.4, 1 - ball.z * 0.5);

      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.beginPath();
      ctx.ellipse(Math.round(shadow.x), Math.round(shadow.y), 4.5 * shadow.scale * shrink, 2 * shadow.scale * shrink, 0, 0, Math.PI * 2);
      ctx.fill();

      const r = Math.max(2.6, 4.2 * bPos.scale);
      if (ball.quality === 'perfect') {
        ctx.fillStyle = 'rgba(74, 222, 128, 0.45)';
        ctx.beginPath();
        ctx.arc(Math.round(bPos.x), Math.round(bPos.y), r + 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#090d1a';
      ctx.beginPath();
      ctx.arc(Math.round(bPos.x), Math.round(bPos.y), r + 1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#bef264';
      ctx.beginPath();
      ctx.arc(Math.round(bPos.x), Math.round(bPos.y), r, 0, Math.PI * 2);
      ctx.fill();

      px(ctx, bPos.x - r * 0.4, bPos.y - r * 0.4, 1.5, 1.5, '#ffffff');
    }

    // 5. Crisp Pixel Popups
    for (const pop of popups) {
      const pPos = project(pop.x, pop.y, pop.z);
      const alpha = Math.min(1, pop.life / 0.35);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.font = `bold ${pop.big ? 11 : 8}px monospace`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#020617';
      ctx.fillText(pop.text, Math.round(pPos.x) + 1, Math.round(pPos.y) + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, Math.round(pPos.x), Math.round(pPos.y));
      ctx.restore();
    }
  }

  function drawTimingMeter(ctx, actor, meterValue, greenMin, greenMax, label) {
    const pos = project(actor.x, actor.y, 0);
    const mx = Math.min(VIEW_W - 24, Math.max(18, Math.round(pos.x + 24)));
    const my = Math.max(38, Math.round(pos.y - 58));
    const mw = 9;
    const mh = 46;

    px(ctx, mx - 2, my - 2, mw + 4, mh + 4, '#020617');
    px(ctx, mx - 1, my - 1, mw + 2, mh + 2, '#64748b');
    px(ctx, mx, my, mw, mh, '#0f172a');

    const yOf = (v) => my + mh * (1 - v);
    px(ctx, mx, yOf(greenMin), mw, mh * greenMin, '#d97706');
    px(ctx, mx, yOf(greenMax), mw, mh * (greenMax - greenMin), '#22c55e');
    const gMid = (greenMin + greenMax) * 0.5;
    px(ctx, mx, yOf(gMid + 0.018), mw, mh * 0.036, '#dcfce7');
    if (greenMax < 1.0) {
      px(ctx, mx, my, mw, mh * (1 - greenMax), '#ef4444');
    }

    const cy = Math.round(yOf(Math.max(0, Math.min(1, meterValue))));
    px(ctx, mx - 3, cy - 1, mw + 6, 3, '#ffffff');
    px(ctx, mx - 2, cy, mw + 4, 1, '#020617');

    if (label) {
      ctx.font = 'bold 7px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#020617';
      ctx.fillText(label, mx + mw / 2 + 1, my - 4);
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(label, mx + mw / 2, my - 5);
    }
  }

  function drawDrillTarget(ctx, target, time) {
    if (!target) return;
    const p = project(target.x, target.y, 0);
    const pulse = 1 + Math.sin(time * 8) * 0.08;
    const rx = target.radius * 125 * p.scale * pulse;
    const ry = target.radius * 46 * p.scale * pulse;

    ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function lerpColor(a, b, t) {
    const ah = parseInt(a.replace('#', ''), 16);
    const bh = parseInt(b.replace('#', ''), 16);
    const ar = (ah >> 16) & 255, ag = (ah >> 8) & 255, ab = ah & 255;
    const br = (bh >> 16) & 255, bg = (bh >> 8) & 255, bb = bh & 255;
    const rr = Math.round(ar + (br - ar) * t);
    const rg = Math.round(ag + (bg - ag) * t);
    const rb = Math.round(ab + (bb - ab) * t);
    return `rgb(${rr},${rg},${rb})`;
  }

  function renderPortrait(canvas, appearance, racketColor) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);

    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#1e3a5f');
    g.addColorStop(1, '#0b1224');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const u = Math.floor(w / 16);
    const rect = (gx, gy, gw, gh, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(gx * u, gy * u, gw * u, gh * u);
    };

    const skin = appearance.skin || '#f7d1b0';
    const hair = appearance.hair || '#1b1b22';
    const shirt = appearance.shirt || '#3b82f6';
    const headband = appearance.headband;

    if (racketColor) {
      rect(11, 3, 4, 5, '#090d1a');
      rect(12, 4, 2, 3, racketColor);
      rect(12, 8, 2, 5, '#475569');
    }

    rect(2, 11, 12, 5, '#090d1a');
    rect(3, 12, 10, 4, shirt);
    rect(5, 12, 6, 1, 'rgba(255,255,255,0.35)');
    rect(6, 9, 4, 3, skin);
    rect(3, 2, 10, 8, '#090d1a');
    rect(4, 3, 8, 7, skin);
    rect(3, 1, 10, 3, hair);
    rect(3, 3, 1, 3, hair);
    rect(12, 3, 1, 3, hair);
    if (appearance.gender === 'female') {
      rect(12, 4, 2, 4, hair);
      rect(13, 7, 2, 3, hair);
    }
    if (headband && headband !== 'none') {
      rect(4, 4, 8, 1, headband);
    }
    rect(5, 6, 2, 1, '#090d1a');
    rect(9, 6, 2, 1, '#090d1a');
    rect(7, 8, 2, 1, '#7c2d12');
  }

  // Clean TV Broadcast Announcement Banner (never overlaps opponent head!)
  function drawBroadcastBanner(ctx, banner) {
    if (!banner || banner.timer <= 0) return;
    const alpha = Math.min(1, banner.timer / 0.25);
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    const bw = 224;
    const bh = 22;
    const bx = Math.round((VIEW_W - bw) / 2);
    const by = 8;
    px(ctx, bx - 2, by - 2, bw + 4, bh + 4, '#020617');
    px(ctx, bx, by, bw, bh, '#0f172a');
    ctx.strokeStyle = banner.color || '#4ade80';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
    ctx.fillStyle = banner.color || '#4ade80';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(banner.text, VIEW_W / 2, by + 14);
    ctx.restore();
  }

  CourtSZN.sprites = {
    VIEW_W,
    VIEW_H,
    updateCamera,
    project,
    drawCourtEnvironment,
    drawNet,
    drawPixelPlayer,
    drawBallAndEffects,
    drawTimingMeter,
    drawDrillTarget,
    drawBroadcastBanner,
    renderPortrait,
  };
})(window);
