// CourtSZN — 2.5D Tennis Physics, BallSZN Timing Meter, AI, Scoring, Grade & Drill Engine
(function (global) {
  'use strict';

  const CourtSZN = (global.CourtSZN = global.CourtSZN || {});

  const NET_HEIGHT = 0.155;
  const POINTS_LABEL = ['0', '15', '30', '40', 'AD'];

  const GRADE_TABLE = [
    { min: 0, label: 'F', mult: 0.7, color: '#ef4444' },
    { min: 22, label: 'D', mult: 0.85, color: '#f97316' },
    { min: 38, label: 'C', mult: 1.0, color: '#facc15' },
    { min: 52, label: 'C+', mult: 1.1, color: '#facc15' },
    { min: 64, label: 'B-', mult: 1.2, color: '#38bdf8' },
    { min: 74, label: 'B', mult: 1.35, color: '#38bdf8' },
    { min: 84, label: 'B+', mult: 1.5, color: '#60a5fa' },
    { min: 92, label: 'A-', mult: 1.65, color: '#4ade80' },
    { min: 100, label: 'A', mult: 1.8, color: '#22c55e' },
    { min: 112, label: 'A+', mult: 2.0, color: '#a855f7' },
  ];

  function getGradeInfo(score) {
    let cur = GRADE_TABLE[0];
    for (const g of GRADE_TABLE) {
      if (score >= g.min) cur = g;
    }
    return cur;
  }

  function pickRand(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  class TennisEngine {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.overlayCanvas = document.getElementById('game-overlay-canvas');
      this.use3D = typeof THREE !== 'undefined' && !!CourtSZN.Renderer3D && !!this.overlayCanvas;
      if (this.use3D) {
        this.renderer3d = new CourtSZN.Renderer3D(canvas, this.overlayCanvas);
      } else {
        this.ctx = canvas.getContext('2d');
        this.ctx.imageSmoothingEnabled = false;
      }
      this.callbacks = callbacks || {};
      this.analog = { x: 0, y: 0 };

      this.running = false;
      this.paused = false;
      this.rafId = null;
      this.lastTime = 0;
      this.elapsed = 0;
      this.hitStop = 0;
      this.shakeTime = 0;
      this.shakeMag = 0;
      this.crowdExcitement = 0;

      // Input state (Keyboard + Touch)
      this.keys = {
        up: false,
        down: false,
        left: false,
        right: false,
        topspin: false,
        slice: false,
        lob: false,
      };
      this.prevShotPressed = false;
      this.activeShotButton = null;

      this._bindKeys();
    }

    _bindKeys() {
      this._onKeyDown = (e) => {
        if (!this.running) return;
        const code = e.code;
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
          e.preventDefault();
        }
        if (code === 'Escape' || code === 'KeyP') {
          this.togglePause();
          return;
        }
        if (code === 'KeyW' || code === 'ArrowUp') this.keys.up = true;
        if (code === 'KeyS' || code === 'ArrowDown') this.keys.down = true;
        if (code === 'KeyA' || code === 'ArrowLeft') this.keys.left = true;
        if (code === 'KeyD' || code === 'ArrowRight') this.keys.right = true;
        if (code === 'Space' || code === 'KeyJ') this._handleShotPress('topspin');
        if (code === 'KeyK') this._handleShotPress('slice');
        if (code === 'KeyL') this._handleShotPress('lob');
      };

      this._onKeyUp = (e) => {
        const code = e.code;
        if (code === 'KeyW' || code === 'ArrowUp') this.keys.up = false;
        if (code === 'KeyS' || code === 'ArrowDown') this.keys.down = false;
        if (code === 'KeyA' || code === 'ArrowLeft') this.keys.left = false;
        if (code === 'KeyD' || code === 'ArrowRight') this.keys.right = false;
        if (code === 'Space' || code === 'KeyJ') this._handleShotRelease('topspin');
        if (code === 'KeyK') this._handleShotRelease('slice');
        if (code === 'KeyL') this._handleShotRelease('lob');
      };

      window.addEventListener('keydown', this._onKeyDown);
      window.addEventListener('keyup', this._onKeyUp);
    }

    setVirtualInput(name, pressed) {
      if (!this.running) return;
      if (['up', 'down', 'left', 'right'].includes(name)) {
        this.keys[name] = pressed;
      } else if (['topspin', 'slice', 'lob'].includes(name)) {
        if (pressed) this._handleShotPress(name);
        else this._handleShotRelease(name);
      }
    }

    setAnalogInput(ax, ay) {
      this.analog.x = Math.max(-1, Math.min(1, ax));
      this.analog.y = Math.max(-1, Math.min(1, ay));
    }

    setCameraMode(mode, announce = false) {
      this.cameraMode = mode || 'tv';
      if (this.renderer3d && this.renderer3d.setCameraMode) {
        this.renderer3d.setCameraMode(this.cameraMode);
      }
      if (announce && this.running) {
        const labels = { tv: 'TV YAYINI', behind: 'ARKADAN', top: 'ÜSTTEN' };
        this._showBanner(`📷 KAMERA: ${labels[this.cameraMode] || 'TV YAYINI'}`, '#38bdf8', 1.0);
      }
    }

    setRunAssist(mode) {
      this.runAssist = mode === 'high' ? 'high' : 'normal';
    }

    startMatch(config) {
      // config: { mode: 'match'|'drill', player, rival, surfaceId, gamesToWin, isTournament, tournamentRound }
      this.config = config;
      this.mode = config.mode || 'match';
      this.isDoubles = !!config.isDoubles && this.mode === 'match';
      this.surface = CourtSZN.data.SURFACES[config.surfaceId] || CourtSZN.data.SURFACES.hard;
      this.gamesToWin = config.gamesToWin || 3;
      this.setsToWin = config.setsToWin || 1;
      this.difficulty = config.difficulty || 'normal'; // 'easy' | 'normal' | 'hard' | 'legend'
      const diffMap = {
        easy: { speed: 0.68, react: 1.80, error: 1.95, power: 1.22 },
        normal: { speed: 0.84, react: 1.25, error: 1.30, power: 1.08 },
        hard: { speed: 0.96, react: 0.92, error: 0.92, power: 0.96 },
        legend: { speed: 1.07, react: 0.72, error: 0.68, power: 0.88 },
      };
      this.diffMult = diffMap[this.difficulty] || diffMap.normal;

      this.player = {
        name: config.player.name,
        stats: config.player.stats,
        ovr: config.player.ovr,
        appearance: config.player.appearance,
        racketColor: config.player.racketColor || '#38bdf8',
        shoeColor: config.player.shoeColor || '#f8fafc',
        x: 0.35,
        y: 1.04,
        z: 0,
        vx: 0,
        vy: 0,
        stamina: 100,
        swingTimer: 0,
        swingSide: 1,
        charging: false,
        chargeVal: 0,
        chargeDir: 1,
        chargeShot: 'topspin',
        lastSwingQuality: 'good',
        servingPhase: null, // 'ready' | 'meter' | null
        serveMeter: 0,
        serveDir: 1,
      };

      const rival = config.rival || CourtSZN.data.RIVALS[0];
      this.rival = rival;
      // Classify AI Tennis Playstyle Personality from rival's real style & stats!
      const stTxt = ((rival.style || '') + ' ' + (rival.name || '')).toLowerCase();
      let aiStyle = 'all_court';
      if (stTxt.includes('vole') || stTxt.includes('maestro') || (rival.stats && rival.stats.volley >= rival.stats.power + 3)) {
        aiStyle = 'serve_volley';
      } else if (stTxt.includes('toprak') || stTxt.includes('topspin')) {
        aiStyle = 'clay_grinder';
      } else if (stTxt.includes('roket') || stTxt.includes('ace') || stTxt.includes('bomba') || (rival.stats && rival.stats.serve >= rival.stats.control + 4)) {
        aiStyle = 'big_server';
      } else if (stTxt.includes('drop') || stTxt.includes('şovmen') || stTxt.includes('sanatçı')) {
        aiStyle = 'drop_artist';
      } else if (stTxt.includes('savunma') || stTxt.includes('duvar') || stTxt.includes('kontra')) {
        aiStyle = 'counterpuncher';
      }
      this.opponent = {
        name: rival.name,
        stats: rival.stats,
        ovr: rival.ovr,
        aiStyle,
        appearance: {
          gender: rival.gender || 'male',
          skin: rival.skin,
          hair: rival.hair,
          shirt: rival.shirt,
          headband: rival.headband,
        },
        racketColor: rival.racket || '#ef4444',
        shoeColor: '#e2e8f0',
        x: -0.35,
        y: -1.04,
        z: 0,
        vx: 0,
        vy: 0,
        stamina: 100,
        swingTimer: 0,
        swingSide: 1,
        charging: false,
        lastSwingQuality: 'good',
        aiReactionTimer: 0,
        aiTargetX: 0,
        aiTargetY: -0.95,
      };

      // 2v2 Doubles AI Partner & 2nd Opponent (matches player's OVR & gender tour accurately!)
      if (this.isDoubles) {
        const pGender = (this.player.appearance && this.player.appearance.gender) || 'male';
        const pTour = CourtSZN.data.getTourRivals ? CourtSZN.data.getTourRivals(pGender) : CourtSZN.data.RIVALS;
        const oTour = CourtSZN.data.getTourRivals ? CourtSZN.data.getTourRivals(rival.gender || 'male') : CourtSZN.data.RIVALS;
        const pSorted = [...pTour].filter((r) => r.id !== rival.id).sort((a, b) => Math.abs(a.ovr - this.player.ovr) - Math.abs(b.ovr - this.player.ovr));
        const oSorted = [...oTour].filter((r) => r.id !== rival.id).sort((a, b) => Math.abs(a.ovr - rival.ovr) - Math.abs(b.ovr - rival.ovr));
        const p2Cfg = config.partner || pSorted[0] || pTour[pTour.length - 1];
        const o2Cfg = config.rival2 || oSorted[0] || oTour[0];
        this.partner = {
          name: p2Cfg.name,
          stats: p2Cfg.stats,
          ovr: p2Cfg.ovr,
          appearance: {
            gender: p2Cfg.gender || 'male',
            skin: p2Cfg.skin,
            hair: p2Cfg.hair,
            shirt: this.player.appearance.shirt, // Matching team jersey!
            headband: p2Cfg.headband,
          },
          racketColor: p2Cfg.racket || '#38bdf8',
          shoeColor: '#f8fafc',
          x: -0.58,
          y: 0.42,
          z: 0,
          vx: 0,
          vy: 0,
          swingTimer: 0,
          swingSide: 1,
          lastSwingQuality: 'good',
          aiTargetX: -0.58,
          aiTargetY: 0.42,
        };
        this.opp2 = {
          name: o2Cfg.name,
          stats: o2Cfg.stats,
          ovr: o2Cfg.ovr,
          appearance: {
            gender: o2Cfg.gender || 'male',
            skin: o2Cfg.skin,
            hair: o2Cfg.hair,
            shirt: rival.shirt, // Matching opponent team jersey!
            headband: o2Cfg.headband,
          },
          racketColor: o2Cfg.racket || '#ef4444',
          shoeColor: '#e2e8f0',
          x: 0.58,
          y: -0.42,
          z: 0,
          vx: 0,
          vy: 0,
          swingTimer: 0,
          swingSide: 1,
          lastSwingQuality: 'good',
          aiTargetX: 0.58,
          aiTargetY: -0.42,
        };
      } else {
        this.partner = null;
        this.opp2 = null;
      }

      this.ball = {
        active: false,
        x: 0,
        y: 0,
        z: 0.3,
        vx: 0,
        vy: 0,
        vz: 0,
        gravity: 1.85,
        bounces: 0,
        lastHitter: null, // 'player' | 'opponent'
        shotType: 'topspin',
        quality: 'good',
        isServe: false,
        serveSide: 1, // 1 = deuce, -1 = ad
        targetX: 0,
        targetY: 0,
        trail: [],
      };

      this.targetMarker = { active: false, x: 0, y: 0, inRange: false };
      this.particles = [];
      this.popups = [];
      this.bounceEffect = { x: 0, y: 0, timer: 0 };
      this.impactEffect = { x: 0, y: 0, z: 0.25, color: '#4ade80', timer: 0, maxTimer: 0.24 };
      this.hotStreak = 0;
      this.lowStaminaWarned = false;
      this.banner = { text: '', color: '#4ade80', timer: 0 };
      this.ledFlash = '';
      this.ledFlashTimer = 0;

      // Score & BallSZN Performance Grade (supports 1-set quick, ATP Bo3, and Grand Slam Bo5!)
      this.score = {
        pSets: 0,
        oSets: 0,
        setHistory: [],
        pGames: 0,
        oGames: 0,
        pPts: 0,
        oPts: 0,
        tiebreak: false,
        isSuperTiebreak: false,
        tiebreakFirstServer: 'player',
        server: 'player', // 'player' | 'opponent'
        challenges: 3,
        faults: 0,
      };
      this.pendingChallenge = null;

      this.gradeScore = 58; // Starts at C+
      this.matchStats = {
        aces: 0,
        doubleFaults: 0,
        firstServesTotal: 0,
        firstServesIn: 0,
        winners: 0,
        perfects: 0,
        goodShots: 0,
        unforcedErrors: 0,
        breakPointsTotal: 0,
        breakPointsWon: 0,
        rallyCount: 0,
        longestRally: 0,
        fastestServe: 0,
      };

      // Drill mode state
      this.drill = {
        ballsLeft: 12,
        score: 0,
        streak: 0,
        hits: 0,
        target: null,
        feedTimer: 1.0,
      };

      this.phase = 'serve_prep'; // 'serve_prep' | 'rally' | 'point_end' | 'match_over' | 'drill_wait'
      this.phaseTimer = 0;
      this.commentary = this.mode === 'drill'
        ? 'ANTRENMAN BAŞLADI! Hedefleri YEŞİL zamanlamayla vur!'
        : `MAÇ BAŞLIYOR! ${this.player.name} vs ${this.rival.name}`;

      if (this.mode === 'drill') {
        this._setupDrillFeed();
      } else {
        this._setupPoint(true);
      }

      if (this.use3D && this.renderer3d) {
        this.renderer3d.setupMatchScene(
          this.surface,
          this.player,
          this.opponent,
          this.mode,
          this.isDoubles ? { partner: this.partner, opp2: this.opp2 } : null,
          config.lighting || 'day'
        );
      }
      if (config.isRivalry && this.mode === 'match') {
        this._showBanner(`🔥 EZELİ REKABET: ${this.rival.name}!`, '#f97316', 2.0);
        this._setCommentary(`🔥 EZELİ REKABET MAÇI! ${this.rival.name} karşısında zafer +%20 Prestij SP kazandırır!`);
      }

      this.running = true;
      this.paused = false;
      this.lastTime = performance.now();
      this._emitHud();

      if (this.rafId) cancelAnimationFrame(this.rafId);
      const loop = (now) => {
        if (!this.running) return;
        const dt = Math.min(0.05, (now - this.lastTime) / 1000);
        this.lastTime = now;
        if (!this.paused) {
          this._update(dt);
        }
        this._render();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    stop() {
      this.running = false;
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = null;
      Object.keys(this.keys).forEach((k) => (this.keys[k] = false));
    }

    togglePause() {
      if (!this.running || this.phase === 'match_over') return;
      this.paused = !this.paused;
      if (this.callbacks.onPauseChange) this.callbacks.onPauseChange(this.paused);
    }

    _setCommentary(msg) {
      this.commentary = msg;
      this._emitHud();
    }

    _adjustGrade(delta) {
      this.gradeScore = Math.max(0, Math.min(125, this.gradeScore + delta));
      this._emitHud();
    }

    _getServeSide() {
      const totalPts = this.score.pPts + this.score.oPts;
      return totalPts % 2 === 0 ? 1 : -1; // +1 = Deuce (right), -1 = Ad (left)
    }

    _setupPoint(resetFaults = true) {
      if (resetFaults) this.score.faults = 0;
      const side = this._getServeSide();

      this.ball.active = false;
      this.ball.trail = [];
      this.ball.bounces = 0;
      this.targetMarker.active = false;
      this.player.charging = false;
      this.player.chargeVal = 0;
      this.player.swingTimer = 0;
      this.player.vx = 0;
      this.player.vy = 0;
      this.opponent.swingTimer = 0;
      this.opponent.vx = 0;
      this.opponent.vy = 0;
      this.opponent.rushNet = false;
      this.matchStats.rallyCount = 0;

      // Partial stamina recovery between points (so Stamina stat truly matters over long matches!)
      const rec = 6 + ((this.player.stats.stamina - 50) / 49) * 5;
      const oppStamStat = (this.opponent.stats && this.opponent.stats.stamina) || this.opponent.ovr;
      const oppRec = 5 + ((oppStamStat - 50) / 49) * 4.5;
      this.player.stamina = Math.min(100, this.player.stamina + rec);
      this.opponent.stamina = Math.min(100, this.opponent.stamina + oppRec);

      if (this.score.server === 'player') {
        this.player.x = side * 0.48;
        this.player.y = 1.05;
        this.opponent.x = -side * 0.52;
        this.opponent.y = -1.02;
        if (this.isDoubles) {
          this.partner.x = -side * 0.62;
          this.partner.y = 0.40;
          this.partner.vx = 0; this.partner.vy = 0;
          this.opp2.x = side * 0.62;
          this.opp2.y = -0.40;
          this.opp2.vx = 0; this.opp2.vy = 0;
        }
        this.player.servingPhase = 'ready';
        this.player.serveMeter = 0;
        this.player.serveDir = 1;
        this.phase = 'serve_prep';
        this.phaseTimer = 0;
      } else {
        this.opponent.x = -side * 0.48;
        this.opponent.y = -1.05;
        this.player.x = side * 0.52;
        this.player.y = 1.02;
        if (this.isDoubles) {
          this.partner.x = -side * 0.62;
          this.partner.y = 0.42;
          this.partner.vx = 0; this.partner.vy = 0;
          this.opp2.x = side * 0.62;
          this.opp2.y = -0.42;
          this.opp2.vx = 0; this.opp2.vy = 0;
        }
        this.player.servingPhase = null;
        this.phase = 'serve_prep';
        this.phaseTimer = 0.85; // AI serves after brief pause
      }
      this._emitHud();
    }

    _setupDrillFeed() {
      this.player.x = 0;
      this.player.y = 0.96;
      this.player.charging = false;
      this.player.servingPhase = null;
      this.ball.active = false;
      this.ball.trail = [];
      this.targetMarker.active = false;

      if (this.drill.ballsLeft <= 0) {
        this.phase = 'match_over';
        CourtSZN.audio.playMatchWin();
        if (this.callbacks.onDrillComplete) {
          this.callbacks.onDrillComplete({
            score: this.drill.score,
            hits: this.drill.hits,
            perfects: this.matchStats.perfects,
          });
        }
        return;
      }

      // Place target on far court
      const tx = (Math.random() * 1.4 - 0.7);
      const ty = -0.25 - Math.random() * 0.62;
      this.drill.target = { x: tx, y: ty, radius: 0.28 };
      this.phase = 'drill_wait';
      this.drill.feedTimer = 0.95;
      this._emitHud();
    }

    _getGreenZone(forServe = false) {
      const ctrl = this.player.stats.control;
      const srv = this.player.stats.serve;
      const stat = forServe ? (srv * 0.65 + ctrl * 0.35) : ctrl;
      // Kick serve (Lob button) gives a wider, safer green zone — ideal for 2nd serves!
      const kickBonus = forServe && this.player.serveType === 'kick' ? 0.075 : 0;
      const width = 0.14 + ((stat - 50) / 49) * 0.12 + kickBonus;
      const center = forServe ? (this.player.serveType === 'kick' ? 0.72 : 0.78) : 0.75;
      return {
        min: Math.max(0.42, center - width * 0.5),
        max: Math.min(0.93, center + width * 0.5),
      };
    }

    _haptic(pattern) {
      try {
        if (navigator && navigator.vibrate) navigator.vibrate(pattern);
      } catch (_) {}
    }

    _handleShotPress(shotType) {
      if (this.paused || this.phase === 'match_over' || this.phase === 'point_end') return;
      CourtSZN.audio.init();

      // 1. Player Serve Flow: Topspin = Flat/Power, Slice = Wide Curve, Lob = Safe Kick 2nd Serve!
      if (this.mode === 'match' && this.phase === 'serve_prep' && this.score.server === 'player') {
        if (this.player.servingPhase === 'ready') {
          this.player.serveType = shotType === 'slice' ? 'slice' : shotType === 'lob' ? 'kick' : 'flat';
          this.player.servingPhase = 'meter';
          this.player.serveMeter = 0.05;
          this.player.serveDir = 1;
          CourtSZN.audio.playClick();
          return;
        }
        if (this.player.servingPhase === 'meter') {
          this._executePlayerServe();
          return;
        }
      }

      // 2. Rally Groundstroke: Real Tennis rule — cannot volley a serve before 1st bounce!
      if (this.phase === 'rally' && this.ball.active && this.ball.lastHitter !== 'player') {
        const mustBounce = this.ball.isServe && this.ball.bounces === 0;
        const dist = Math.hypot(this.ball.x - this.player.x, this.ball.y - this.player.y);
        const reach = 0.48 + ((this.player.stats.speed - 50) / 49) * 0.11;
        if (!mustBounce && dist <= reach && this.ball.z <= 0.68) {
          // Smooth lunge step + slide dust & authentic surface slide/squeak SFX!
          if (dist > 0.28) {
            this._spawnSparks(this.player.x, this.player.y, 0.02, this.surface.dustColor, 7);
            CourtSZN.audio.playFootstep(this.surface.id, true);
          }
          this.player.x += (this.ball.x - this.player.x) * 0.34;
          this.player.y += (this.ball.y - this.player.y) * 0.25;
          this._executePlayerRallySwing(shotType, null);
        } else if (this.ball.vy > 0 && !this.player.charging) {
          // Begin BallSZN-style windup charge meter (waits for bounce on serve return!)
          this.player.charging = true;
          this.player.chargeVal = 0.08;
          this.player.chargeDir = 1;
          this.player.chargeShot = shotType;
          this.activeShotButton = shotType;
        }
      }
    }

    _handleShotRelease(shotType) {
      if (!this.player.charging) return;
      if (this.activeShotButton && this.activeShotButton !== shotType) return;

      const chargeVal = this.player.chargeVal;
      const chosenShot = this.player.chargeShot;
      this.player.charging = false;
      this.activeShotButton = null;

      if (this.phase === 'rally' && this.ball.active && this.ball.lastHitter !== 'player') {
        if (this.ball.isServe && this.ball.bounces === 0) {
          // Real Tennis: serve must bounce once before return!
          this._addPopup(this.player.x, this.player.y, 0.35, 'SERVİS SEKMELİ!', '#facc15', false);
          return;
        }
        const dist = Math.hypot(this.ball.x - this.player.x, this.ball.y - this.player.y);
        const reach = 0.54 + ((this.player.stats.speed - 50) / 49) * 0.12;
        if (dist <= reach && this.ball.z <= 0.72) {
          this.player.x += (this.ball.x - this.player.x) * 0.35;
          this.player.y += (this.ball.y - this.player.y) * 0.25;
          this._executePlayerRallySwing(chosenShot, chargeVal);
        } else {
          // Whiff swing animation
          this.player.swingTimer = 0.18;
          this.player.swingSide = this.ball.x >= this.player.x ? 1 : -1;
          CourtSZN.audio.playClick();
        }
      }
    }

    _executePlayerServe() {
      const m = this.player.serveMeter;
      const gz = this._getGreenZone(true);
      const side = this._getServeSide();

      this.player.servingPhase = null;
      this.player.swingTimer = 0.28;
      this.player.swingSide = 1;
      this.player.lastShotType = 'serve_hit';
      this.player.isLunge = false;

      let quality = 'good';
      let isFault = false;

      if (m > 0.975) {
        this._addPopup(this.player.x, this.player.y, 0.44, 'AYAK HATASI! (FOOT FAULT)', '#ef4444', true);
        this._handleServeFault('AYAK HATASI! • 2. SERVİS');
        return;
      } else if (m > gz.max + 0.03) {
        isFault = true;
        quality = 'fault';
      } else if (m >= gz.min && m <= gz.max) {
        quality = 'perfect';
      } else {
        quality = 'early';
      }

      // Target opposite service box: read BOTH keyboard AND mobile analog joystick!
      const keyAimX = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
      const aimDir = Math.abs(this.analog.x) > 0.15 ? this.analog.x : keyAimX;
      const boxSign = -side;
      let targetX = boxSign * 0.48 + aimDir * 0.42;
      targetX = Math.max(boxSign > 0 ? 0.08 : -0.94, Math.min(boxSign > 0 ? 0.94 : -0.08, targetX));
      let targetY = -0.36;

      if (isFault) {
        // Sail slightly long past service line!
        targetY = -0.68;
      } else if (quality === 'perfect') {
        targetY = -0.45;
        if (Math.abs(aimDir) > 0.2) {
          targetX = boxSign > 0 ? (aimDir > 0 ? 0.91 : 0.10) : (aimDir < 0 ? -0.91 : -0.10);
        }
      }

      // Track 1st Serve % accurately!
      if (this.score.faults === 0) {
        this.matchStats.firstServesTotal++;
        if (!isFault) this.matchStats.firstServesIn++;
      }

      const srvType = this.player.serveType || 'flat';
      const srvStat = this.player.stats.serve;
      const baseTime = (0.74 - ((srvStat - 50) / 49) * 0.16) * (srvType === 'kick' ? 1.14 : srvType === 'slice' ? 1.05 : 1.0);
      const flightTime =
        quality === 'perfect' ? baseTime * 0.78 : quality === 'good' ? baseTime * 0.95 : baseTime * 1.12;

      const kmh = Math.round(
        (145 + ((srvStat - 50) / 49) * 58) *
          (srvType === 'kick' ? 0.88 : srvType === 'slice' ? 0.94 : 1.0) *
          (quality === 'perfect' ? 1.14 : quality === 'fault' ? 1.12 : 0.92)
      );
      if (!isFault && kmh > this.matchStats.fastestServe) this.matchStats.fastestServe = kmh;

      const serveShotKind = srvType === 'slice' ? 'slice' : 'topspin';
      this._launchBall(this.player.x, this.player.y - 0.05, 0.34, targetX, targetY, flightTime, serveShotKind, 'player', quality, true, side);
      this.player.lastSwingQuality = quality;
      this.phase = 'rally';

      if (quality === 'perfect') {
        this.matchStats.perfects++;
        this._adjustGrade(5);
        this.hitStop = 0.045;
        this.shakeTime = 0.14;
        this.shakeMag = 3.5;
        this._haptic(22);
        this._spawnSparks(this.player.x, this.player.y, 0.32, '#4ade80', 12);
        const srvLbl = srvType === 'slice' ? 'SLICE' : srvType === 'kick' ? 'KİCK' : 'MÜKEMMEL';
        this._addPopup(this.player.x, this.player.y, 0.42, `${srvLbl}! ${kmh} KM/H`, '#4ade80', true);
        this._setCommentary(`ROKET SERVİS! ${kmh} KM/H — YEŞİL ZAMANLAMA!`);
        CourtSZN.audio.playHit('perfect', true);
      } else if (isFault) {
        this._haptic([12, 24, 12]);
        this._addPopup(this.player.x, this.player.y, 0.42, 'FAUL!', '#ef4444', false);
        CourtSZN.audio.playHit('late', true);
      } else {
        this._addPopup(this.player.x, this.player.y, 0.4, `${kmh} KM/H`, '#facc15', false);
        CourtSZN.audio.playHit('good', true);
      }
    }

    _executePlayerRallySwing(shotType, chargeVal) {
      const dist = Math.hypot(this.ball.x - this.player.x, this.ball.y - this.player.y);
      const gz = this._getGreenZone(false);

      // Evaluate timing quality!
      let quality = 'good';
      if (chargeVal !== null) {
        if (chargeVal >= gz.min && chargeVal <= gz.max) quality = 'perfect';
        else if (chargeVal > gz.max + 0.08 || chargeVal < gz.min - 0.28) quality = 'late';
        else quality = 'good';
      } else {
        // Instant tap-timing evaluated by proximity to ideal strike pocket
        const idealDist = 0.16;
        const ctrlBonus = ((this.player.stats.control - 50) / 49) * 0.05;
        if (Math.abs(dist - idealDist) <= 0.10 + ctrlBonus && this.ball.z <= 0.36) {
          quality = 'perfect';
        } else if (dist <= 0.29) {
          quality = 'good';
        } else {
          quality = 'late';
        }
      }

      // Drop shot if holding Down (keyboard OR joystick!) + Slice; Overhead SMASH on high balls!
      let effectiveShot = shotType;
      if (shotType === 'slice' && (this.keys.down || this.analog.y > 0.45)) {
        effectiveShot = 'drop';
      } else if (shotType === 'topspin' && this.ball.z > 0.34 && this.player.y < 0.78) {
        effectiveShot = 'smash';
      }

      this.player.swingTimer = 0.28;
      this.player.swingSide = this.ball.x >= this.player.x ? 1 : -1;
      this.player.lastSwingQuality = quality;
      this.player.lastShotType = effectiveShot;
      this.player.isLunge = dist > 0.30;
      const stamDrain = (quality === 'perfect' ? 4.2 : 3.2) * (1.15 - ((this.player.stats.stamina - 50) / 49) * 0.45);
      this.player.stamina = Math.max(15, this.player.stamina - stamDrain);

      // Compute aimed landing target on opponent's court — reads BOTH keyboard AND mobile analog joystick!
      const kAimX = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
      const kAimY = (this.keys.up ? -1 : 0) + (this.keys.down ? 1 : 0);
      const aimX = Math.abs(this.analog.x) > 0.12 ? this.analog.x : kAimX;
      const aimY = Math.abs(this.analog.y) > 0.12 ? this.analog.y : kAimY;

      const courtMaxX = this.isDoubles ? 1.28 : 0.95;
      const angleSpread = (quality === 'perfect' ? 0.98 : quality === 'good' ? 0.86 : 0.65) * courtMaxX;
      let targetX =
        Math.abs(aimX) > 0.12
          ? aimX * angleSpread
          : -this.opponent.x * 0.42 + (Math.random() - 0.5) * 0.25;
      targetX = Math.max(-courtMaxX, Math.min(courtMaxX, targetX));

      let targetY = -0.76 + aimY * 0.24;
      if (effectiveShot === 'drop') {
        targetY = -0.22 - Math.random() * 0.10;
        targetX = Math.max(-courtMaxX * 0.88, Math.min(courtMaxX * 0.88, targetX));
      } else if (effectiveShot === 'lob') {
        targetY = -0.90;
      } else if (quality === 'perfect') {
        targetY = Math.max(-0.95, Math.min(-0.42, targetY - 0.08));
      }

      // Slight unforced error chance only if extremely late + low stamina + high aim (respects wide doubles alleys!)
      let intentionalOut = false;
      if (quality === 'late' && this.player.stamina < 30 && Math.random() < 0.18) {
        const outX = this.isDoubles ? 1.48 : 1.12;
        targetX = targetX > 0 ? outX : -outX;
        intentionalOut = true;
      }

      const pwr = this.player.stats.power;
      const vol = this.player.stats.volley;
      const isVolley =
        this.player.y < 0.56 &&
        this.ball.bounces === 0 &&
        effectiveShot !== 'smash' &&
        effectiveShot !== 'lob' &&
        effectiveShot !== 'drop';
      if (isVolley) {
        effectiveShot = 'volley';
        this.player.lastShotType = 'volley';
        // Crisp net volleys angle sharper into open court
        targetX = Math.max(-courtMaxX, Math.min(courtMaxX, targetX * 1.12));
        targetY = Math.max(-0.78, Math.min(-0.34, targetY + 0.14));
      }
      const statBoost = ((isVolley ? vol : pwr) - 50) / 49;

      let flightTime = 0.86 - statBoost * 0.17;
      let specialTag = null;
      let specialColor = null;
      if (effectiveShot === 'smash') {
        flightTime *= 0.64;
        this.hitStop = 0.055;
        this.shakeTime = 0.17;
        this.shakeMag = 4.2;
        this._spawnSparks(this.ball.x, this.ball.y, this.ball.z, '#f97316', 16);
        specialTag = 'SMAÇ!';
        specialColor = '#f97316';
      } else if (effectiveShot === 'volley') {
        flightTime *= quality === 'perfect' ? 0.72 : 0.82;
        this.shakeTime = 0.09;
        this.shakeMag = 2.0;
        this._adjustGrade(3.5);
        this._spawnSparks(this.ball.x, this.ball.y, this.ball.z, '#22d3ee', 10);
        specialTag = 'VOLE!';
        specialColor = '#22d3ee';
      } else if (effectiveShot === 'topspin') {
        flightTime *= quality === 'perfect' ? 0.77 : quality === 'good' ? 0.94 : 1.08;
      } else if (effectiveShot === 'slice') {
        flightTime *= quality === 'perfect' ? 0.94 : 1.08;
      } else if (effectiveShot === 'drop') {
        flightTime = 0.72 - ((vol - 50) / 49) * 0.08;
        specialTag = 'DROP!';
        specialColor = '#c084fc';
      } else if (effectiveShot === 'lob') {
        flightTime = 1.32;
      }

      // Trigger 3D racket-ball contact shockwave ring!
      const impactColor =
        effectiveShot === 'smash' ? '#f97316'
        : effectiveShot === 'volley' ? '#22d3ee'
        : effectiveShot === 'drop' ? '#c084fc'
        : quality === 'perfect' ? '#4ade80'
        : effectiveShot === 'slice' ? '#38bdf8'
        : '#facc15';
      this.impactEffect = {
        x: this.ball.x,
        y: this.ball.y,
        z: Math.max(0.14, this.ball.z),
        color: impactColor,
        timer: quality === 'perfect' || effectiveShot === 'smash' ? 0.28 : 0.20,
        maxTimer: quality === 'perfect' || effectiveShot === 'smash' ? 0.28 : 0.20,
      };

      // Hot-streak momentum & stamina management
      if (quality === 'perfect' || effectiveShot === 'smash') {
        this.hotStreak++;
        if (this.hotStreak >= 3) {
          flightTime *= 0.96;
          this.player.stamina = Math.min(100, this.player.stamina + 3);
        }
      } else if (quality === 'late') {
        this.hotStreak = 0;
      }
      if (this.player.stamina < 28 && !this.lowStaminaWarned) {
        this.lowStaminaWarned = true;
        this._addPopup(this.player.x, this.player.y, 0.50, '⚡ ENERJİ DÜŞÜK!', '#ef4444', false);
      } else if (this.player.stamina > 45) {
        this.lowStaminaWarned = false;
      }

      flightTime /= this.surface.ballSpeedMult;
      this.matchStats.rallyCount++;
      this.matchStats.longestRally = Math.max(this.matchStats.longestRally, this.matchStats.rallyCount);

      this._launchBall(
        this.ball.x,
        this.ball.y,
        Math.max(0.12, this.ball.z),
        targetX,
        targetY,
        flightTime,
        effectiveShot,
        'player',
        quality,
        false,
        this.player.swingSide || 1
      );

      this.targetMarker.active = false;

      if (quality === 'perfect') {
        this.matchStats.perfects++;
        this._adjustGrade(4.5);
        this.hitStop = Math.max(this.hitStop, 0.04);
        this.shakeTime = Math.max(this.shakeTime, 0.12);
        this.shakeMag = Math.max(this.shakeMag, 2.8);
        this.crowdExcitement = Math.min(1, this.crowdExcitement + 0.35);
        this._haptic(effectiveShot === 'smash' ? 28 : 16);
        this._spawnSparks(this.ball.x, this.ball.y, this.ball.z, '#4ade80', 10);
        // Single sleek combined tag (never stacks 2-3 giant popups!)
        const baseTag = specialTag || (effectiveShot === 'lob' ? 'LOB' : 'MÜKEMMEL');
        const streakTxt = this.hotStreak >= 3 ? ` x${this.hotStreak}` : '';
        this._addPopup(this.player.x, this.player.y, 0.40, `${baseTag}${streakTxt}`, specialColor || '#4ade80', true);
        if (this.matchStats.rallyCount % 2 === 1) {
          this._setCommentary(pickRand(CourtSZN.data.COMMENTARY.perfect));
        }
        if (this.matchStats.rallyCount >= 5 || effectiveShot === 'drop') {
          CourtSZN.audio.playCrowdGasp();
        }
        CourtSZN.audio.playHit('perfect', false, effectiveShot);
      } else if (quality === 'good') {
        this.matchStats.goodShots++;
        this._adjustGrade(1.2);
        this._spawnSparks(this.ball.x, this.ball.y, this.ball.z, '#facc15', 5);
        const tag = specialTag || (effectiveShot === 'slice' ? 'SLICE' : effectiveShot === 'lob' ? 'LOB' : 'İYİ');
        this._addPopup(this.player.x, this.player.y, 0.38, tag, specialColor || '#facc15', false);
        CourtSZN.audio.playHit('good', false, effectiveShot);
      } else {
        this._adjustGrade(-1.5);
        this._addPopup(this.player.x, this.player.y, 0.36, intentionalOut ? 'DIŞARI!' : (specialTag || 'GEÇ'), '#fb923c', false);
        CourtSZN.audio.playHit('late', false, effectiveShot);
      }

      // Give AI realistic reaction delay scaled by OVR & selected Difficulty
      const aiSkill = (this.opponent.ovr - 50) / 49;
      this.opponent.aiReactionTimer =
        Math.max(0.03, (0.24 - aiSkill * 0.16) * this.diffMult.react) + (quality === 'perfect' ? 0.07 : 0);
    }

    _launchBall(fx, fy, fz, tx, ty, flightTime, shotType, hitter, quality, isServe, serveSide) {
      const b = this.ball;
      b.active = true;
      b.x = fx;
      b.y = fy;
      b.z = fz;
      b.bounces = 0;
      b.lastHitter = hitter;
      b.shotType = shotType;
      b.quality = quality;
      b.isServe = isServe;
      b.serveSide = serveSide;
      b.targetX = tx;
      b.targetY = ty;
      b.trail = [];

      let g =
        shotType === 'topspin' ? 2.30
        : shotType === 'smash' ? 2.55
        : shotType === 'volley' ? 1.50
        : shotType === 'slice' ? 1.28
        : shotType === 'drop' ? 1.55
        : shotType === 'lob' ? 1.65
        : 1.85;
      let t = Math.max(0.36, flightTime);

      // Subtle lateral spin curve (slice bends wide, perfect topspin curves cleanly)
      const sideSign = serveSide >= 0 ? 1 : -1;
      const spinX =
        shotType === 'slice' ? sideSign * 0.42
        : shotType === 'topspin' && quality === 'perfect' ? -sideSign * 0.16
        : 0;

      // Ensure realistic net clearance for intended valid shots
      const vyRaw = (ty - fy) / t;
      const tNet = vyRaw !== 0 ? -fy / vyRaw : -1;
      let vz = (0 - fz + 0.5 * g * t * t) / t;
      if (tNet > 0 && tNet < t) {
        const zNet = fz + vz * tNet - 0.5 * g * tNet * tNet;
        const minClear = shotType === 'lob' ? 0.58 : NET_HEIGHT + 0.055;
        if (zNet < minClear) {
          // Adjust gravity/time slightly to guarantee clean arc over net
          const neededVz = (minClear - fz + 0.5 * g * tNet * tNet) / tNet;
          const extraG = (2 * (fz + neededVz * t)) / (t * t);
          g = Math.max(g, extraG);
          vz = (0 - fz + 0.5 * g * t * t) / t;
        }
      }

      b.vx = (tx - fx - 0.5 * spinX * t * t) / t;
      b.vy = (ty - fy) / t;
      b.vz = vz;
      b.gravity = g;
      b.spinX = spinX;

      // Show landing target marker when ball is coming toward player!
      if (hitter === 'opponent' || hitter === 'machine') {
        this.targetMarker.active = true;
        this.targetMarker.x = tx;
        this.targetMarker.y = ty;
      } else {
        this.targetMarker.active = false;
      }
    }

    _update(dt) {
      this.elapsed += dt;
      this.crowdExcitement = Math.max(0, this.crowdExcitement - dt * 0.25);

      if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.hitStop > 0) {
        this.hitStop = Math.max(0, this.hitStop - dt);
        return;
      }

      // Update dynamic 3D Mario Tennis camera!
      const camTargetX = this.ball.active ? this.player.x * 0.6 + this.ball.x * 0.4 : this.player.x;
      const camZoom = this.phase === 'serve_prep' ? 0.55 : 0;
      CourtSZN.sprites.updateCamera(camTargetX, camZoom, dt);

      // Decay timers
      if (this.player.swingTimer > 0) this.player.swingTimer = Math.max(0, this.player.swingTimer - dt);
      if (this.player.celebrateTimer > 0) this.player.celebrateTimer = Math.max(0, this.player.celebrateTimer - dt);
      if (this.player.kneelTimer > 0) this.player.kneelTimer = Math.max(0, this.player.kneelTimer - dt);
      if (this.player.sadTimer > 0) this.player.sadTimer = Math.max(0, this.player.sadTimer - dt);
      if (this.opponent.swingTimer > 0) this.opponent.swingTimer = Math.max(0, this.opponent.swingTimer - dt);
      if (this.opponent.celebrateTimer > 0) this.opponent.celebrateTimer = Math.max(0, this.opponent.celebrateTimer - dt);
      if (this.opponent.sadTimer > 0) this.opponent.sadTimer = Math.max(0, this.opponent.sadTimer - dt);
      if (this.bounceEffect.timer > 0) this.bounceEffect.timer = Math.max(0, this.bounceEffect.timer - dt);
      if (this.impactEffect.timer > 0) this.impactEffect.timer = Math.max(0, this.impactEffect.timer - dt);
      if (this.partner && this.partner.swingTimer > 0) this.partner.swingTimer = Math.max(0, this.partner.swingTimer - dt);
      if (this.opp2 && this.opp2.swingTimer > 0) this.opp2.swingTimer = Math.max(0, this.opp2.swingTimer - dt);
      if (this.banner.timer > 0) this.banner.timer = Math.max(0, this.banner.timer - dt);
      if (this.ledFlashTimer > 0) {
        this.ledFlashTimer = Math.max(0, this.ledFlashTimer - dt);
        if (this.ledFlashTimer <= 0) this.ledFlash = '';
      }

      // Update particles & popups
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.z = Math.max(0, pt.z + pt.vz * dt);
        pt.vz -= 1.8 * dt;
        pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.z += 0.22 * dt;
        pop.life -= dt;
        if (pop.life <= 0) this.popups.splice(i, 1);
      }

      // Mode: Drill waiting for machine feed
      if (this.mode === 'drill' && this.phase === 'drill_wait') {
        this._updatePlayerMovement(dt);
        this.drill.feedTimer -= dt;
        if (this.drill.feedTimer <= 0) {
          this.drill.ballsLeft--;
          const fx = (Math.random() - 0.5) * 0.5;
          const tx = (Math.random() - 0.5) * 1.3;
          const ty = 0.68 + Math.random() * 0.24;
          this._launchBall(fx, -0.95, 0.28, tx, ty, 1.05, 'topspin', 'machine', 'good', false, 1);
          this.phase = 'rally';
          CourtSZN.audio.playHit('good', false);
          this._emitHud();
        }
        return;
      }

      // Point End Pause
      if (this.phase === 'point_end') {
        this.player.vx = 0;
        this.player.vy = 0;
        this.opponent.vx = 0;
        this.opponent.vy = 0;
        this.phaseTimer -= dt;
        if (this.phaseTimer <= 0) {
          if (this.mode === 'drill') {
            this._setupDrillFeed();
          } else {
            const keepFaults = !!this._pendingSecondServe;
            this._pendingSecondServe = false;
            this._setupPoint(!keepFaults);
          }
        }
        return;
      }

      // Serve Prep
      if (this.phase === 'serve_prep') {
        if (this.score.server === 'player') {
          const side = this._getServeSide();
          this.player.vy = 0;
          // Allow horizontal serve positioning before toss
          if (this.player.servingPhase === 'ready') {
            const kMoveX = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
            const moveX = Math.abs(this.analog.x) > 0.12 ? this.analog.x : kMoveX;
            this.player.vx = moveX * 0.9;
            this.player.x += this.player.vx * dt;
            const minX = side > 0 ? 0.1 : -0.92;
            const maxX = side > 0 ? 0.92 : -0.1;
            this.player.x = Math.max(minX, Math.min(maxX, this.player.x));
          } else if (this.player.servingPhase === 'meter') {
            this.player.vx = 0;
            // Animate Serve Meter smoothly (Kick serve is calmer & easier to time on 2nd serve!)
            const speed = this.player.serveType === 'kick' ? 1.18 : 1.45;
            this.player.serveMeter += this.player.serveDir * speed * dt;
            if (this.player.serveMeter >= 1.0) {
              this.player.serveMeter = 1.0;
              this.player.serveDir = -1;
            } else if (this.player.serveMeter <= 0.05) {
              this.player.serveMeter = 0.05;
              this.player.serveDir = 1;
            }
          }
        } else {
          // Player can already position for return while AI prepares serve
          this._updatePlayerMovement(dt);
          this.phaseTimer -= dt;
          if (this.phaseTimer <= 0) {
            this._executeOpponentServe();
          }
        }
        return;
      }

      // Hawk-Eye Challenge Prompt countdown (auto-skips cleanly if player doesn't challenge)
      if (this.phase === 'challenge_prompt') {
        this.phaseTimer -= dt;
        if (this.phaseTimer <= 0) {
          this.skipChallenge();
        }
        return;
      }
      if (this.phase === 'hawkeye_replay') {
        return;
      }

      // Active Rally
      if (this.phase === 'rally') {
        this._updatePlayerMovement(dt);
        this._updatePlayerCharge(dt);
        if (this.mode === 'match') {
          this._updateOpponentAI(dt);
          if (this.isDoubles) {
            this._updateDoublesAI(dt);
          }
        }
        this._updateBall(dt);
      }
    }

    triggerChallenge() {
      if (this.phase !== 'challenge_prompt' || !this.pendingChallenge) return;
      this.phase = 'hawkeye_replay';
      this._emitHud();
      if (this.callbacks.onHawkEye) {
        this.callbacks.onHawkEye(this.pendingChallenge);
      } else {
        this.resolveHawkEye();
      }
    }

    skipChallenge() {
      if (this.phase !== 'challenge_prompt' || !this.pendingChallenge) return;
      const ch = this.pendingChallenge;
      this.pendingChallenge = null;
      if (ch.isServe) {
        this._handleServeFault();
      } else {
        this._resolveOutOrNet('opponent', 'DIŞARI (OUT)!');
      }
      this._emitHud();
    }

    resolveHawkEye() {
      if (!this.pendingChallenge) return;
      const ch = this.pendingChallenge;
      this.pendingChallenge = null;
      if (ch.overturned) {
        this._adjustGrade(6);
        this.crowdExcitement = 1.0;
        this._showBanner('🦅 ŞAHİN GÖZÜ: İÇERİDE!', '#4ade80', 1.6);
        this._setCommentary(`KARAR BOZULDU! Top ${ch.mm} mm içeride! İtiraz hakkın korundu!`);
        CourtSZN.audio.playGameWin();
        this._awardPoint('player', ch.isServe ? 'ace' : 'winner');
      } else {
        this.score.challenges = Math.max(0, this.score.challenges - 1);
        this._showBanner(`🦅 DIŞARIDA (${ch.mm} mm)`, '#ef4444', 1.45);
        this._setCommentary(`ŞAHİN GÖZÜ: Top ${ch.mm} mm dışarıda. Kalan itiraz: ${this.score.challenges}`);
        if (ch.isServe) {
          this._handleServeFault();
        } else {
          this._resolveOutOrNet('opponent', 'DIŞARI (OUT)!');
        }
      }
      this._emitHud();
    }

    _updatePlayerMovement(dt) {
      let mx = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
      let my = (this.keys.down ? 1 : 0) - (this.keys.up ? 1 : 0);
      if (Math.hypot(this.analog.x, this.analog.y) > 0.08) {
        mx = this.analog.x;
        my = this.analog.y;
      }
      const len = Math.hypot(mx, my);
      if (len > 1) {
        mx /= len;
        my /= len;
      }

      const spdStat = this.player.stats.speed;
      const stamFactor = 0.86 + 0.14 * (this.player.stamina / 100);
      const chargeSlow = this.player.charging ? 0.84 : 1.0;
      const moveSpeed = (1.36 + ((spdStat - 50) / 49) * 0.58) * stamFactor * chargeSlow;

      // Soft Footwork Assist (in 'high' mobile semi-auto mode, glides smoothly toward incoming balls even without joystick!)
      let assistX = 0;
      let assistY = 0;
      if (this.phase === 'rally' && this.ball.active && this.ball.lastHitter !== 'player' && this.ball.vy > 0) {
        const autoGlide = this.runAssist === 'high';
        if (autoGlide || this.player.charging || len > 0.1) {
          const tx = this.ball.targetX;
          const ty = Math.min(1.22, this.ball.targetY + 0.14);
          const dx = tx - this.player.x;
          const dy = ty - this.player.y;
          const d = Math.hypot(dx, dy);
          if (d > 0.08) {
            const assistStrength = autoGlide && len <= 0.1 ? 0.72 : this.player.charging ? 0.45 : 0.22;
            assistX = (dx / d) * moveSpeed * assistStrength;
            assistY = (dy / d) * moveSpeed * assistStrength * 0.85;
          }
        }
      }

      const prevVx = this.player.vx || 0;
      this.player.vx = mx * moveSpeed + assistX;
      this.player.vy = my * moveSpeed * 0.88 + assistY;
      this.player.x = Math.max(-1.42, Math.min(1.42, this.player.x + this.player.vx * dt));
      this.player.y = Math.max(0.16, Math.min(1.32, this.player.y + this.player.vy * dt));

      // Surface-specific footsteps & sharp-cut sneaker squeaks / clay slides!
      const moveMag = Math.hypot(this.player.vx, this.player.vy);
      if (moveMag > 0.25) {
        this._stepTimer = (this._stepTimer || 0) - dt;
        const sharpCut = prevVx * this.player.vx < -0.25;
        if (sharpCut && (this._squeakCooldown || 0) <= 0) {
          CourtSZN.audio.playFootstep(this.surface.id, true);
          this._squeakCooldown = 0.45;
        } else if (this._stepTimer <= 0) {
          CourtSZN.audio.playFootstep(this.surface.id, false);
          this._stepTimer = 0.28;
        }
      }
      if (this._squeakCooldown > 0) this._squeakCooldown -= dt;

      if (len > 0.1) {
        this.player.stamina = Math.max(15, this.player.stamina - (1.6 - ((this.player.stats.stamina - 50) / 49) * 0.85) * dt);
        if (this.surface.id === 'clay' && Math.random() < 0.25) {
          this._spawnSparks(this.player.x, this.player.y, 0.02, this.surface.dustColor, 1);
        }
      }

      // Update landing ring range indicator
      if (this.targetMarker.active) {
        const d = Math.hypot(this.ball.x - this.player.x, this.ball.y - this.player.y);
        this.targetMarker.inRange = d <= 0.48;
      }
    }

    _updatePlayerCharge(dt) {
      if (!this.player.charging) return;
      this.player.chargeVal += this.player.chargeDir * 1.35 * dt;
      if (this.player.chargeVal >= 1.0) {
        this.player.chargeVal = 1.0;
        this.player.chargeDir = -1;
      } else if (this.player.chargeVal <= 0.1) {
        this.player.chargeVal = 0.1;
        this.player.chargeDir = 1;
      }

      // Auto-release assist if ball is right at the player and about to pass behind them!
      if (this.ball.active && this.ball.lastHitter !== 'player' && this.ball.vy > 0) {
        const dist = Math.hypot(this.ball.x - this.player.x, this.ball.y - this.player.y);
        if (dist <= 0.19 && this.ball.y >= this.player.y - 0.05) {
          this._handleShotRelease(this.player.chargeShot);
        }
      }
    }

    _executeOpponentServe() {
      const side = this._getServeSide();
      const boxSign = side; // Opponent at -side serves diagonally to +side box
      const srv = this.opponent.stats.serve;
      const skill = (srv - 50) / 49;

      // Smart 2nd Serve AI: High-OVR pros play a safe spin 2nd serve instead of silly double faults!
      const isSecondServe = this.score.faults >= 1;
      const baseFaultRate = isSecondServe
        ? Math.max(0.005, 0.05 - skill * 0.045)
        : Math.max(0.03, 0.13 - skill * 0.09);
      const isFault = Math.random() < baseFaultRate;

      const targetX = boxSign * (0.25 + Math.random() * 0.56);
      const isBigServer = this.opponent.aiStyle === 'big_server';
      const targetY = isFault ? 0.66 : isSecondServe ? 0.30 + Math.random() * 0.14 : 0.34 + Math.random() * 0.14;
      const flightTime = (isSecondServe ? 0.94 : (0.86 - skill * 0.22) * (isBigServer ? 0.90 : 1.0)) * (isFault ? 0.92 : 1.0);

      this.opponent.swingTimer = 0.24;
      this.opponent.swingSide = 1;
      this.opponent.rushNet = this.opponent.aiStyle === 'serve_volley' && !isSecondServe && Math.random() < 0.65;
      this._launchBall(this.opponent.x, this.opponent.y + 0.05, 0.34, targetX, targetY, flightTime, isSecondServe ? 'slice' : 'topspin', 'opponent', !isSecondServe && skill > 0.7 ? 'perfect' : 'good', true, side);
      this.phase = 'rally';
      CourtSZN.audio.playHit('good', true);
    }

    _updateOpponentAI(dt) {
      const ai = this.opponent;
      const skill = (ai.ovr - 50) / 49; // 0.0 at 50 OVR -> 1.0 at 99 OVR

      if (ai.aiReactionTimer > 0) {
        ai.aiReactionTimer -= dt;
      } else if (this.ball.active && this.ball.vy < 0 && this.ball.lastHitter === 'player') {
        // Intercept ball at predicted bounce or deep recovery
        ai.aiTargetX = Math.max(-1.28, Math.min(1.28, this.ball.targetX));
        ai.aiTargetY = Math.max(-1.26, Math.min(-0.22, this.ball.targetY - 0.08));
      } else {
        // Recover cleanly toward center baseline (or rush the net for Serve-and-Volley specialists!)
        ai.aiTargetX = 0;
        ai.aiTargetY = ai.rushNet ? -0.46 : ai.aiStyle === 'clay_grinder' ? -1.06 : -0.96;
      }

      const dx = ai.aiTargetX - ai.x;
      const dy = ai.aiTargetY - ai.y;
      const distToTarget = Math.hypot(dx, dy);

      // Authentic Opponent Stamina Drain & Fatigue Factor!
      const aiStamStat = (ai.stats && ai.stats.stamina) || ai.ovr;
      const aiStamFactor = 0.84 + 0.16 * ((ai.stamina || 100) / 100);
      const styleSpeedBonus = ai.aiStyle === 'counterpuncher' ? 1.04 : 1.0;
      const aiSpeed = (0.86 + ((ai.stats.speed - 50) / 49) * 0.66) * this.diffMult.speed * aiStamFactor * styleSpeedBonus;
      if (distToTarget > 0.04) {
        const step = Math.min(distToTarget, aiSpeed * dt);
        ai.vx = (dx / distToTarget) * aiSpeed;
        ai.vy = (dy / distToTarget) * aiSpeed;
        ai.x += (dx / distToTarget) * step;
        ai.y += (dy / distToTarget) * step;
        if (distToTarget > 0.12) {
          const drain = (1.55 - ((aiStamStat - 50) / 49) * 0.72) * dt;
          ai.stamina = Math.max(18, (ai.stamina || 100) - drain);
        }
      } else {
        ai.vx = 0;
        ai.vy = 0;
      }

      // AI Swing check when ball enters reach on far side
      if (this.ball.active && this.ball.lastHitter === 'player' && this.ball.y < -0.05 && this.ball.bounces <= 1) {
        const bDist = Math.hypot(this.ball.x - ai.x, this.ball.y - ai.y);
        const aiReach = Math.min(0.32, (0.21 + skill * 0.085) * Math.min(1.04, this.diffMult.speed + 0.08));
        // Let serve bounce once before returning!
        const canReturn = !this.ball.isServe || this.ball.bounces >= 1;
        if (canReturn && bDist <= aiReach && this.ball.z <= 0.48) {
          this._executeOpponentShot(skill, bDist, aiReach);
        }
      }
    }

    _executeOpponentShot(skill, bDist = 0.15, aiReach = 0.28) {
      const ai = this.opponent;
      ai.swingTimer = 0.24;
      ai.swingSide = this.ball.x >= ai.x ? 1 : -1;
      ai.stamina = Math.max(18, (ai.stamina || 100) - 2.6);

      // Tactical Tennis AI: attacks short balls, uses angles, occasional drop shots & lobs!
      const openSide = this.player.x > 0 ? -1 : 1;
      const isShortBall = this.ball.y > -0.58;
      const spread = (isShortBall ? 0.56 : 0.42) + skill * 0.42;
      let targetX = openSide * (0.28 + Math.random() * spread);
      if (Math.random() > 0.42 + skill * 0.45) {
        targetX = (Math.random() - 0.5) * 1.35;
      }
      const maxInX = this.isDoubles ? 1.24 : 0.92;
      targetX = Math.max(-maxInX, Math.min(maxInX, targetX));

      let shotType = 'topspin';
      let targetY = isShortBall ? 0.72 + Math.random() * 0.24 : 0.60 + Math.random() * 0.30;
      if (ai.aiStyle === 'clay_grinder') {
        targetY = Math.min(0.95, targetY + 0.08);
      }
      if (ai.y > -0.56 && this.ball.bounces === 0) {
        shotType = 'volley';
        targetY = 0.56 + Math.random() * 0.24;
      } else if (this.player.y < 0.52 && Math.random() < 0.36 + skill * 0.24) {
        shotType = 'lob';
        targetY = 0.88;
      } else if (this.player.y > 1.02 && (ai.aiStyle === 'drop_artist' ? Math.random() < 0.26 : skill > 0.55 && Math.random() < 0.14)) {
        shotType = 'drop';
        targetY = 0.25 + Math.random() * 0.10;
      } else if (skill > 0.42 && Math.random() < (ai.aiStyle === 'serve_volley' ? 0.24 : 0.16)) {
        shotType = 'slice';
        targetY = 0.44 + Math.random() * 0.22;
      }
      ai.rushNet = ai.aiStyle === 'serve_volley' && (isShortBall || shotType === 'slice') && Math.random() < 0.55;

      // Authentic Forced + Unforced Error & Rally Fatigue Model (challenging yet human — never an infinite 0%-error wall!)
      const isHeavyIncoming = this.ball.quality === 'perfect' || this.ball.shotType === 'smash' || this.ball.shotType === 'volley';
      const isStretched = Math.abs(this.ball.x) > 0.72 || bDist > aiReach * 0.70 || Math.hypot(ai.vx, ai.vy) > 1.05;
      const rallyFatigue = Math.max(0, (this.matchStats.rallyCount || 0) - 6) * 0.025;
      const lowStamPenalty = (ai.stamina || 100) < 45 ? 0.075 : 0;

      let baseErr = 0.095 - skill * 0.045; // 9.5% at 50 OVR -> 5.0% at 99 OVR
      if (isHeavyIncoming) baseErr += this.ball.shotType === 'smash' ? 0.14 : 0.09;
      if (isStretched) baseErr += 0.075;
      if (isShortBall && Math.abs(targetX) > 0.75) baseErr += 0.04; // Going for lines carries real risk!
      baseErr += rallyFatigue + lowStamPenalty;

      const errorChance = Math.min(0.46, Math.max(0.045, baseErr * this.diffMult.error));
      let forceNetError = false;
      if (Math.random() < errorChance) {
        const roll = Math.random();
        if (roll < 0.36) {
          // Into the net!
          forceNetError = true;
        } else if (roll < 0.70) {
          // Slightly long past baseline!
          targetY = 1.12 + Math.random() * 0.14;
        } else {
          // Wide past sideline (respecting doubles alleys!)
          const outX = (this.isDoubles ? 1.46 : 1.10) + Math.random() * 0.10;
          targetX = targetX >= 0 ? outX : -outX;
        }
      }

      const pwrSkill = (ai.stats.power - 50) / 49;
      let flightTime = ((1.12 - pwrSkill * 0.26) * this.diffMult.power) / this.surface.ballSpeedMult;
      if (isShortBall) flightTime *= 0.92;
      if (shotType === 'lob') flightTime = 1.35;
      if (shotType === 'slice') flightTime *= 1.08;
      if (shotType === 'drop') flightTime = 0.76;

      const quality = !forceNetError && skill > 0.70 && Math.random() < 0.34 ? 'perfect' : 'good';
      ai.lastSwingQuality = quality;
      this.matchStats.rallyCount++;

      if (forceNetError) {
        // Launch a realistic low ball that clips directly into the net!
        const b = this.ball;
        b.active = true;
        b.x = this.ball.x;
        b.y = this.ball.y;
        b.z = Math.max(0.10, this.ball.z);
        b.bounces = 0;
        b.lastHitter = 'opponent';
        b.shotType = shotType;
        b.quality = 'late';
        b.isServe = false;
        b.targetX = b.x;
        b.targetY = 0;
        b.trail = [];
        const tNet = Math.max(0.28, Math.abs(b.y) / 1.85);
        b.gravity = 1.9;
        b.spinX = 0;
        b.vx = (targetX * 0.5 - b.x) / (tNet * 1.8);
        b.vy = (0.04 - b.y) / tNet;
        b.vz = (NET_HEIGHT * 0.52 - b.z + 0.5 * b.gravity * tNet * tNet) / tNet;
        this.targetMarker.active = false;
      } else {
        this._launchBall(this.ball.x, this.ball.y, Math.max(0.12, this.ball.z), targetX, targetY, flightTime, shotType, 'opponent', quality, false, 1);
      }
      CourtSZN.audio.playHit(quality, false, shotType);
    }

    // 2v2 Doubles AI for Player's Partner (Net/Half coverage) & 2nd Opponent!
    _updateDoublesAI(dt) {
      // 1. Player's Partner covers the opposite horizontal lane of the player & volleys balls on their side!
      if (this.partner) {
        const pt = this.partner;
        const skill = (pt.ovr - 50) / 49;
        const ballComing = this.ball.active && this.ball.vy > 0 && this.ball.lastHitter === 'opponent';
        const partnerCloser =
          ballComing &&
          Math.hypot(this.ball.targetX - pt.x, this.ball.targetY - pt.y) + 0.22 <
            Math.hypot(this.ball.targetX - this.player.x, this.ball.targetY - this.player.y);

        if (partnerCloser && !this.ball.isServe) {
          pt.aiTargetX = Math.max(-1.32, Math.min(1.32, this.ball.targetX));
          pt.aiTargetY = Math.max(0.22, Math.min(1.12, this.ball.targetY));
        } else {
          pt.aiTargetX = this.player.x >= 0 ? -0.62 : 0.62;
          pt.aiTargetY = 0.42;
        }

        const dx = pt.aiTargetX - pt.x;
        const dy = pt.aiTargetY - pt.y;
        const d = Math.hypot(dx, dy);
        const spd = 1.05 + skill * 0.55;
        if (d > 0.05) {
          pt.vx = (dx / d) * spd;
          pt.vy = (dy / d) * spd;
          pt.x += (dx / d) * Math.min(d, spd * dt);
          pt.y += (dy / d) * Math.min(d, spd * dt);
        } else {
          pt.vx = 0; pt.vy = 0;
        }

        // Partner hits ball if it comes right into their reach!
        if (ballComing && !this.ball.isServe && this.ball.y > 0.08 && this.ball.bounces <= 1) {
          const bDist = Math.hypot(this.ball.x - pt.x, this.ball.y - pt.y);
          const pDist = Math.hypot(this.ball.x - this.player.x, this.ball.y - this.player.y);
          if (bDist <= 0.36 && bDist + 0.14 < pDist && this.ball.z <= 0.52) {
            pt.swingTimer = 0.24;
            pt.swingSide = this.ball.x >= pt.x ? 1 : -1;
            const tx = (Math.random() > 0.5 ? 1 : -1) * (0.45 + Math.random() * 0.72);
            const ty = -0.68 - Math.random() * 0.22;
            const ft = (0.86 - skill * 0.16) / this.surface.ballSpeedMult;
            this._launchBall(this.ball.x, this.ball.y, Math.max(0.14, this.ball.z), tx, ty, ft, pt.y < 0.52 ? 'slice' : 'topspin', 'player', 'good', false, 1);
            this.targetMarker.active = false;
            this._addPopup(pt.x, pt.y, 0.35, 'PARTNER VOLE!', '#38bdf8', false);
            CourtSZN.audio.playHit('good', false);
          }
        }
      }

      // 2. Second Opponent covers net/opposite lane of main opponent
      if (this.opp2) {
        const o2 = this.opp2;
        const skill = (o2.ovr - 50) / 49;
        const ballComing = this.ball.active && this.ball.vy < 0 && this.ball.lastHitter === 'player';
        const o2Closer =
          ballComing &&
          Math.hypot(this.ball.targetX - o2.x, this.ball.targetY - o2.y) + 0.15 <
            Math.hypot(this.ball.targetX - this.opponent.x, this.ball.targetY - this.opponent.y);

        if (o2Closer && !this.ball.isServe) {
          o2.aiTargetX = Math.max(-1.32, Math.min(1.32, this.ball.targetX));
          o2.aiTargetY = Math.max(-1.15, Math.min(-0.22, this.ball.targetY));
        } else {
          o2.aiTargetX = this.opponent.x >= 0 ? -0.62 : 0.62;
          o2.aiTargetY = -0.42;
        }

        const dx = o2.aiTargetX - o2.x;
        const dy = o2.aiTargetY - o2.y;
        const d = Math.hypot(dx, dy);
        const spd = (0.94 + skill * 0.52) * this.diffMult.speed;
        if (d > 0.05) {
          o2.vx = (dx / d) * spd;
          o2.vy = (dy / d) * spd;
          o2.x += (dx / d) * Math.min(d, spd * dt);
          o2.y += (dy / d) * Math.min(d, spd * dt);
        } else {
          o2.vx = 0; o2.vy = 0;
        }

        if (ballComing && !this.ball.isServe && this.ball.y < -0.08 && this.ball.bounces <= 1) {
          const bDist = Math.hypot(this.ball.x - o2.x, this.ball.y - o2.y);
          if (bDist <= 0.32 && this.ball.z <= 0.5) {
            o2.swingTimer = 0.24;
            o2.swingSide = this.ball.x >= o2.x ? 1 : -1;
            const o2ErrChance = Math.min(0.35, ((this.ball.quality === 'perfect' ? 0.16 : 0.08) + Math.max(0, this.matchStats.rallyCount - 6) * 0.02) * this.diffMult.error);
            let tx = (Math.random() - 0.5) * 2.1;
            let ty = 0.58 + Math.random() * 0.32;
            if (Math.random() < o2ErrChance) {
              tx = tx >= 0 ? 1.48 : -1.48;
            } else {
              tx = Math.max(-1.26, Math.min(1.26, tx));
            }
            const ft = ((0.98 - skill * 0.18) * this.diffMult.power) / this.surface.ballSpeedMult;
            this.matchStats.rallyCount++;
            this._launchBall(this.ball.x, this.ball.y, Math.max(0.14, this.ball.z), tx, ty, ft, 'topspin', 'opponent', 'good', false, 1);
            CourtSZN.audio.playHit('good', false);
          }
        }
      }
    }

    _updateBall(dt) {
      const b = this.ball;
      if (!b.active) return;

      const prevY = b.y;
      if (b.bounces === 0 && b.spinX) {
        b.vx += b.spinX * dt;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vz -= b.gravity * dt;
      b.z += b.vz * dt;

      // Record trail
      b.trail.push({ x: b.x, y: b.y, z: Math.max(0, b.z) });
      if (b.trail.length > 10) b.trail.shift();

      // Net collision check (with authentic Tennis LET rule for serves clipping the top tape!)
      if ((prevY < 0 && b.y >= 0) || (prevY > 0 && b.y <= 0)) {
        if (b.z < NET_HEIGHT) {
          CourtSZN.audio.playNet();
          this._spawnSparks(b.x, 0, b.z, '#ffffff', 6);
          // Authentic LET Serve: clips top cord (within 0.04m of tape) -> Replay serve without fault!
          if (this.mode === 'match' && b.isServe && b.z >= NET_HEIGHT - 0.045) {
            b.active = false;
            this._showBanner('LET • SERVİS TEKRAR', '#38bdf8', 1.25);
            this._setCommentary('LET! Top file bandına sürttü — servis tekrarlanıyor.');
            this.phase = 'point_end';
            this.phaseTimer = 1.05;
            this._pendingSecondServe = true; // Preserve current fault count (do not add a fault!)
            return;
          }
          b.vx *= 0.2;
          b.vy *= -0.15;
          b.vz = 0.1;
          if (this.mode === 'drill') {
            this._addPopup(b.x, 0, 0.25, 'FİLE!', '#ef4444', false);
            this.drill.streak = 0;
            this._endDrillShot();
          } else if (b.isServe) {
            // Authentic Tennis Rule: 1st serve into net is a FAULT (2nd serve), not an instant lost point!
            this._handleServeFault('FİLE FAULÜ • 2. SERVİS');
          } else {
            this._resolveOutOrNet(b.lastHitter === 'player' ? 'opponent' : 'player', 'FİLEDE KALDI!');
          }
          return;
        }
      }

      // Ground bounce check
      if (b.z <= 0) {
        b.z = 0;
        b.bounces++;
        this.bounceEffect = { x: b.x, y: b.y, timer: 0.35 };
        CourtSZN.audio.playBounce(this.surface.id);
        this._spawnSparks(b.x, b.y, 0.01, this.surface.dustColor, this.surface.bounceParticles || 7);

        if (b.bounces === 1) {
          // Drill mode target check!
          if (this.mode === 'drill') {
            if (b.lastHitter === 'player') {
              this._evaluateDrillBounce(b.x, b.y, b.quality);
              return;
            }
          } else {
            // Check IN or OUT on 1st bounce!
            const inBounds = this._isFirstBounceIn(b);
            if (!inBounds) {
              // Hawk-Eye Challenge opportunity on close player OUT calls!
              if (b.lastHitter === 'player' && this.score.challenges > 0) {
                const distOut = this._calcOutDistance(b);
                if (distOut <= 0.16) {
                  b.active = false;
                  const overturnChance = distOut < 0.08 ? 0.48 : 0.28;
                  const overturned = Math.random() < overturnChance;
                  const mm = Math.max(1, Math.round((overturned ? Math.random() * 6 + 1 : distOut * 65 + 1.5) * 10) / 10);
                  this.pendingChallenge = {
                    x: b.x,
                    y: b.y,
                    distOut,
                    isServe: b.isServe,
                    overturned,
                    mm,
                    surfaceColor: this.surface.courtColor,
                    outerColor: this.surface.outerColor,
                    lineColor: this.surface.lineColor,
                  };
                  this.phase = 'challenge_prompt';
                  this.phaseTimer = 3.8;
                  CourtSZN.audio.playFault();
                  this._addPopup(b.x, b.y, 0.25, 'DIŞARI? (ÇOK YAKIN!)', '#facc15', true);
                  this._setCommentary('ÇOK YAKIN ÇİZGİ TOPU! Şahin Gözü ile itiraz edebilirsin!');
                  this._emitHud();
                  return;
                }
              }
              if (b.isServe) {
                this._handleServeFault();
              } else {
                const winner = b.lastHitter === 'player' ? 'opponent' : 'player';
                this._resolveOutOrNet(winner, 'DIŞARI (OUT)!');
              }
              return;
            }
          }
        } else if (b.bounces >= 2) {
          // Double bounce -> Point won by last hitter!
          if (this.mode === 'drill') {
            if (b.lastHitter === 'machine') {
              this._addPopup(b.x, b.y, 0.2, 'KAÇTI!', '#ef4444', false);
              this.drill.streak = 0;
            }
            this._endDrillShot();
            return;
          }

          const winner = b.lastHitter;
          const isAce = b.isServe && this.matchStats.rallyCount === 0;
          this._awardPoint(winner, isAce ? 'ace' : 'winner');
          return;
        }

        // Authentic surface + spin bounce physics!
        let rest = this.surface.bounceRestitution;
        let fric = this.surface.bounceFriction;
        const kick = this.surface.topspinKick || 1.08;
        const skid = this.surface.sliceSkid || 1.04;
        if (b.shotType === 'topspin') {
          rest *= kick;
          fric *= 1.04;
        } else if (b.shotType === 'smash') {
          rest *= 1.18;
          fric *= 1.08;
        } else if (b.shotType === 'volley') {
          rest *= 0.80;
          fric *= 0.96;
        } else if (b.shotType === 'slice') {
          rest *= 0.68 / Math.max(0.85, skid * 0.92);
          fric *= 0.86 * skid;
        } else if (b.shotType === 'drop') {
          rest *= 0.52;
          fric *= 0.46;
        }

        b.vz = Math.abs(b.vz) * rest;
        b.vx *= fric;
        b.vy *= fric;
        b.spinX = 0;
      }

      // Safety out-of-arena bounds
      if (Math.abs(b.x) > 2.2 || Math.abs(b.y) > 2.1) {
        if (this.mode === 'drill') {
          this._endDrillShot();
        } else {
          const winner = b.bounces >= 1 ? b.lastHitter : b.lastHitter === 'player' ? 'opponent' : 'player';
          this._awardPoint(winner, 'winner');
        }
      }
    }

    _isFirstBounceIn(b) {
      const margin = 0.04; // Generous line-call feel
      if (b.isServe) {
        // Must land in opponent's diagonal service box
        if (b.lastHitter === 'player') {
          const inY = b.y <= 0 && b.y >= -0.52 - margin;
          const inX = b.serveSide > 0 ? b.x <= margin && b.x >= -1.0 - margin : b.x >= -margin && b.x <= 1.0 + margin;
          return inY && inX;
        } else {
          const inY = b.y >= 0 && b.y <= 0.52 + margin;
          const inX = b.serveSide > 0 ? b.x >= -margin && b.x <= 1.0 + margin : b.x <= margin && b.x >= -1.0 - margin;
          return inY && inX;
        }
      }
      // Regular rally shot: Singles uses ±1.0, 2v2 Doubles uses wide alleys ±1.34!
      const xLim = (this.isDoubles ? 1.34 : 1.0) + margin;
      if (b.lastHitter === 'player') {
        return b.y <= 0 && b.y >= -1.0 - margin && Math.abs(b.x) <= xLim;
      } else {
        return b.y >= 0 && b.y <= 1.0 + margin && Math.abs(b.x) <= xLim;
      }
    }

    _calcOutDistance(b) {
      const margin = 0.04;
      if (b.isServe) {
        const yMin = -0.52 - margin;
        const yOver = b.y < yMin ? yMin - b.y : b.y > 0 ? b.y : 0;
        let xOver = 0;
        if (b.serveSide > 0) {
          if (b.x > margin) xOver = b.x - margin;
          else if (b.x < -1.0 - margin) xOver = -1.0 - margin - b.x;
        } else {
          if (b.x < -margin) xOver = -margin - b.x;
          else if (b.x > 1.0 + margin) xOver = b.x - (1.0 + margin);
        }
        return Math.hypot(xOver, yOver);
      }
      const xLim = (this.isDoubles ? 1.34 : 1.0) + margin;
      const xOver = Math.max(0, Math.abs(b.x) - xLim);
      const yOver = b.y < -1.0 - margin ? -1.0 - margin - b.y : b.y > 0 ? b.y : 0;
      return Math.hypot(xOver, yOver);
    }

    _evaluateDrillBounce(x, y, quality) {
      const t = this.drill.target;
      const inCourt = y <= 0 && y >= -1.04 && Math.abs(x) <= 1.04;
      if (t && Math.hypot(x - t.x, y - t.y) <= t.radius + 0.08) {
        this.drill.hits++;
        this.drill.streak++;
        const pts = (quality === 'perfect' ? 150 : 100) + this.drill.streak * 20;
        this.drill.score += pts;
        this._spawnSparks(x, y, 0.05, '#facc15', 14);
        this._addPopup(x, y, 0.25, `HEDEF! +${pts}`, '#4ade80', true);
        this._setCommentary(`TAM İSABET! Seri: ${this.drill.streak}x — Toplam: ${this.drill.score}`);
        CourtSZN.audio.playTargetHit();
      } else if (inCourt) {
        this.drill.score += 35;
        this.drill.streak = 0;
        this._addPopup(x, y, 0.2, '+35 İÇERİ', '#facc15', false);
      } else {
        this.drill.streak = 0;
        this._addPopup(x, y, 0.2, 'DIŞARI!', '#ef4444', false);
        CourtSZN.audio.playFault();
      }
      this._endDrillShot();
    }

    _endDrillShot() {
      this.ball.active = false;
      this.phase = 'point_end';
      this.phaseTimer = 0.75;
      this._emitHud();
    }

    _handleServeFault(customBanner) {
      this.ball.active = false;
      this.score.faults++;
      CourtSZN.audio.playFault();

      if (this.score.faults >= 2) {
        // Double fault!
        const winner = this.score.server === 'player' ? 'opponent' : 'player';
        if (this.score.server === 'player') {
          this.matchStats.doubleFaults++;
          this._adjustGrade(-8);
          this._setCommentary(pickRand(CourtSZN.data.COMMENTARY.doubleFault));
        } else {
          this._setCommentary('RAKİP ÇİFT HATA YAPTI! BEDAVA PUAN!');
        }
        this._showBanner('ÇİFT HATA!', '#ef4444', 1.3);
        this._awardPoint(winner, 'double_fault');
      } else {
        this._showBanner(customBanner || 'FAUL • 2. SERVİS', '#f97316', 1.1);
        this._setCommentary(pickRand(CourtSZN.data.COMMENTARY.fault));
        this.phase = 'point_end';
        this.phaseTimer = 1.05;
        this._pendingSecondServe = true;
      }
    }

    _resolveOutOrNet(winner, label) {
      this.ball.active = false;
      CourtSZN.audio.playFault();
      this._haptic(winner === 'opponent' ? [12, 24, 12] : 14);
      this._addPopup(this.ball.x, this.ball.y, 0.25, label, winner === 'player' ? '#4ade80' : '#ef4444', true);
      if (winner === 'opponent') {
        this.matchStats.unforcedErrors++;
        this._adjustGrade(-5);
        this._setCommentary(label.includes('FİLE') ? 'Top filede kaldı — puan rakibe gitti.' : 'Top çizginin dışına düştü — puan rakibin.');
      } else {
        this._setCommentary(label.includes('FİLE') ? 'RAKİP FİLEYE TAKTI! Puan senin!' : 'RAKİP DIŞARI VURDU! Puan senin!');
      }
      this._awardPoint(winner, 'error');
    }

    _awardPoint(winner, reason) {
      this.ball.active = false;
      this.targetMarker.active = false;
      this.player.charging = false;

      if (winner === 'player') {
        this.score.pPts++;
        this.opponent.sadTimer = 0.95;
        if (reason === 'ace') {
          this.player.kneelTimer = 1.1;
        } else {
          this.player.celebrateTimer = 0.95;
        }
        this.crowdExcitement = 1.0;
        if (reason === 'ace') {
          this.matchStats.aces++;
          this._adjustGrade(10);
          this._showBanner('⚡ ACE!!', '#4ade80', 1.35);
          this.ledFlash = 'ACE!!';
          this.ledFlashTimer = 1.8;
          this._setCommentary(pickRand(CourtSZN.data.COMMENTARY.ace));
          CourtSZN.audio.playCrowdRoar(1.45);
        } else if (reason === 'winner') {
          this.matchStats.winners++;
          this._adjustGrade(7);
          this.ledFlash = 'WINNER!';
          this.ledFlashTimer = 1.5;
          CourtSZN.audio.playCrowdRoar(1.25);
          const line =
            this.ball.shotType === 'drop'
              ? pickRand(CourtSZN.data.COMMENTARY.dropWinner)
              : this.ball.shotType === 'lob'
              ? pickRand(CourtSZN.data.COMMENTARY.lobWinner)
              : pickRand(CourtSZN.data.COMMENTARY.winner);
          this._setCommentary(line);
        } else {
          this._adjustGrade(4);
        }
        CourtSZN.audio.playPointWin();
      } else {
        this.score.oPts++;
        this.player.sadTimer = 0.95;
        this.opponent.celebrateTimer = 0.95;
        this._adjustGrade(-4);
        if (reason !== 'double_fault') {
          this._setCommentary(pickRand(CourtSZN.data.COMMENTARY.opponentWin));
        }
        CourtSZN.audio.playPointLose();
      }

      // Check Game / Tiebreak win
      let gameWinner = null;
      if (this.score.tiebreak) {
        // Authentic 10-pt Super Tiebreak in deciding sets, 7-pt in 6-game sets, 5-pt in quick formats!
        const tbTarget = this.score.isSuperTiebreak ? 10 : this.gamesToWin >= 6 ? 7 : 5;
        if (this.score.pPts >= tbTarget && this.score.pPts - this.score.oPts >= 2) gameWinner = 'player';
        else if (this.score.oPts >= tbTarget && this.score.oPts - this.score.pPts >= 2) gameWinner = 'opponent';
        const totalTb = this.score.pPts + this.score.oPts;
        if (totalTb % 2 === 1) {
          this.score.server = this.score.server === 'player' ? 'opponent' : 'player';
        }
        if (!gameWinner && totalTb > 0 && totalTb % 6 === 0) {
          this.player.stamina = Math.min(100, this.player.stamina + 10);
          this.opponent.stamina = Math.min(100, this.opponent.stamina + 10);
          this._showBanner('🔄 TIEBREAK SAHA DEĞİŞİMİ', '#38bdf8', 1.25);
        }
      } else {
        // Authentic Tennis Scoring in ALL match formats: 0, 15, 30, 40 -> Deuce -> Advantage (win by 2)!
        if (this.score.pPts >= 4 && this.score.pPts - this.score.oPts >= 2) gameWinner = 'player';
        else if (this.score.oPts >= 4 && this.score.oPts - this.score.pPts >= 2) gameWinner = 'opponent';
      }

      if (gameWinner) {
        if (gameWinner === 'player') {
          this.score.pGames++;
          this.player.kneelTimer = 1.25;
          this._adjustGrade(8);
          CourtSZN.audio.playGameWin();
          this._showBanner('🏆 OYUN SENİN!', '#4ade80', 1.45);
          this.ledFlash = 'GAME WON!';
          this.ledFlashTimer = 1.8;
        } else {
          this.score.oGames++;
          this._showBanner('OYUN RAKİBİN', '#ef4444', 1.45);
        }
        this.score.pPts = 0;
        this.score.oPts = 0;

        // Authentic Tiebreak Server Rule: after a tiebreak, the receiver of the 1st tiebreak point serves first in the next set!
        if (this.score.tiebreak) {
          this.score.server = this.score.tiebreakFirstServer === 'player' ? 'opponent' : 'player';
        } else {
          this.score.server = this.score.server === 'player' ? 'opponent' : 'player';
        }

        // Check Set Win (Authentic 6-game win-by-2 or Tiebreak / Super Tiebreak winner!)
        let setWinner = null;
        if (this.score.tiebreak) {
          setWinner = gameWinner;
          this.score.tiebreak = false;
          this.score.isSuperTiebreak = false;
        } else if (this.gamesToWin >= 6) {
          if (this.score.pGames >= 6 && this.score.pGames - this.score.oGames >= 2) setWinner = 'player';
          else if (this.score.oGames >= 6 && this.score.oGames - this.score.pGames >= 2) setWinner = 'opponent';
          else if (this.score.pGames === 6 && this.score.oGames === 6) {
            this.score.tiebreak = true;
            this.score.tiebreakFirstServer = this.score.server;
            this.score.challenges = Math.min(4, this.score.challenges + 1);
            const isDecidingSet =
              this.setsToWin >= 2 &&
              this.score.pSets === this.setsToWin - 1 &&
              this.score.oSets === this.setsToWin - 1;
            this.score.isSuperTiebreak = isDecidingSet;
            if (isDecidingSet) {
              this._showBanner('🔥 SUPER TIEBREAK! (10 PUAN)', '#facc15', 1.75);
              this._setCommentary('KARAR SETİ 6-6! İLK 10 PUANA (2 FARKLA) ULAŞAN MAÇI ALIR!');
            } else {
              this._showBanner('TIEBREAK! (7 PUAN)', '#facc15', 1.6);
              this._setCommentary('6-6 TIEBREAK! İLK 7 PUANA (2 FARKLA) ULAŞAN SETİ ALIR!');
            }
          }
        } else {
          if (this.score.pGames >= this.gamesToWin) setWinner = 'player';
          else if (this.score.oGames >= this.gamesToWin) setWinner = 'opponent';
          else if (this.score.pGames === this.gamesToWin - 1 && this.score.oGames === this.gamesToWin - 1) {
            this.score.tiebreak = true;
            this.score.tiebreakFirstServer = this.score.server;
            this.score.challenges = Math.min(4, this.score.challenges + 1);
            this.score.isSuperTiebreak = false;
            this._showBanner('TIEBREAK! (5 PUAN)', '#facc15', 1.5);
            this._setCommentary('TIEBREAK! İLK 5 PUANA (2 FARKLA) ULAŞAN SETİ ALIR!');
          }
        }

        // Authentic Odd-Game Changeover (1-0, 2-1, 3-2...): short breather + stamina recovery!
        if (!setWinner && !this.score.tiebreak && (this.score.pGames + this.score.oGames) % 2 === 1) {
          this.player.stamina = Math.min(100, this.player.stamina + 18);
          this.opponent.stamina = Math.min(100, this.opponent.stamina + 18);
          this._setCommentary('🔄 SAHA DEĞİŞİMİ! Kısa mola — oyuncular +%18 enerji topladı.');
        }

        if (setWinner) {
          this.score.setHistory.push(`${this.score.pGames}-${this.score.oGames}`);
          if (setWinner === 'player') {
            this.score.pSets++;
            this._showBanner(`🔥 SET SENİN! (${this.score.pSets}-${this.score.oSets})`, '#4ade80', 1.7);
            this.ledFlash = 'SET WON!';
            this.ledFlashTimer = 2.0;
          } else {
            this.score.oSets++;
            this._showBanner(`SET RAKİBİN (${this.score.pSets}-${this.score.oSets})`, '#ef4444', 1.7);
          }

          // Check Match Win!
          const pWonMatch = this.score.pSets >= this.setsToWin;
          const oWonMatch = this.score.oSets >= this.setsToWin;

          if (pWonMatch || oWonMatch) {
            this.phase = 'match_over';
            const won = pWonMatch;
            if (won) CourtSZN.audio.playMatchWin();
            else CourtSZN.audio.playPointLose();
            this._emitHud();

            const grade = getGradeInfo(this.gradeScore);
            setTimeout(() => {
              if (this.callbacks.onMatchComplete) {
                this.callbacks.onMatchComplete({
                  won,
                  pSets: this.score.pSets,
                  oSets: this.score.oSets,
                  setHistory: [...this.score.setHistory],
                  pGames: this.score.pGames,
                  oGames: this.score.oGames,
                  setsToWin: this.setsToWin,
                  grade: grade.label,
                  gradeMult: grade.mult,
                  gradeColor: grade.color,
                  stats: { ...this.matchStats },
                  rival: this.rival,
                  surface: this.surface.id,
                  isTournament: !!this.config.isTournament,
                  tournamentRound: this.config.tournamentRound || 0,
                  objective: this.config.objective || null,
                });
              }
            }, 950);
            return;
          }

          // Start Next Set! Reset per-set games, stamina boost, and 3 Hawk-Eye challenges!
          this.score.pGames = 0;
          this.score.oGames = 0;
          this.score.challenges = 3;
          this.player.stamina = Math.min(100, this.player.stamina + 25);
          this.opponent.stamina = Math.min(100, this.opponent.stamina + 25);
          this._setCommentary(`YENİ SET BAŞLIYOR! Set Skoru: ${this.score.pSets} - ${this.score.oSets} • 🦅 3 Şahin Gözü hakkı yenilendi!`);
        }
      } else {
        // Authentic Break Point / Set Point / Match Point / Deuce / Advantage Callouts!
        if (!this.score.tiebreak) {
          const pCanWinGame = this.score.pPts >= 3 && this.score.pPts > this.score.oPts;
          const pCanWinSet = pCanWinGame && (this.gamesToWin >= 6 ? this.score.pGames >= 5 && this.score.pGames > this.score.oGames : this.score.pGames === this.gamesToWin - 1);
          const pCanWinMatch = pCanWinSet && this.score.pSets === this.setsToWin - 1;
          if (pCanWinMatch) {
            this._showBanner('🏆 MATCH POINT!', '#facc15', 1.45);
            this.ledFlash = 'MATCH POINT!';
            this.ledFlashTimer = 2.0;
            this._setCommentary(pickRand(CourtSZN.data.COMMENTARY.matchPoint));
          } else if (pCanWinSet) {
            this._showBanner('⭐ SET POINT!', '#38bdf8', 1.4);
            this._setCommentary('SET PUANI! Bu puanı alırsan set senin!');
          } else if (pCanWinGame && this.score.server === 'opponent') {
            this._showBanner('🔥 BREAK POINT!', '#f97316', 1.4);
            this._setCommentary('BREAK POINT! Rakibin servisini kırma şansı!');
          } else if (this.score.pPts >= 3 && this.score.oPts >= 3) {
            if (this.score.pPts === this.score.oPts) {
              this._showBanner('DEUCE (40-40)', '#facc15', 1.15);
              this._setCommentary('DEUCE (40-40)! 2 fark yapan oyunu kazanır!');
            } else if (this.score.pPts > this.score.oPts) {
              this._setCommentary('AVANTAJ SENDE (AD)! Bir puan daha ve oyun senin!');
            } else {
              this._setCommentary('AVANTAJ RAKİPTE (AD)! Kritik savunma puanı!');
            }
          }
        }
      }

      this.phase = 'point_end';
      this.phaseTimer = 1.15;
      this._pendingSecondServe = false;
      this._emitHud();
    }

    // Authentic tennis point labels (0, 15, 30, 40, AD)
    _formatPoint(p, o) {
      if (this.score.tiebreak) return String(p);
      if (p >= 3 && o >= 3) {
        if (p === o) return '40';
        return p > o ? 'AD' : '40';
      }
      return POINTS_LABEL[Math.min(3, p)] || '40';
    }

    _spawnSparks(x, y, z, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 0.25 + Math.random() * 0.7;
        this.particles.push({
          x,
          y,
          z,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          vz: 0.25 + Math.random() * 0.55,
          size: 2 + Math.random() * 2,
          color,
          life: 0.28 + Math.random() * 0.22,
          maxLife: 0.5,
        });
      }
    }

    _addPopup(x, y, z, text, color, big = false) {
      // Prevent popup stacking: keep at most 1 active popup per court side!
      const isNear = y >= 0;
      this.popups = this.popups.filter((p) => (p.y >= 0) !== isNear);
      this.popups.push({ x, y, z, text, color, big, life: big ? 0.72 : 0.58 });
    }

    _showBanner(text, color = '#4ade80', duration = 1.25) {
      this.banner = { text, color, timer: duration };
    }

    _emitHud() {
      if (!this.callbacks.onHudUpdate) return;
      const grade = getGradeInfo(this.gradeScore);
      this.callbacks.onHudUpdate({
        mode: this.mode,
        pName: this.player.name,
        oName: this.mode === 'drill' ? 'TOP MAKİNESİ' : this.opponent.name,
        pOvr: this.player.ovr,
        oOvr: this.opponent.ovr,
        pSets: this.score.pSets,
        oSets: this.score.oSets,
        setsToWin: this.setsToWin,
        pGames: this.score.pGames,
        oGames: this.score.oGames,
        pPts: this._formatPoint(this.score.pPts, this.score.oPts),
        oPts: this._formatPoint(this.score.oPts, this.score.pPts),
        server: this.score.server,
        tiebreak: this.score.tiebreak,
        isSuperTiebreak: this.score.isSuperTiebreak,
        faults: this.score.faults,
        challenges: this.score.challenges,
        challengePrompt: this.phase === 'challenge_prompt' ? this.pendingChallenge : null,
        stamina: Math.round(this.player.stamina),
        oppStamina: Math.round(this.opponent.stamina || 100),
        grade: grade.label,
        gradeColor: grade.color,
        gradeMult: grade.mult,
        commentary: this.commentary,
        surfaceName: this.surface.name,
        drill: { ...this.drill },
        servingPrompt:
          this.mode === 'match' && this.phase === 'serve_prep' && this.score.server === 'player'
            ? this.player.servingPhase === 'ready'
              ? 'SERVİS İÇİN [SPACE / J] BAS!'
              : 'YEŞİL ALANDA TEKRAR [SPACE / J] BAS!'
            : null,
      });
    }

    _render() {
      const scoreInfo = {
        pSets: this.score.pSets,
        oSets: this.score.oSets,
        setsToWin: this.setsToWin,
        pGames: this.score.pGames,
        oGames: this.score.oGames,
        pPts: this._formatPoint(this.score.pPts, this.score.oPts),
        oPts: this._formatPoint(this.score.oPts, this.score.pPts),
        ledFlash: this.ledFlash,
        drillText: this.mode === 'drill' ? `SKOR ${this.drill.score} • x${this.drill.ballsLeft}` : null,
      };

      // Primary Real Three.js 3D WebGL + Retro Pixel Renderer!
      if (this.use3D && this.renderer3d) {
        const isTouchUI = document.body.classList.contains('mobile-native') || (document.getElementById('touch-controls-bar') && !document.getElementById('touch-controls-bar').classList.contains('hidden'));
        const btnHint = isTouchUI ? '[VUR]' : '[SPACE / J]';
        const servingPrompt =
          this.mode === 'match' && this.phase === 'serve_prep' && this.score.server === 'player'
            ? this.player.servingPhase === 'ready'
              ? this.score.faults === 1
                ? `2. SERVİS — ${btnHint} / SLICE / LOB (KİCK)`
                : `SERVİS — ${btnHint} / SLICE / LOB`
              : `YEŞİLDE BAS! (YÖN VER)`
            : null;
        const kAimX = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
        const aimX = Math.abs(this.analog.x) > 0.12 ? this.analog.x : kAimX;
        this.renderer3d.renderFrame({
          player: this.player,
          opponent: this.opponent,
          partner: this.partner,
          opp2: this.opp2,
          ball: this.ball,
          targetMarker: this.targetMarker,
          drillTarget: this.drill.target,
          particles: this.particles,
          bounceEffect: this.bounceEffect,
          impactEffect: this.impactEffect,
          popups: this.popups,
          banner: this.banner,
          scoreInfo,
          time: this.elapsed,
          crowdExcitement: this.crowdExcitement,
          shakeTime: this.shakeTime,
          shakeMag: this.shakeMag,
          mode: this.mode,
          phase: this.phase,
          greenZone: this._getGreenZone(this.phase === 'serve_prep'),
          servingPrompt,
          aimX,
        });
        return;
      }

      const ctx = this.ctx;
      const S = CourtSZN.sprites;

      ctx.save();
      if (this.shakeTime > 0) {
        const dx = (Math.random() - 0.5) * this.shakeMag * 2;
        const dy = (Math.random() - 0.5) * this.shakeMag * 2;
        ctx.translate(Math.round(dx), Math.round(dy));
      }

      // 1. Court & Stadium
      S.drawCourtEnvironment(ctx, this.surface, this.elapsed, this.crowdExcitement, scoreInfo);

      // 2. Drill target (if drill)
      if (this.mode === 'drill') {
        S.drawDrillTarget(ctx, this.drill.target, this.elapsed);
      }

      // 3. Far Opponent (behind net)
      if (this.mode === 'match') {
        S.drawPixelPlayer(ctx, this.opponent, false, this.elapsed);
      } else {
        // Draw crisp pixel ball machine at far baseline
        const mp = S.project(0, -0.96, 0);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(Math.round(mp.x - 10), Math.round(mp.y - 14), 20, 14);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(Math.round(mp.x - 8), Math.round(mp.y - 12), 16, 4);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(Math.round(mp.x - 3), Math.round(mp.y - 7), 6, 4);
      }

      // 4. Ball if behind net
      if (this.ball.active && this.ball.y < 0) {
        S.drawBallAndEffects(ctx, this.ball, null, [], [], this.elapsed);
      }

      // 5. Net
      S.drawNet(ctx);

      // 6. Ball if in front of net + Target marker + Particles + Popups
      S.drawBallAndEffects(
        ctx,
        this.ball.y >= 0 ? this.ball : { active: false, trail: [] },
        this.targetMarker,
        this.particles,
        this.popups,
        this.elapsed
      );

      // 7. Near Player
      S.drawPixelPlayer(ctx, this.player, true, this.elapsed);

      // 8. BallSZN Timing Meter (Serve OR Charge Groundstroke!)
      if (this.mode === 'match' && this.phase === 'serve_prep' && this.score.server === 'player' && this.player.servingPhase === 'meter') {
        const gz = this._getGreenZone(true);
        S.drawTimingMeter(ctx, this.player, this.player.serveMeter, gz.min, gz.max, 'SERVİS');
      } else if (this.player.charging) {
        const gz = this._getGreenZone(false);
        S.drawTimingMeter(ctx, this.player, this.player.chargeVal, gz.min, gz.max, 'GÜÇ');
      }

      // 9. On-court serve prompt banner (scaled for 512x288 pixel art)
      if (this.mode === 'match' && this.phase === 'serve_prep' && this.score.server === 'player') {
        const msg =
          this.player.servingPhase === 'ready'
            ? this.score.faults === 1
              ? '2. SERVİS — [SPACE / J] İLE BAŞLAT'
              : 'SERVİS — [SPACE / J] İLE TOPU AT'
            : 'YEŞİLDE [SPACE / J] BAS! (← / → YÖN)';
        ctx.fillStyle = 'rgba(2, 6, 23, 0.84)';
        ctx.fillRect(116, 260, 280, 20);
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 1;
        ctx.strokeRect(116.5, 260.5, 279, 19);
        ctx.fillStyle = '#4ade80';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(msg, 256, 273);
      }

      // 10. Clean Top-Center TV Broadcast Banner (never overlaps opponent!)
      S.drawBroadcastBanner(ctx, this.banner);

      ctx.restore();
    }
  }

  // Fix 2nd serve fault preservation cleanly
  const origUpdate = TennisEngine.prototype._update;
  TennisEngine.prototype._update = function (dt) {
    if (this.phase === 'point_end' && this._pendingSecondServe) {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        this._pendingSecondServe = false;
        this._setupPoint(false); // Preserve faults = 1!
      }
      return;
    }
    origUpdate.call(this, dt);
  };

  CourtSZN.TennisEngine = TennisEngine;
})(window);
