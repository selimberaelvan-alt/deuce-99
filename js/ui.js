// CourtSZN — UI Controller & Screen Flow
(function (global) {
  'use strict';

  const CourtSZN = (global.CourtSZN = global.CourtSZN || {});
  const $ = (id) => document.getElementById(id);

  let career = null;
  let engine = null;
  let isQuickMatch = false;
  let customTourney = null;
  let titleHeroRaf = null;
  const isCapacitorApp = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const isMobileDevice =
    isCapacitorApp ||
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  let touchMode = isMobileDevice;
  if (isMobileDevice) {
    document.body.classList.add('mobile-native');
  }

  // Creator working draft
  const draft = {
    gender: 'male',
    archetypeId: 'all_court',
    skin: '#f7d1b0',
    hair: '#1b1b22',
    shirt: '#3b82f6',
    headband: '#facc15',
  };

  function ovrClass(ovr) {
    if (ovr >= 90) return 'ovr-legend';
    if (ovr >= 80) return 'ovr-purple';
    if (ovr >= 70) return 'ovr-blue';
    return 'ovr-bronze';
  }

  function showScreen(name) {
    ['screen-title', 'screen-creator', 'screen-hub', 'screen-match'].forEach((id) => {
      $(id).classList.toggle('hidden', id !== `screen-${name}`);
    });
    if (name === 'title') startTitleHero();
    else stopTitleHero();
  }

  function startTitleHero() {
    const canvas = $('title-hero-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    let t0 = performance.now();
    const tick = (now) => {
      const t = (now - t0) / 1000;
      CourtSZN.sprites.updateCamera(Math.sin(t * 0.45) * 0.9, 0.15, 0.05);
      CourtSZN.sprites.drawCourtEnvironment(ctx, CourtSZN.data.SURFACES.grass, t, 0.5, {
        pGames: 2,
        oGames: 2,
        pPts: '40',
        oPts: '40',
        ledFlash: 'DEUCE',
      });
      CourtSZN.sprites.drawNet(ctx);
      titleHeroRaf = requestAnimationFrame(tick);
    };
    stopTitleHero();
    titleHeroRaf = requestAnimationFrame(tick);
  }

  function stopTitleHero() {
    if (titleHeroRaf) {
      cancelAnimationFrame(titleHeroRaf);
      titleHeroRaf = null;
    }
  }

  function initTitle() {
    career = CourtSZN.state.loadCareer();
    const contBtn = $('btn-continue-career');
    const careerPill = $('title-career-pill');
    if (career) {
      const ovr = CourtSZN.state.calcOvr(CourtSZN.state.calcEffectiveStats(career));
      const weekDef = CourtSZN.state.getCurrentCalendarWeek
        ? CourtSZN.state.getCurrentCalendarWeek(career)
        : { month: 'OCAK', week: career.week || 1 };
      const contTitle = $('tile-cont-title');
      const contSub = $('tile-cont-sub');
      if (contTitle) contTitle.textContent = `DEVAM ET • ${career.name}`;
      if (contSub) contSub.textContent = `S${career.season} H${career.week} (${weekDef.month}) • #${career.rank} • ${ovr} OVR`;
      contBtn.classList.remove('hidden');
      if (careerPill) {
        careerPill.innerHTML = `
          <div>
            <div style="font-size:11px; color:var(--green-bright); font-weight:800; letter-spacing:1px;">AKTİF KARİYER • ${career.gender === 'female' ? 'WTA' : 'ATP'}</div>
            <div style="font-size:16px; font-weight:900; margin-top:2px;">${career.name} <span style="color:var(--gold)">#${career.rank}</span></div>
            <div style="font-size:12px; color:var(--muted); margin-top:2px;">Sezon ${career.season} • Hafta ${career.week}/12 (${weekDef.month}) • 🏆 ${career.trophies.length} Kupa</div>
          </div>
          <div class="ovr-badge ${ovrClass(ovr)}" style="min-width:52px; padding:4px 8px;">${ovr}<small>OVR</small></div>
        `;
        careerPill.classList.remove('hidden');
      }
    } else {
      contBtn.classList.add('hidden');
      if (careerPill) careerPill.classList.add('hidden');
    }
    showScreen('title');
  }

  // ==================== CREATOR ====================
  function openCreator() {
    const flagSel = $('select-player-flag');
    flagSel.innerHTML = CourtSZN.data.APPEARANCE_PRESETS.flags
      .map((f) => `<option value="${f.code}">${f.label}</option>`)
      .join('');

    renderArchetypes();
    renderSwatches('swatches-skin', CourtSZN.data.APPEARANCE_PRESETS.skins, 'skin');
    renderSwatches('swatches-hair', CourtSZN.data.APPEARANCE_PRESETS.hairs, 'hair');
    renderSwatches('swatches-shirt', CourtSZN.data.APPEARANCE_PRESETS.shirts, 'shirt');
    renderSwatches('swatches-headband', CourtSZN.data.APPEARANCE_PRESETS.headbands, 'headband');
    updateCreatorPreview();
    showScreen('creator');
  }

  function renderArchetypes() {
    const wrap = $('creator-archetypes');
    wrap.innerHTML = '';
    CourtSZN.data.ARCHETYPES.forEach((arch) => {
      const el = document.createElement('div');
      el.className = `arch-card ${draft.archetypeId === arch.id ? 'selected' : ''}`;
      el.innerHTML = `
        <div class="arch-top">
          <h4 style="color:${arch.color}">${arch.name}</h4>
          <span class="pill">${arch.tag}</span>
        </div>
        <p>${arch.desc}</p>
      `;
      el.onclick = () => {
        CourtSZN.audio.playClick();
        draft.archetypeId = arch.id;
        renderArchetypes();
        updateCreatorPreview();
      };
      wrap.appendChild(el);
    });
  }

  function renderSwatches(containerId, values, key) {
    const wrap = $(containerId);
    wrap.innerHTML = '';
    values.forEach((val) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `swatch ${draft[key] === val ? 'selected' : ''}`;
      if (val === 'none') {
        el.style.background = '#0f172a';
        el.style.color = '#94a3b8';
        el.textContent = '✕';
      } else {
        el.style.background = val;
      }
      el.onclick = () => {
        CourtSZN.audio.playClick();
        draft[key] = val;
        renderSwatches(containerId, values, key);
        updateCreatorPreview();
      };
      wrap.appendChild(el);
    });
  }

  function updateCreatorPreview() {
    const arch = CourtSZN.data.ARCHETYPES.find((a) => a.id === draft.archetypeId) || CourtSZN.data.ARCHETYPES[2];
    const ovr = CourtSZN.state.calcOvr(arch.stats);
    const badge = $('creator-ovr-badge');
    badge.className = `ovr-badge ${ovrClass(ovr)}`;
    badge.innerHTML = `${ovr}<small>OVR</small>`;

    CourtSZN.sprites.renderPortrait($('creator-portrait'), draft, '#cbd5e1');

    const statBox = $('creator-preview-stats');
    statBox.innerHTML = CourtSZN.state.STAT_KEYS.map(
      (k) => `<div class="mini-stat"><span>${CourtSZN.state.STAT_LABELS[k]}</span><span>${arch.stats[k]}</span></div>`
    ).join('');
  }

  // ==================== MYCAREER HUB ====================
  function openHub(activeTab = 'play') {
    if (!career) career = CourtSZN.state.loadCareer();
    if (!career) {
      initTitle();
      return;
    }

    renderHubSidebar();
    renderPlayTab();
    renderUpgradeTab();
    renderShopTab();
    renderRankingsTab();
    renderLeagueTab();
    switchHubTab(activeTab);
    showScreen('hub');
  }

  function switchHubTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    ['play', 'upgrade', 'shop', 'rankings', 'league'].forEach((t) => {
      $(`tab-${t}`).classList.toggle('hidden', t !== tabName);
    });
  }

  function renderHubSidebar() {
    const eff = CourtSZN.state.calcEffectiveStats(career);
    const ovr = CourtSZN.state.calcOvr(eff);
    const tier = CourtSZN.data.TIERS[career.tier] || CourtSZN.data.TIERS[0];
    const racket = CourtSZN.data.RACKETS.find((r) => r.id === career.equippedRacket) || CourtSZN.data.RACKETS[0];

    $('hub-coins').textContent = career.coins;
    $('hub-sp').textContent = career.sp;
    $('hub-player-name').textContent = `${career.name}`;
    $('hub-player-arch').textContent = `${career.archetypeName} • ${career.flag}`;
    $('hub-tier-pill').textContent = tier.name;
    $('hub-tier-pill').style.borderColor = tier.color;
    $('hub-tier-pill').style.color = tier.color;

    const badge = $('hub-ovr-badge');
    badge.className = `ovr-badge ${ovrClass(ovr)}`;
    badge.innerHTML = `${ovr}<small>OVR</small>`;

    $('hub-rank').textContent = `#${career.rank}`;
    $('hub-record').textContent = `${career.wins} - ${career.losses}`;
    $('hub-season').textContent = `S${career.season} • H${career.week}`;
    $('hub-trophies').textContent = `🏆 ${career.trophies.length}`;
    $('hub-streak').textContent = `${career.winStreak}🔥`;

    CourtSZN.sprites.renderPortrait($('hub-portrait'), career.appearance, racket.color);

    $('hub-mini-stats').innerHTML = CourtSZN.state.STAT_KEYS.map((k) => {
      const base = career.stats[k];
      const total = eff[k];
      const bonusTxt = total > base ? `<em style="color:var(--green-bright); font-style:normal"> (+${total - base})</em>` : '';
      return `<div class="mini-stat"><span>${CourtSZN.state.STAT_LABELS[k]}</span><span>${total}${bonusTxt}</span></div>`;
    }).join('');
  }

  function pickMatchObjective(seed = 0) {
    const objs = CourtSZN.data.MATCH_OBJECTIVES || [];
    if (!objs.length) return null;
    return objs[Math.abs(seed) % objs.length];
  }

  function renderPlayTab() {
    const cal = CourtSZN.data.SEASON_CALENDAR || [];
    const weekDef = CourtSZN.state.getCurrentCalendarWeek(career);
    const calHeader = $('hub-calendar-header');
    const activeWrap = $('hub-active-tournament');
    const eventsWrap = $('hub-week-events');
    const extrasWrap = $('hub-week-extras');
    const tp = career.tournamentProgress;

    if (calHeader && weekDef) {
      const stripHtml = cal
        .map((w) => {
          const isCur = w.week === (career.week || 1);
          const isDone = w.week < (career.week || 1);
          const hasSlam = w.events.some((e) => e.isSlam);
          return `<div class="cal-week-dot ${isCur ? 'current' : isDone ? 'done' : ''} ${hasSlam ? 'slam' : ''}" title="H${w.week}: ${w.month}">${w.week}</div>`;
        })
        .join('');

      calHeader.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div>
            <div style="font-size:11px; color:var(--green-bright); font-weight:800; letter-spacing:1px;">SEZON ${career.season} • HAFTA ${weekDef.week} / 12 • ${weekDef.month}</div>
            <h3 style="font-size:17px; margin-top:2px;">${weekDef.title}</h3>
          </div>
          <div style="text-align:right;">
            <span class="pill" style="color:var(--gold); border-color:rgba(250,204,21,0.4);">🌍 Dünya Sırası: #${career.rank}</span>
          </div>
        </div>
        <div class="cal-week-strip">${stripHtml}</div>
      `;
    }

    // Active Tournament Bracket Banner
    if (activeWrap) {
      if (tp && tp.active) {
        const roundNames = tp.isQualifying || (tp.totalRounds || 3) >= 4
          ? ['Eleme Turu', 'Çeyrek Final', 'Yarı Final', 'FİNAL']
          : ['Çeyrek Final', 'Yarı Final', 'FİNAL'];
        const curRival = CourtSZN.data.findRivalById
          ? CourtSZN.data.findRivalById(tp.opponents[tp.round], tp.tier)
          : CourtSZN.data.RIVALS[0];
        const h2h = (career.h2h && career.h2h[curRival.id]) || { w: 0, l: 0 };
        const rivalry = CourtSZN.state.isRivalry && CourtSZN.state.isRivalry(career, curRival.id);
        const obj = pickMatchObjective((career.week || 1) + tp.round + career.wins);
        const surf = CourtSZN.data.SURFACES[tp.customSurface] || CourtSZN.data.SURFACES.hard;

        // Compact Live 8-Player Visual Tournament Bracket!
        let bracketHtml = '';
        if (tp.bracket) {
          const br = tp.bracket;
          const mBox = (m) => `
            <div class="bracket-match">
              <div class="${m.winner === m.a ? 'bm-win' : ''}">${m.a}</div>
              <div class="${m.winner === m.b ? 'bm-win' : ''}">${m.b} ${m.score ? `<small>${m.score}</small>` : ''}</div>
            </div>
          `;
          bracketHtml = `
            <div class="bracket-grid">
              <div class="bracket-col"><div class="bracket-lbl">ÇEYREK FİNAL</div>${br.qf.map(mBox).join('')}</div>
              <div class="bracket-col"><div class="bracket-lbl">YARI FİNAL</div>${br.sf.map(mBox).join('')}</div>
              <div class="bracket-col"><div class="bracket-lbl">🏆 FİNAL</div>${mBox(br.final)}</div>
            </div>
          `;
        }

        activeWrap.classList.remove('hidden');
        activeWrap.innerHTML = `
          <div class="active-tourn-card">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:8px;">
              <div>
                <div style="font-size:11px; color:var(--gold); font-weight:800;">🏆 DEVAM EDEN TURNUVA • ${surf.name.toLocaleUpperCase('tr-TR')} ${tp.lighting === 'night' ? '🌙' : tp.lighting === 'sunset' ? '🌅' : '☀️'}</div>
                <h3 style="font-size:16px; margin-top:2px;">${tp.customName}</h3>
                <div style="font-size:12px; color:var(--muted); margin-top:2px;">
                  Sıradaki Rakip: <strong style="color:#fff">${curRival.name}</strong> (${curRival.ovr} OVR • ${curRival.flag})
                  <span class="pill" style="margin-left:5px; font-size:10px;">H2H: ${h2h.w}-${h2h.l}</span>
                  ${rivalry ? '<span class="pill" style="margin-left:4px; font-size:10px; color:#f97316; border-color:#f97316;">🔥 EZELİ RAKİP (+%20 SP)</span>' : ''}
                </div>
                ${obj ? `<div style="font-size:11px; color:var(--green-bright); margin-top:4px;">🎯 Hedef: ${obj.text} <strong>(+$${obj.rewardCoins} / +${obj.rewardSp} SP)</strong></div>` : ''}
              </div>
              <button id="btn-play-active-tourn" class="btn btn-gold btn-sm">▶ ${(roundNames[tp.round] || 'MAÇ').toLocaleUpperCase('tr-TR')} OYNA</button>
            </div>
            <div style="display:flex; gap:5px; flex-wrap:wrap; margin-top:6px;">
              ${roundNames
                .map((rn, idx) => {
                  const st = idx < tp.round ? '✅' : idx === tp.round ? '▶' : '🔒';
                  const col = idx === tp.round ? 'var(--gold)' : idx < tp.round ? 'var(--green-bright)' : 'var(--muted)';
                  return `<span class="pill" style="color:${col}; font-size:10px;">${st} ${rn}</span>`;
                })
                .join('')}
            </div>
            ${bracketHtml}
          </div>
        `;

        const playBtn = $('btn-play-active-tourn');
        if (playBtn) {
          playBtn.onclick = () => {
            CourtSZN.audio.playClick();
            launchMatch({
              mode: 'match',
              rival: curRival,
              surfaceId: tp.customSurface || 'hard',
              lighting: tp.lighting || 'day',
              isRivalry: rivalry,
              gamesToWin: tp.gamesToWin || 3,
              setsToWin: tp.setsToWin || 1,
              isTournament: true,
              tournamentRound: tp.round,
              objective: obj,
              quick: false,
            });
          };
        }
      } else {
        activeWrap.classList.add('hidden');
        activeWrap.innerHTML = '';
      }
    }

    // This Week's Concurrent Tournaments
    if (eventsWrap && weekDef) {
      const hasActive = !!(tp && tp.active);
      eventsWrap.innerHTML = weekDef.events
        .map((ev) => {
          const entry = CourtSZN.state.getTournamentEntryStatus(career, ev);
          const surf = CourtSZN.data.SURFACES[ev.surface] || CourtSZN.data.SURFACES.hard;
          const locked = entry.status === 'locked';
          const btnDisabled = locked || hasActive;
          const btnLabel = hasActive
            ? 'TURNUVA SÜRÜYOR'
            : locked
            ? `🔒 ${entry.label}`
            : entry.status === 'qualifying'
            ? '⚡ ELEMEDEN KATIL (4 MAÇ)'
            : '🎾 ANA TABLODAN KATIL';
          return `
            <div class="event-card ${ev.isSlam ? 'is-slam' : ''} ${locked ? 'is-locked' : ''}" style="border-top: 3px solid ${ev.color}">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                <span class="pill" style="color:${ev.color}; border-color:${ev.color}55; font-size:10px;">${ev.cat}</span>
                <span class="pill" style="color:${entry.color}; font-size:10px;">${entry.label}</span>
              </div>
              <h4 style="font-size:15px; margin:8px 0 4px;">${ev.isSlam ? '🏆 ' : ''}${ev.name}</h4>
              <div style="font-size:12px; color:var(--muted); margin-bottom:8px;">
                ${surf.name} • <strong>${ev.pts} Puan</strong> • ${ev.setsToWin > 1 ? `${ev.setsToWin} Set` : `${ev.gamesToWin} Oyun`}
              </div>
              <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:10px;">
                <span style="color:var(--gold); font-weight:700;">~$${ev.coins} Coin</span>
                <span style="color:var(--green-bright); font-weight:700;">~${ev.sp} SP</span>
              </div>
              <button class="btn btn-sm ${ev.isSlam && !btnDisabled ? 'btn-gold' : !btnDisabled ? 'btn-primary' : ''}" data-cal-ev="${ev.id}" style="width:100%" ${btnDisabled ? 'disabled' : ''}>
                ${btnLabel}
              </button>
            </div>
          `;
        })
        .join('');

      eventsWrap.querySelectorAll('button[data-cal-ev]').forEach((btn) => {
        btn.onclick = () => {
          const ev = weekDef.events.find((e) => e.id === btn.dataset.calEv);
          if (!ev) return;
          CourtSZN.audio.playClick();
          const prog = CourtSZN.state.startCalendarEvent(career, ev);
          if (!prog) return;
          const rival = CourtSZN.data.findRivalById
            ? CourtSZN.data.findRivalById(prog.opponents[0], prog.tier)
            : CourtSZN.data.RIVALS[0];
          const obj = pickMatchObjective((career.week || 1) + career.wins);
          launchMatch({
            mode: 'match',
            rival,
            surfaceId: prog.customSurface || ev.surface,
            lighting: prog.lighting || 'day',
            isRivalry: !!(CourtSZN.state.isRivalry && CourtSZN.state.isRivalry(career, rival.id)),
            gamesToWin: prog.gamesToWin || 3,
            setsToWin: prog.setsToWin || 1,
            isTournament: true,
            tournamentRound: 0,
            objective: obj,
            quick: false,
          });
        };
      });
    }

    // Weekly Extras: Organic 2v2 Doubles Invite + 1x/Week Target Training
    if (extrasWrap) {
      const invite = CourtSZN.state.getWeeklyDoublesInvite ? CourtSZN.state.getWeeklyDoublesInvite(career) : null;
      const trained = !!career.trainedThisWeek;
      const hasActive = !!(tp && tp.active);

      const partnerOpts = invite && invite.partners
        ? invite.partners
            .map((p) => `<option value="${p.id}">${p.name} (${p.ovr} OVR • ${p.style})</option>`)
            .join('')
        : '';

      const inviteCard = invite
        ? `
          <div class="extra-card">
            <div style="flex:1; min-width:170px;">
              <div style="font-size:11px; color:var(--purple); font-weight:800;">🤝 HAFTALIK 2v2 ÇİFTLER (PARTNERİNİ SEÇ)</div>
              <select id="hub-doubles-partner" class="select-input" style="margin-top:4px; font-size:11px; padding:4px 6px;">${partnerOpts}</select>
              <div style="font-size:11px; color:var(--muted); margin-top:3px;">Rakip: ${invite.rival.name} (${invite.rival.ovr}) &amp; ${(invite.rival2 && invite.rival2.name) || 'Partneri'}</div>
            </div>
            <button id="btn-accept-doubles" class="btn btn-sm btn-purple" ${hasActive ? 'disabled' : ''}>🤝 2v2 OYNA</button>
          </div>
        `
        : `
          <div class="extra-card" style="opacity:0.75;">
            <div>
              <div style="font-size:11px; color:var(--muted); font-weight:800;">🤝 2v2 ÇİFTLER DAVETİ</div>
              <div style="font-size:12px; color:var(--muted); margin-top:2px;">Bu hafta yeni çiftler daveti yok — tekler turnuvana odaklan!</div>
            </div>
          </div>
        `;

      const drillCard = `
        <div class="extra-card">
          <div>
            <div style="font-size:11px; color:var(--green-bright); font-weight:800;">🎯 HAFTALIK HEDEF ANTRENMANI (1x/HAFTA)</div>
            <div style="font-size:12px; color:var(--muted); margin-top:2px;">
              ${trained ? 'Bu haftaki antrenmanını tamamladın. Haftaya tekrar açılır.' : '12 topta hedefleri vur, ekstra SP ve Coin kazan! (0 isabet = 0 ödül)'}
            </div>
          </div>
          <button id="btn-weekly-drill" class="btn btn-sm ${trained ? '' : 'btn-primary'}" ${trained ? 'disabled' : ''}>
            ${trained ? '✓ BU HAFTA YAPILDI' : '🎯 ANTRENMANA GİR'}
          </button>
        </div>
      `;

      extrasWrap.innerHTML = inviteCard + drillCard;

      const accBtn = $('btn-accept-doubles');
      if (accBtn && invite) {
        accBtn.onclick = () => {
          CourtSZN.audio.playClick();
          const tier = CourtSZN.data.TIERS[career.tier] || CourtSZN.data.TIERS[0];
          const selPartnerId = $('hub-doubles-partner') ? $('hub-doubles-partner').value : null;
          const chosenPartner =
            (invite.partners && invite.partners.find((p) => p.id === selPartnerId)) || invite.partner;
          const obj = pickMatchObjective((career.week || 1) + 7);
          launchMatch({
            mode: 'match',
            isDoubles: true,
            partner: chosenPartner,
            rival: invite.rival,
            rival2: invite.rival2 || null,
            surfaceId: weekDef && weekDef.events[0] ? weekDef.events[0].surface : tier.surface,
            gamesToWin: 3,
            setsToWin: 1,
            isTournament: false,
            objective: obj,
            quick: false,
          });
        };
      }

      const drillBtn = $('btn-weekly-drill');
      if (drillBtn && !trained) {
        drillBtn.onclick = () => {
          CourtSZN.audio.playClick();
          const surf = weekDef && weekDef.events[0] ? weekDef.events[0].surface : 'hard';
          launchMatch({
            mode: 'drill',
            rival: CourtSZN.data.RIVALS[0],
            surfaceId: surf,
            quick: false,
          });
        };
      }
    }

    $('hub-news-list').innerHTML = (career.news || []).map((n) => `<li>${n}</li>`).join('');
  }

  function renderRankingsTab() {
    const wrap = $('rankings-list');
    if (!wrap || !career) return;
    const titleEl = $('rankings-title');
    if (titleEl) {
      titleEl.textContent =
        career.gender === 'female'
          ? '🌍 KADINLAR DÜNYA SIRALAMASI (WTA TOP 150)'
          : '🌍 ERKEKLER DÜNYA SIRALAMASI (ATP TOP 150)';
    }
    const rows = CourtSZN.state.getWorldLeaderboard(career);
    wrap.innerHTML = rows
      .map((r) => {
        const medal = r.rank === 1 ? '👑' : r.rank <= 3 ? '🏅' : '';
        return `
          <div class="rank-row ${r.isPlayer ? 'is-player' : ''}">
            <strong style="color:${r.rank <= 5 ? 'var(--gold)' : 'var(--muted)'}">#${r.rank} ${medal}</strong>
            <div>
              <strong>${r.name}</strong> <span style="color:var(--muted); font-size:11px;">(${r.flag})</span>
              ${r.isPlayer ? '<span class="pill" style="color:var(--green-bright); margin-left:4px; font-size:10px;">SEN</span>' : ''}
            </div>
            <div class="rank-style" style="color:var(--muted); font-size:12px;">${r.style}</div>
            <div style="text-align:right;"><span class="sb-ovr">${r.ovr} OVR</span></div>
          </div>
        `;
      })
      .join('');
  }

  function renderUpgradeTab() {
    const campSm = $('btn-sp-camp-sm');
    const campLg = $('btn-sp-camp-lg');
    if (campSm) campSm.disabled = career.coins < 300;
    if (campLg) campLg.disabled = career.coins < 700;

    const wrap = $('upgrade-list');
    wrap.innerHTML = '';

    CourtSZN.state.STAT_KEYS.forEach((key) => {
      const base = career.stats[key];
      const eff = CourtSZN.state.calcEffectiveStats(career)[key];
      const cost = CourtSZN.state.getUpgradeCost(base);
      const canAfford = cost && career.sp >= cost.sp && career.coins >= cost.coins;

      const row = document.createElement('div');
      row.className = 'upgrade-row';
      row.innerHTML = `
        <div>
          <div style="font-weight:700; font-size:14px;">${CourtSZN.state.STAT_LABELS[key]}</div>
          <div style="font-size:12px; color:var(--muted);">Temel: <strong style="color:#fff">${base}</strong> ${eff > base ? `<span style="color:var(--green-bright)">(${eff})</span>` : ''}</div>
        </div>
        <div class="stat-bar-track">
          <div class="stat-bar-fill" style="width:${Math.min(100, eff)}%"></div>
        </div>
        <div style="text-align:right;">
          ${
            cost
              ? `<button class="btn btn-sm ${canAfford ? 'btn-primary' : ''}" ${canAfford ? '' : 'disabled'} data-up="${key}">+1 (${cost.sp} SP • $${cost.coins})</button>`
              : `<span class="pill" style="color:var(--gold)">MAX 99!</span>`
          }
        </div>
      `;

      const btn = row.querySelector('button[data-up]');
      if (btn) {
        btn.onclick = () => {
          const c = CourtSZN.state.getUpgradeCost(career.stats[key]);
          if (!c || career.sp < c.sp || career.coins < c.coins) return;
          career.sp -= c.sp;
          career.coins -= c.coins;
          career.stats[key] = Math.min(99, career.stats[key] + 1);
          CourtSZN.state.checkAndAwardBadges(career);
          CourtSZN.state.saveCareer(career);
          CourtSZN.audio.playUpgrade();
          renderHubSidebar();
          renderUpgradeTab();
          renderLeagueTab();
        };
      }
      wrap.appendChild(row);
    });
  }

  function renderShopTab() {
    renderGearList('shop-rackets', CourtSZN.data.RACKETS, 'ownedRackets', 'equippedRacket');
    renderGearList('shop-shoes', CourtSZN.data.SHOES, 'ownedShoes', 'equippedShoe');
  }

  function renderGearList(containerId, items, ownedKey, equipKey) {
    const wrap = $(containerId);
    wrap.innerHTML = '';

    items.forEach((item) => {
      const owned = career[ownedKey].includes(item.id);
      const equipped = career[equipKey] === item.id;
      const bonusList = Object.entries(item.bonus)
        .map(([k, v]) => `+${v} ${CourtSZN.state.STAT_LABELS[k]}`)
        .join(' • ');

      const card = document.createElement('div');
      card.className = `shop-item ${equipped ? 'equipped' : ''}`;
      card.innerHTML = `
        <div>
          <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; margin-bottom:4px;">
            <strong style="font-size:14px;">${item.name}</strong>
            <span class="color-dot" style="background:${item.color}"></span>
          </div>
          <div style="font-size:12px; color:var(--green-bright); font-weight:700; margin-bottom:4px;">${bonusList || 'Standart'}</div>
          <div style="font-size:12px; color:var(--muted);">${item.desc}</div>
        </div>
        <div>
          ${
            equipped
              ? `<button class="btn btn-sm btn-primary" style="width:100%" disabled>✓ TAKILI</button>`
              : owned
              ? `<button class="btn btn-sm btn-blue" style="width:100%">KUŞAN</button>`
              : `<button class="btn btn-sm btn-gold" style="width:100%" ${career.coins < item.price ? 'disabled' : ''}>$${item.price} SATIN AL</button>`
          }
        </div>
      `;

      const btn = card.querySelector('button');
      if (btn && !equipped) {
        btn.onclick = () => {
          if (owned) {
            career[equipKey] = item.id;
            CourtSZN.audio.playClick();
          } else {
            if (career.coins < item.price) return;
            career.coins -= item.price;
            career[ownedKey].push(item.id);
            career[equipKey] = item.id;
            CourtSZN.audio.playUpgrade();
          }
          CourtSZN.state.checkAndAwardBadges(career);
          CourtSZN.state.saveCareer(career);
          renderHubSidebar();
          renderShopTab();
          renderUpgradeTab();
        };
      }
      wrap.appendChild(card);
    });
  }

  function renderLeagueTab() {
    const recBox = $('career-records-box');
    if (recBox && career) {
      const ss = career.surfaceStats || {};
      const fmtSurf = (k) => {
        const s = ss[k] || { w: 0, l: 0 };
        const tot = s.w + s.l;
        return tot > 0 ? `${Math.round((s.w / tot) * 100)}% (${s.w}G-${s.l}M)` : '—';
      };
      recBox.innerHTML = `
        <div class="kpi"><div class="val" style="color:var(--blue)">${fmtSurf('hard')}</div><div class="lbl">SERT KORT</div></div>
        <div class="kpi"><div class="val" style="color:var(--orange)">${fmtSurf('clay')}</div><div class="lbl">TOPRAK KORT</div></div>
        <div class="kpi"><div class="val" style="color:var(--green-bright)">${fmtSurf('grass')}</div><div class="lbl">ÇİM KORT</div></div>
        <div class="kpi"><div class="val" style="color:var(--gold)">${(career.totals && career.totals.fastestServe) || '—'} KM/H</div><div class="lbl">SERVİS REKORU</div></div>
        <div class="kpi"><div class="val">${(career.totals && career.totals.aces) || 0} / ${(career.totals && career.totals.winners) || 0}</div><div class="lbl">ACE / WINNER</div></div>
        <div class="kpi"><div class="val" style="color:var(--orange)">${career.bestStreak || 0}🔥</div><div class="lbl">EN UZUN SERİ</div></div>
      `;
    }

    const histBox = $('career-match-history');
    if (histBox && career) {
      const hist = career.matchHistory || [];
      if (!hist.length) {
        histBox.innerHTML = `<div style="font-size:12px; color:var(--muted); padding:6px;">Henüz tamamlanmış kariyer maçı yok. İlk maçını oyna!</div>`;
      } else {
        histBox.innerHTML = hist
          .map(
            (m) => `
          <div class="hist-row ${m.won ? 'win' : 'lose'}">
            <span class="pill" style="font-size:10px; color:${m.won ? 'var(--green-bright)' : 'var(--red)'}">${m.won ? 'G' : 'M'}</span>
            <strong>${m.rivalName}</strong>
            <span style="color:var(--muted); font-size:11px;">(${m.rivalOvr}) • ${m.eventName}</span>
            <span style="margin-left:auto; font-weight:800; color:${m.won ? 'var(--green-bright)' : '#f87171'}">${m.score}</span>
            <span class="pill" style="font-size:10px;">${m.grade}</span>
          </div>
        `
          )
          .join('');
      }
    }

    const list = $('tier-ladder-list');
    list.innerHTML = CourtSZN.data.TIERS.map((t) => {
      const unlocked = career.tier >= t.id;
      const isCur = career.tier === t.id;
      const wonCount = career.trophies.filter((tr) => tr.tier === t.id).length;
      const surf = CourtSZN.data.SURFACES[t.surface];
      return `
        <div class="tier-row ${isCur ? 'current' : ''}" style="opacity:${unlocked ? 1 : 0.55}">
          <div>
            <div style="font-weight:700; color:${t.color}">${isCur ? '▶ ' : ''}${t.name}</div>
            <div style="font-size:12px; color:var(--muted);">Zemin: ${surf.name} • Önerilen: ${t.minOvr}+ OVR</div>
          </div>
          <div style="text-align:right;">
            <span class="pill">${wonCount > 0 ? `🏆 x${wonCount}` : unlocked ? 'AÇIK' : '🔒 KİLİTLİ'}</span>
          </div>
        </div>
      `;
    }).join('');

    const bGrid = $('badges-grid');
    bGrid.innerHTML = CourtSZN.data.BADGES.map((b) => {
      const earned = career.badges.includes(b.id);
      return `
        <div class="badge-card ${earned ? 'earned' : ''}">
          <div style="font-size:20px; margin-bottom:4px;">${b.icon}</div>
          <div style="font-weight:700; font-size:13px;">${b.name}</div>
          <div style="font-size:11px; color:var(--muted); margin-top:2px;">${b.desc}</div>
        </div>
      `;
    }).join('');
  }

  // ==================== MATCH LAUNCHING ====================
  function ensureEngine() {
    if (!engine) {
      engine = new CourtSZN.TennisEngine($('game-canvas'), {
        onHudUpdate: updateMatchHud,
        onPauseChange: (paused) => {
          $('modal-pause').classList.toggle('hidden', !paused);
        },
        onMatchComplete: handleMatchComplete,
        onDrillComplete: handleDrillComplete,
        onHawkEye: handleHawkEyeReplay,
      });
    }
    return engine;
  }

  function buildPlayerPayload(customPro = null) {
    if (customPro) {
      return {
        name: customPro.name,
        stats: { ...customPro.stats },
        ovr: customPro.ovr,
        appearance: {
          gender: customPro.gender || 'male',
          skin: customPro.skin,
          hair: customPro.hair,
          shirt: customPro.shirt,
          headband: customPro.headband,
        },
        racketColor: customPro.racket || '#38bdf8',
        shoeColor: '#f8fafc',
      };
    }
    if (career) {
      const eff = CourtSZN.state.calcEffectiveStats(career);
      const racket = CourtSZN.data.RACKETS.find((r) => r.id === career.equippedRacket) || CourtSZN.data.RACKETS[0];
      const shoe = CourtSZN.data.SHOES.find((s) => s.id === career.equippedShoe) || CourtSZN.data.SHOES[0];
      return {
        name: career.name,
        stats: eff,
        ovr: CourtSZN.state.calcOvr(eff),
        appearance: career.appearance,
        racketColor: racket.color,
        shoeColor: shoe.color,
      };
    }
    // Guest player for Quick Match if no career yet
    const guestStats = { serve: 76, power: 78, control: 77, speed: 77, stamina: 78, volley: 75 };
    return {
      name: 'SZN PLAYER',
      stats: guestStats,
      ovr: 77,
      appearance: { skin: '#f7d1b0', hair: '#1b1b22', shirt: '#3b82f6', headband: '#facc15' },
      racketColor: '#4ade80',
      shoeColor: '#f8fafc',
    };
  }

  function launchMatch({ mode, rival, rival2, partner, objective, surfaceId, lighting, isRivalry, gamesToWin, setsToWin, difficulty, isTournament, tournamentRound, quick, isDoubles, customPlayer }) {
    isQuickMatch = !!quick;
    showScreen('match');
    $('modal-pause').classList.add('hidden');
    $('modal-result').classList.add('hidden');

    const eng = ensureEngine();
    try {
      const savedCam = localStorage.getItem('deuce99_cam_mode');
      if (savedCam && eng.setCameraMode) eng.setCameraMode(savedCam, false);
      const savedAssist = localStorage.getItem('deuce_run_assist');
      if (savedAssist && eng.setRunAssist) eng.setRunAssist(savedAssist);
    } catch (_) {}
    eng.startMatch({
      mode: mode || 'match',
      isDoubles: !!isDoubles,
      player: buildPlayerPayload(customPlayer || null),
      partner: partner || null,
      rival,
      rival2: rival2 || null,
      objective: objective || null,
      surfaceId,
      lighting: lighting || 'day',
      isRivalry: !!isRivalry,
      gamesToWin: gamesToWin || 3,
      setsToWin: setsToWin || 1,
      difficulty: difficulty || 'normal',
      isTournament: !!isTournament,
      tournamentRound: tournamentRound || 0,
    });
  }

  function updateMatchHud(h) {
    $('hud-p-name').textContent = h.pName;
    $('hud-o-name').textContent = h.oName;
    $('hud-p-ovr').textContent = `${h.pOvr}`;
    $('hud-o-ovr').textContent = h.mode === 'drill' ? 'DRILL' : `${h.oOvr}`;

    const pSetsEl = $('hud-p-sets');
    const oSetsEl = $('hud-o-sets');
    const pGamesEl = $('hud-p-games');
    const oGamesEl = $('hud-o-games');
    const pPtsEl = $('hud-p-pts');
    const oPtsEl = $('hud-o-pts');
    const tbTag = $('hud-tb-tag');

    if (h.mode === 'drill') {
      pSetsEl.classList.add('hidden');
      oSetsEl.classList.add('hidden');
      pGamesEl.classList.add('hidden');
      oGamesEl.classList.add('hidden');
      pPtsEl.textContent = `${h.drill.score}`;
      oPtsEl.textContent = `x${h.drill.ballsLeft}`;
      tbTag.classList.add('hidden');
      $('hud-p-serve').classList.remove('active');
      $('hud-o-serve').classList.remove('active');
    } else {
      pGamesEl.classList.remove('hidden');
      oGamesEl.classList.remove('hidden');
      const showSets = h.setsToWin > 1;
      pSetsEl.classList.toggle('hidden', !showSets);
      oSetsEl.classList.toggle('hidden', !showSets);
      if (showSets) {
        pSetsEl.textContent = `${h.pSets}`;
        oSetsEl.textContent = `${h.oSets}`;
      }
      pGamesEl.textContent = `${h.pGames}`;
      oGamesEl.textContent = `${h.oGames}`;
      pPtsEl.textContent = `${h.pPts}`;
      oPtsEl.textContent = `${h.oPts}`;
      tbTag.classList.toggle('hidden', !h.tiebreak);
      tbTag.textContent = h.isSuperTiebreak ? 'STB' : 'TB';
      $('hud-p-serve').classList.toggle('active', h.server === 'player');
      $('hud-o-serve').classList.toggle('active', h.server === 'opponent');
    }

    $('hud-stamina-txt').textContent = `${h.stamina}%`;
    const sBar = $('hud-stamina-bar');
    sBar.style.width = `${h.stamina}%`;
    sBar.style.background = h.stamina > 50 ? '#4ade80' : h.stamina > 28 ? '#facc15' : '#ef4444';

    const oppBar = $('hud-opp-stamina-bar');
    if (oppBar && typeof h.oppStamina === 'number') {
      oppBar.style.width = `${h.oppStamina}%`;
      oppBar.style.background = h.oppStamina > 50 ? '#38bdf8' : h.oppStamina > 30 ? '#facc15' : '#ef4444';
    }

    const gPill = $('hud-grade-pill');
    gPill.style.borderColor = h.gradeColor;
    gPill.style.color = h.gradeColor;
    gPill.style.boxShadow = `0 0 10px ${h.gradeColor}33`;
    $('hud-grade-val').textContent = h.grade;

    $('hud-commentary').textContent = h.commentary;
    $('hud-surface-tag').textContent = h.surfaceName.toLocaleUpperCase('tr-TR');

    const hkPrompt = $('hawkeye-prompt-bar');
    if (hkPrompt) {
      hkPrompt.classList.toggle('hidden', !h.challengePrompt);
      if (h.challengePrompt && $('hawkeye-left')) {
        $('hawkeye-left').textContent = `${h.challenges}`;
      }
    }
  }

  let hawkEyeTimer = null;
  function handleHawkEyeReplay(ch) {
    const modal = $('modal-hawkeye');
    const canvas = $('hawkeye-canvas');
    const verdictEl = $('hawkeye-verdict');
    const mmEl = $('hawkeye-mm');
    const doneBtn = $('btn-hawkeye-done');
    if (!modal || !canvas) {
      if (engine) engine.resolveHawkEye();
      return;
    }

    if (hawkEyeTimer) {
      clearTimeout(hawkEyeTimer);
      hawkEyeTimer = null;
    }

    modal.classList.remove('hidden');
    verdictEl.textContent = '🦅 ÇİZGİ TARANIYOR...';
    verdictEl.className = 'hawkeye-verdict';
    mmEl.textContent = 'ANALİZ...';
    doneBtn.classList.add('hidden');

    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const lineY = H * 0.52;
    const lineH = 22;
    const startT = performance.now();
    const duration = 1250;

    // Target ball mark: if overturned (IN), ball ellipse kisses/overlaps the white line; if OUT, clear gap!
    const markY = ch.overturned
      ? lineY - lineH * 0.35 - Math.min(10, ch.mm * 0.9)
      : lineY + lineH * 0.5 + 14 + Math.min(24, ch.mm * 2.2);

    const drawFrame = (now) => {
      const p = Math.min(1, (now - startT) / duration);
      const ease = 1 - Math.pow(1 - p, 3);
      const zoom = 1 + ease * 0.25;

      ctx.save();
      ctx.clearRect(0, 0, W, H);
      ctx.translate(W / 2, H / 2);
      ctx.scale(zoom, zoom);
      ctx.translate(-W / 2, -H / 2);

      // Court surface (in-bounds top half, out-of-bounds bottom half)
      ctx.fillStyle = ch.surfaceColor || '#2563a8';
      ctx.fillRect(0, 0, W, lineY);
      ctx.fillStyle = ch.outerColor || '#1f7a5a';
      ctx.fillRect(0, lineY, W, H - lineY);

      // Crisp white court line
      ctx.fillStyle = ch.lineColor || '#ffffff';
      ctx.fillRect(0, lineY - lineH / 2, W, lineH);

      // IN / OUT subtle side labels
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('İÇERİ (IN)', 16, lineY - lineH / 2 - 8);
      ctx.fillText('DIŞARI (OUT)', 16, lineY + lineH / 2 + 16);

      // Animated incoming ball trajectory & skid mark
      const bx = W * 0.5;
      const by = (lineY - 85) + (markY - (lineY - 85)) * Math.min(1, p * 1.35);
      if (p > 0.65) {
        const markAlpha = Math.min(1, (p - 0.65) / 0.2);
        ctx.fillStyle = ch.overturned
          ? `rgba(74, 222, 128, ${0.85 * markAlpha})`
          : `rgba(239, 68, 68, ${0.85 * markAlpha})`;
        ctx.beginPath();
        ctx.ellipse(bx, markY, 20, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#020617';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        ctx.fillStyle = '#c4f82a';
        ctx.beginPath();
        ctx.arc(bx, by, 13, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      if (p < 1) {
        requestAnimationFrame(drawFrame);
      } else {
        mmEl.textContent = ch.overturned ? `${ch.mm} mm İÇERİDE` : `${ch.mm} mm DIŞARIDA`;
        verdictEl.textContent = ch.overturned
          ? '✅ İÇERİDE! (KARAR BOZULDU)'
          : '❌ DIŞARIDA! (KARAR GEÇERLİ)';
        verdictEl.className = `hawkeye-verdict ${ch.overturned ? 'in' : 'out'}`;
        doneBtn.classList.remove('hidden');

        const finish = () => {
          if (hawkEyeTimer) {
            clearTimeout(hawkEyeTimer);
            hawkEyeTimer = null;
          }
          modal.classList.add('hidden');
          if (engine) engine.resolveHawkEye();
        };
        doneBtn.onclick = finish;
        hawkEyeTimer = setTimeout(finish, 1800);
      }
    };
    requestAnimationFrame(drawFrame);
  }

  function handleMatchComplete(result) {
    const banner = $('res-banner');
    banner.className = `result-banner ${result.won ? 'win' : 'lose'}`;
    $('res-title').textContent = result.won ? '🏆 MAÇI KAZANDIN!' : '📉 MAÇI KAYBETTİN';
    const scoreTxt = result.setsToWin > 1
      ? `SET: ${result.pSets} - ${result.oSets}  [${(result.setHistory || []).join(', ')}]`
      : `${result.pGames} - ${result.oGames}`;
    $('res-score-line').textContent = `${scoreTxt}  (${result.rival.name} • ${result.rival.ovr} OVR)`;

    const fsTot = result.stats.firstServesTotal || 0;
    const fsIn = result.stats.firstServesIn || 0;
    const fsPct = fsTot > 0 ? `${Math.round((fsIn / fsTot) * 100)}%` : '—';
    const dfCount = result.stats.doubleFaults || 0;
    const ueCount = result.stats.unforcedErrors || 0;

    $('res-stats-grid').innerHTML = `
      <div class="kpi"><div class="val" style="color:${result.gradeColor}">${result.grade} (${result.gradeMult}x)</div><div class="lbl">PERFORMANS NOTU</div></div>
      <div class="kpi"><div class="val" style="color:var(--blue)">${fsPct}</div><div class="lbl">1. SERVİS %</div></div>
      <div class="kpi"><div class="val" style="color:var(--gold)">${result.stats.aces} / ${dfCount}</div><div class="lbl">ACE / ÇİFT HATA</div></div>
      <div class="kpi"><div class="val" style="color:var(--green-bright)">${result.stats.winners} / ${ueCount}</div><div class="lbl">WINNER / HATA</div></div>
      <div class="kpi"><div class="val" style="color:var(--green-bright)">${result.stats.perfects}</div><div class="lbl">YEŞİL PERFECT</div></div>
      <div class="kpi"><div class="val">${result.stats.fastestServe || 150} KM/H</div><div class="lbl">EN HIZLI SERVİS</div></div>
    `;

    const rewardsEl = $('res-rewards');
    const extrasEl = $('res-extras');
    extrasEl.innerHTML = '';

    if (!isQuickMatch && career) {
      const prog = CourtSZN.state.applyMatchResult(career, result);
      rewardsEl.classList.remove('hidden');
      rewardsEl.innerHTML = `
        <div><div class="big">+$${prog.earnedCoins}</div><div style="font-size:12px; color:var(--muted);">DEUCE COIN</div></div>
        <div><div class="big" style="color:var(--green-bright)">+${prog.earnedSp} ⚡</div><div style="font-size:12px; color:var(--muted);">SKILL POINTS</div></div>
        <div><div class="big" style="color:var(--blue)">#${career.rank} ${prog.rankDelta > 0 ? `▲${prog.rankDelta}` : ''}</div><div style="font-size:12px; color:var(--muted);">DÜNYA SIRASI</div></div>
      `;

      const notes = [];
      if (result.rival && career.h2h && career.h2h[result.rival.id]) {
        const h2h = career.h2h[result.rival.id];
        notes.push(`<div class="pill" style="color:var(--blue); margin:3px;">⚔️ H2H (${result.rival.name}): ${h2h.w}G - ${h2h.l}M</div>`);
      }
      if (prog.objectiveBonus) {
        notes.push(`<div class="pill" style="color:var(--green-bright); margin:3px;">🎯 HEDEF TAMAMLANDI: ${prog.objectiveBonus.text} (+$${prog.objectiveBonus.rewardCoins} • +${prog.objectiveBonus.rewardSp} SP)</div>`);
      }
      if (prog.wonTrophy) notes.push(`<div class="pill" style="color:var(--gold); margin:3px;">🏆 KUPA KAZANDIN: ${prog.wonTrophy.name}!</div>`);
      if (prog.promotedTier) notes.push(`<div class="pill" style="color:var(--green-bright); margin:3px;">🚀 YENİ LİG AÇILDI: ${prog.promotedTier.name}!</div>`);
      if (prog.newBadges.length) {
        prog.newBadges.forEach((b) => {
          notes.push(`<div class="pill" style="color:var(--purple); margin:3px;">🎖️ ROZET: ${b.icon} ${b.name}</div>`);
        });
      }
      if (prog.seasonSummary) {
        const ss = prog.seasonSummary;
        notes.push(`
          <div class="card-subtle" style="margin-top:10px; border:1px solid var(--gold); text-align:left;">
            <div style="font-size:11px; color:var(--gold); font-weight:800;">🎉 SEZON ${ss.season} ÖZETİ &amp; YIL SONU ÖDÜLÜ</div>
            <div style="font-size:15px; font-weight:900; margin:4px 0;">${ss.award}</div>
            <div style="font-size:12px; color:var(--muted);">
              Yıl Sonu Sırası: <strong style="color:#fff">#${ss.endRank}</strong> (+${ss.rankGain} sıra) •
              ${ss.wins}G-${ss.losses}M • 🏆 ${ss.titles} Kupa
            </div>
            <div style="font-size:12px; color:var(--green-bright); margin-top:4px; font-weight:700;">
              Sezon Sonu Primi: +$${ss.bonusCoins} Coin • +${ss.bonusSp} SP
            </div>
          </div>
        `);
      }
      extrasEl.innerHTML = notes.join('');
    } else if (customTourney && customTourney.active) {
      rewardsEl.classList.add('hidden');
      const sc = `${result.pGames}-${result.oGames}`;
      const ct = customTourney;
      if (result.won) {
        if (ct.round === 0) {
          ct.bracket.qf[0].winner = ct.player.name;
          ct.bracket.qf[0].score = sc;
          ct.bracket.sf[0].a = ct.player.name;
          ct.round = 1;
          extrasEl.innerHTML = `<div class="pill" style="color:var(--green-bright);">✅ YARI FİNALE YÜKSELDİN!</div>`;
        } else if (ct.round === 1) {
          ct.bracket.sf[0].winner = ct.player.name;
          ct.bracket.sf[0].score = sc;
          ct.bracket.final.a = ct.player.name;
          ct.round = 2;
          extrasEl.innerHTML = `<div class="pill" style="color:var(--gold);">🏆 FİNALE YÜKSELDİN!</div>`;
        } else {
          ct.bracket.final.winner = ct.player.name;
          ct.bracket.final.score = sc;
          ct.champion = ct.player.name;
          ct.active = false;
          extrasEl.innerHTML = `<div class="pill" style="color:var(--gold); font-size:13px;">🏆 ÖZEL TURNUVA ŞAMPİYONU: ${ct.player.name}!</div>`;
        }
      } else {
        ct.eliminated = true;
        ct.active = false;
        extrasEl.innerHTML = `<div class="pill" style="color:var(--red);">❌ Özel Turnuvadan elendin!</div>`;
      }
    } else {
      rewardsEl.classList.add('hidden');
      extrasEl.innerHTML = `<div style="text-align:center; color:var(--muted); font-size:13px;">Hızlı Maç tamamlandı. Ödül ve sıralama için Kariyer modunu oyna!</div>`;
    }

    $('modal-result').classList.remove('hidden');
  }

  function handleDrillComplete(d) {
    const coins = d.hits > 0 ? Math.round(35 + d.score * 0.14) : 0;
    const sp = d.hits > 0 ? Math.round(12 + d.hits * 4 + d.perfects * 2) : 0;

    if (career) {
      career.trainedThisWeek = true;
      career.coins += coins;
      career.sp += sp;
      career.totals.perfects += d.perfects;
      career.news.unshift(
        d.hits > 0
          ? `🎯 Antrenman tamamlandı! ${d.hits}/12 hedef isabeti (+${sp} SP, +$${coins} Coin).`
          : `🎯 Antrenman bitti ancak hiç hedef vurulmadı (0 ödül).`
      );
      career.news = career.news.slice(0, 8);
      CourtSZN.state.checkAndAwardBadges(career);
      CourtSZN.state.saveCareer(career);
    }

    $('res-banner').className = `result-banner ${d.hits > 0 ? 'win' : 'lose'}`;
    $('res-title').textContent = d.hits > 0 ? '🎯 ANTRENMAN TAMAMLANDI!' : '🎯 HEDEF VURULMADI';
    $('res-score-line').textContent = `Toplam Puan: ${d.score}`;
    $('res-stats-grid').innerHTML = `
      <div class="kpi"><div class="val" style="color:var(--gold)">${d.hits} / 12</div><div class="lbl">HEDEF İSABETİ</div></div>
      <div class="kpi"><div class="val" style="color:var(--green-bright)">${d.perfects}</div><div class="lbl">YEŞİL PERFECT</div></div>
    `;
    $('res-rewards').classList.remove('hidden');
    $('res-rewards').innerHTML = `
      <div><div class="big">+$${coins}</div><div style="font-size:12px; color:var(--muted);">DEUCE COIN</div></div>
      <div><div class="big" style="color:var(--green-bright)">+${sp} ⚡</div><div style="font-size:12px; color:var(--muted);">SKILL POINTS</div></div>
    `;
    $('res-extras').innerHTML = d.hits === 0
      ? `<div style="text-align:center; color:var(--muted); font-size:12px;">Ödül kazanmak için en az 1 hedef vurmalısın.</div>`
      : '';
    $('modal-result').classList.remove('hidden');
  }

  // ==================== WIRE UP EVENTS ====================
  function bindEvents() {
    $('btn-continue-career').onclick = () => {
      CourtSZN.audio.playClick();
      openHub('play');
    };

    $('btn-new-career').onclick = () => {
      CourtSZN.audio.playClick();
      openCreator();
    };

    $('btn-creator-back').onclick = () => {
      CourtSZN.audio.playClick();
      initTitle();
    };

    if ($('select-player-gender')) {
      $('select-player-gender').onchange = () => {
        draft.gender = $('select-player-gender').value;
        updateCreatorPreview();
      };
    }

    $('btn-start-career-confirm').onclick = () => {
      CourtSZN.audio.playUpgrade();
      career = CourtSZN.state.createCareer({
        name: $('input-player-name').value,
        flag: $('select-player-flag').value,
        gender: $('select-player-gender') ? $('select-player-gender').value : 'male',
        archetypeId: draft.archetypeId,
        skin: draft.skin,
        hair: draft.hair,
        shirt: draft.shirt,
        headband: draft.headband,
      });
      openHub('play');
    };

    // Visual Pre-Match Setup Modal (Pill Selectors + 200 Men/Women Pros + Live Portraits + Difficulty & Length!)
    const quickCfg = { tour: 'male', format: 'singles', surface: 'hard', lighting: 'day', difficulty: 'normal', length: 'quick3' };
    const wirePills = (groupId, cfgKey, onChange) => {
      const grp = $(groupId);
      if (!grp) return;
      grp.querySelectorAll('.opt-pill').forEach((btn) => {
        btn.onclick = () => {
          CourtSZN.audio.playClick();
          quickCfg[cfgKey] = btn.dataset.val;
          grp.querySelectorAll('.opt-pill').forEach((b) => b.classList.toggle('active', b === btn));
          if (onChange) onChange(btn.dataset.val);
        };
      });
    };

    const syncDoublesPickers = () => {
      const isDbl = quickCfg.format === 'doubles';
      if ($('quick-partner-wrap')) $('quick-partner-wrap').classList.toggle('hidden', !isDbl);
      if ($('quick-rival2-wrap')) $('quick-rival2-wrap').classList.toggle('hidden', !isDbl);
    };

    const populateQuickRosters = () => {
      const pSel = $('quick-player');
      const rSel = $('quick-rival');
      const ptSel = $('quick-partner');
      const r2Sel = $('quick-rival2');
      const pool =
        quickCfg.tour === 'female'
          ? CourtSZN.data.WOMEN_RIVALS
          : quickCfg.tour === 'mixed'
          ? CourtSZN.data.ALL_RIVALS
          : CourtSZN.data.MEN_RIVALS;
      const sorted = [...pool].sort((a, b) => b.ovr - a.ovr || a.rank - b.rank);
      const proOpts = sorted
        .map((r) => `<option value="${r.id}">${r.gender === 'female' ? '👩' : '👨'} #${r.rank} ${r.name} (${r.ovr} OVR)</option>`)
        .join('');
      const myOpt = career
        ? `<option value="__career__">⭐ ${career.name} (${CourtSZN.state.calcOvr(CourtSZN.state.calcEffectiveStats(career))} OVR)</option>`
        : '';
      pSel.innerHTML = myOpt + proOpts;
      rSel.innerHTML = proOpts;
      if (ptSel) ptSel.innerHTML = proOpts;
      if (r2Sel) r2Sel.innerHTML = proOpts;

      if (quickCfg.tour === 'female') {
        pSel.value = career && career.gender === 'female' ? '__career__' : 'w3'; // İga Şivontek
        rSel.value = 'w1'; // Serena Vilyams
        if (ptSel) ptSel.value = 'w5'; // Koko Gof
        if (r2Sel) r2Sel.value = 'w9'; // Venüs Vilyams
      } else if (quickCfg.tour === 'mixed') {
        pSel.value = 'm3'; // Karlos Alkaras
        rSel.value = 'm1'; // Nole Kovaç
        if (ptSel) ptSel.value = 'w3'; // İga Şivontek
        if (r2Sel) r2Sel.value = 'w1'; // Serena Vilyams
      } else {
        pSel.value = career && career.gender !== 'female' ? '__career__' : 'm3'; // Karlos Alkaras
        rSel.value = 'm1'; // Nole Kovaç
        if (ptSel) ptSel.value = 'm5'; // Rafa Nadel
        if (r2Sel) r2Sel.value = 'm2'; // Roger Feder
      }
      syncDoublesPickers();
      updateQuickPortraits();
    };

    wirePills('pills-tour', 'tour', populateQuickRosters);
    wirePills('pills-format', 'format', syncDoublesPickers);
    wirePills('pills-surface', 'surface');
    wirePills('pills-lighting', 'lighting');
    wirePills('pills-difficulty', 'difficulty');
    wirePills('pills-length', 'length');

    const updateQuickPortraits = () => {
      const pId = $('quick-player').value;
      const rId = $('quick-rival').value;
      const findPro = (id) => (CourtSZN.data.findRivalById ? CourtSZN.data.findRivalById(id) : CourtSZN.data.RIVALS[0]);
      const pPayload = pId === '__career__' ? buildPlayerPayload(null) : buildPlayerPayload(findPro(pId));
      const rObj = findPro(rId);
      $('quick-p-ovr').textContent = `${pPayload.ovr} OVR`;
      $('quick-r-ovr').textContent = `${rObj.ovr} OVR`;
      CourtSZN.sprites.renderPortrait($('quick-p-portrait'), pPayload.appearance, pPayload.racketColor);
      CourtSZN.sprites.renderPortrait($('quick-r-portrait'), { skin: rObj.skin, hair: rObj.hair, shirt: rObj.shirt, headband: rObj.headband }, rObj.racket);
    };

    $('quick-player').onchange = updateQuickPortraits;
    $('quick-rival').onchange = updateQuickPortraits;

    const openQuickModal = (presetFormat = 'singles') => {
      CourtSZN.audio.playClick();
      quickCfg.format = presetFormat;
      const fmtGrp = $('pills-format');
      if (fmtGrp) {
        fmtGrp.querySelectorAll('.opt-pill').forEach((b) => b.classList.toggle('active', b.dataset.val === presetFormat));
      }
      populateQuickRosters();
      $('modal-quick').classList.remove('hidden');
    };

    $('btn-quick-match').onclick = () => openQuickModal('singles');
    if ($('btn-quick-doubles')) {
      $('btn-quick-doubles').onclick = () => openQuickModal('doubles');
    }

    // Coin -> SP Training Camp buttons in Upgrade Tab
    const bindSpCamp = (btnId, cost, gain) => {
      const btn = $(btnId);
      if (!btn) return;
      btn.onclick = () => {
        if (!career) return;
        if (CourtSZN.state.buySpCamp(career, cost, gain)) {
          CourtSZN.audio.playUpgrade();
          renderHubSidebar();
          renderUpgradeTab();
          renderPlayTab();
        }
      };
    };
    bindSpCamp('btn-sp-camp-sm', 300, 45);
    bindSpCamp('btn-sp-camp-lg', 700, 120);
    $('btn-quick-cancel').onclick = () => $('modal-quick').classList.add('hidden');
    $('btn-quick-start').onclick = () => {
      CourtSZN.audio.playClick();
      $('modal-quick').classList.add('hidden');
      const findPro = (id) => (CourtSZN.data.findRivalById ? CourtSZN.data.findRivalById(id) : CourtSZN.data.RIVALS[0]);
      const chosenPlayerId = $('quick-player').value;
      const customPlayer = chosenPlayerId === '__career__' ? null : findPro(chosenPlayerId);
      const rival = findPro($('quick-rival').value);
      const isDoubles = quickCfg.format === 'doubles';
      const partner = isDoubles && $('quick-partner') ? findPro($('quick-partner').value) : null;
      const rival2 = isDoubles && $('quick-rival2') ? findPro($('quick-rival2').value) : null;

      const lenMap = {
        quick3: { gamesToWin: 3, setsToWin: 1 },
        short4: { gamesToWin: 4, setsToWin: 1 },
        set6: { gamesToWin: 6, setsToWin: 1 },
        atp3: { gamesToWin: 6, setsToWin: 2 },
        slam5: { gamesToWin: 6, setsToWin: 3 },
      };
      const lm = lenMap[quickCfg.length] || lenMap.quick3;

      launchMatch({
        mode: 'match',
        rival,
        rival2,
        partner,
        surfaceId: quickCfg.surface,
        lighting: quickCfg.lighting || 'day',
        gamesToWin: lm.gamesToWin,
        setsToWin: lm.setsToWin,
        difficulty: quickCfg.difficulty,
        quick: true,
        isDoubles,
        customPlayer,
      });
    };

    // Hub tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.onclick = () => {
        CourtSZN.audio.playClick();
        switchHubTab(btn.dataset.tab);
      };
    });

    // Hub buttons
    $('btn-hub-title').onclick = () => {
      CourtSZN.audio.playClick();
      initTitle();
    };

    $('btn-reset-career').onclick = () => {
      if (confirm('Kariyer kaydını silip sıfırdan başlamak istediğine emin misin?')) {
        CourtSZN.state.deleteCareer();
        career = null;
        initTitle();
      }
    };

    if ($('btn-backup-export')) {
      $('btn-backup-export').onclick = () => {
        if (!career) return;
        const code = CourtSZN.state.exportCareerCode(career);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).then(
            () => alert('✅ Kariyer yedek kodun panoya kopyalandı! Güvende saklayabilirsin.'),
            () => prompt('Kariyer Yedek Kodun (kopyala):', code)
          );
        } else {
          prompt('Kariyer Yedek Kodun (kopyala):', code);
        }
      };
    }

    if ($('btn-backup-import')) {
      $('btn-backup-import').onclick = () => {
        const code = prompt('Yüklemek istediğin Kariyer Yedek Kodunu yapıştır:');
        if (!code) return;
        const loaded = CourtSZN.state.importCareerCode(code);
        if (loaded) {
          career = loaded;
          CourtSZN.audio.playUpgrade();
          openHub('play');
          alert(`✅ Hoş geldin ${career.name}! Kariyerin başarıyla yüklendi.`);
        } else {
          alert('❌ Geçersiz yedek kodu.');
        }
      };
    }

    const syncTouchBar = () => {
      const bar = $('touch-controls-bar');
      const btn = $('btn-toggle-touch');
      const pauseBtn = $('btn-pause-toggle-touch');
      const kbdBar = document.querySelector('.controls-strip');
      if (bar) bar.classList.toggle('hidden', !touchMode);
      if (kbdBar) kbdBar.classList.toggle('hidden', touchMode);
      if (btn) btn.classList.toggle('active', touchMode);
      if (pauseBtn) {
        pauseBtn.textContent = touchMode
          ? '📱 DOKUNMATİK KONTROLLER: AÇIK'
          : '📱 DOKUNMATİK KONTROLLER: KAPALI';
      }
    };
    syncTouchBar();
    const toggleTouchControls = () => {
      CourtSZN.audio.playClick();
      touchMode = !touchMode;
      syncTouchBar();
    };
    $('btn-toggle-touch').onclick = toggleTouchControls;
    if ($('btn-pause-toggle-touch')) {
      $('btn-pause-toggle-touch').onclick = toggleTouchControls;
    }

    const syncMuteButtons = (muted) => {
      $('btn-hub-mute').textContent = muted ? '🔇 KAPALI' : '🔊 SES';
      $('btn-match-mute').textContent = muted ? '🔇' : '🔊';
    };
    $('btn-hub-mute').onclick = () => syncMuteButtons(CourtSZN.audio.toggleMute());
    $('btn-match-mute').onclick = () => syncMuteButtons(CourtSZN.audio.toggleMute());

    // Camera Angle Switcher (TV / Behind / Top)
    const camOrder = ['tv', 'behind', 'top'];
    const camLabels = { tv: 'TV YAYINI', behind: 'ARKADAN', top: 'ÜSTTEN' };
    let camMode = 'tv';
    try {
      const saved = localStorage.getItem('deuce99_cam_mode');
      if (saved && camOrder.includes(saved)) camMode = saved;
    } catch (_) {}
    const syncCamUI = () => {
      const pauseCamBtn = $('btn-pause-cam-mode');
      if (pauseCamBtn) pauseCamBtn.textContent = `📷 KAMERA: ${camLabels[camMode]}`;
    };
    syncCamUI();
    const cycleCamera = () => {
      CourtSZN.audio.playClick();
      camMode = camOrder[(camOrder.indexOf(camMode) + 1) % camOrder.length];
      try { localStorage.setItem('deuce99_cam_mode', camMode); } catch (_) {}
      if (engine && engine.setCameraMode) engine.setCameraMode(camMode, true);
      syncCamUI();
    };
    if ($('btn-match-cam')) $('btn-match-cam').onclick = cycleCamera;
    if ($('btn-pause-cam-mode')) $('btn-pause-cam-mode').onclick = cycleCamera;

    // Mobile Semi-Auto Run Assist Switcher (Normal / High)
    let runAssist = 'normal';
    try {
      const savedA = localStorage.getItem('deuce_run_assist');
      if (savedA === 'high' || savedA === 'normal') runAssist = savedA;
    } catch (_) {}
    const syncRunAssistUI = () => {
      const btn = $('btn-pause-run-assist');
      if (btn) btn.textContent = runAssist === 'high' ? '🏃 KOŞU DESTEĞİ: YÜKSEK' : '🏃 KOŞU DESTEĞİ: NORMAL';
    };
    syncRunAssistUI();
    if ($('btn-pause-run-assist')) {
      $('btn-pause-run-assist').onclick = () => {
        CourtSZN.audio.playClick();
        runAssist = runAssist === 'high' ? 'normal' : 'high';
        try { localStorage.setItem('deuce_run_assist', runAssist); } catch (_) {}
        if (engine && engine.setRunAssist) engine.setRunAssist(runAssist);
        syncRunAssistUI();
      };
    }

    // Mobile Touch Button Size Switcher (Small / Normal / Large)
    const sizeOrder = ['sm', 'md', 'lg'];
    const sizeLabels = { sm: 'KÜÇÜK', md: 'NORMAL', lg: 'BÜYÜK' };
    let btnSize = 'md';
    try {
      const savedS = localStorage.getItem('deuce_btn_size');
      if (savedS && sizeOrder.includes(savedS)) btnSize = savedS;
    } catch (_) {}
    const syncBtnSizeUI = () => {
      const bar = $('touch-controls-bar');
      if (bar) {
        bar.classList.toggle('btn-size-sm', btnSize === 'sm');
        bar.classList.toggle('btn-size-lg', btnSize === 'lg');
      }
      const btn = $('btn-pause-btn-size');
      if (btn) btn.textContent = `🎛️ TUŞ BOYUTU: ${sizeLabels[btnSize]}`;
    };
    syncBtnSizeUI();
    if ($('btn-pause-btn-size')) {
      $('btn-pause-btn-size').onclick = () => {
        CourtSZN.audio.playClick();
        btnSize = sizeOrder[(sizeOrder.indexOf(btnSize) + 1) % sizeOrder.length];
        try { localStorage.setItem('deuce_btn_size', btnSize); } catch (_) {}
        syncBtnSizeUI();
      };
    }

    // Legacy hub buttons (guarded — replaced by Seasonal Calendar Hub)
    if ($('btn-play-league')) {
      $('btn-play-league').onclick = () => {
        CourtSZN.audio.playClick();
        const tier = CourtSZN.data.TIERS[career.tier] || CourtSZN.data.TIERS[0];
        const rival = CourtSZN.state.pickNextExhibitionRival(career);
        launchMatch({
          mode: 'match',
          rival,
          surfaceId: rival.surface || tier.surface,
          gamesToWin: tier.gamesToWin,
          isTournament: false,
          quick: false,
        });
      };
    }

    if ($('btn-play-tournament')) {
      $('btn-play-tournament').onclick = () => {
        CourtSZN.audio.playClick();
        if (!career.tournamentProgress || !career.tournamentProgress.active) {
          CourtSZN.state.startTournament(career, career.tier);
        }
        const tp = career.tournamentProgress;
        const tier = CourtSZN.data.TIERS[tp.tier] || CourtSZN.data.TIERS[0];
        const rival = CourtSZN.data.findRivalById
          ? CourtSZN.data.findRivalById(tp.opponents[tp.round], tp.tier)
          : CourtSZN.data.RIVALS[0];
        launchMatch({
          mode: 'match',
          rival,
          surfaceId: tp.customSurface || tier.surface,
          gamesToWin: tp.round === 2 ? Math.max(3, tier.gamesToWin) : 3,
          isTournament: true,
          tournamentRound: tp.round,
          quick: false,
        });
      };
    }

    if ($('btn-play-doubles')) {
      $('btn-play-doubles').onclick = () => {
        CourtSZN.audio.playClick();
        const tier = CourtSZN.data.TIERS[career.tier] || CourtSZN.data.TIERS[0];
        const rival = CourtSZN.state.pickNextExhibitionRival(career);
        launchMatch({
          mode: 'match',
          isDoubles: true,
          rival,
          surfaceId: rival.surface || tier.surface,
          gamesToWin: tier.gamesToWin,
          isTournament: false,
          quick: false,
        });
      };
    }

    if ($('btn-play-drill')) {
      $('btn-play-drill').onclick = () => {
        CourtSZN.audio.playClick();
        const tier = CourtSZN.data.TIERS[career.tier] || CourtSZN.data.TIERS[0];
        launchMatch({
          mode: 'drill',
          rival: CourtSZN.data.RIVALS[0],
          surfaceId: tier.surface,
          quick: false,
        });
      };
    }

    // Pause / Result controls
    $('btn-match-pause').onclick = () => engine && engine.togglePause();
    $('btn-resume-match').onclick = () => engine && engine.togglePause();
    $('btn-quit-match').onclick = () => {
      if (engine) engine.stop();
      $('modal-pause').classList.add('hidden');
      if (isQuickMatch && !career) initTitle();
      else openHub('play');
    };

    $('btn-res-continue').onclick = () => {
      CourtSZN.audio.playClick();
      if (engine) engine.stop();
      $('modal-result').classList.add('hidden');
      if (customTourney) {
        openCustomBracketModal();
        return;
      }
      if (isQuickMatch && !career) initTitle();
      else openHub('play');
    };

    // ==================== CUSTOM 8-PLAYER TOURNAMENT BUILDER ====================
    const ctCfg = { tour: 'male', surface: 'hard', lighting: 'day', difficulty: 'normal' };
    const wireCtPills = (groupId, key, onChange) => {
      const grp = $(groupId);
      if (!grp) return;
      grp.querySelectorAll('.opt-pill').forEach((btn) => {
        btn.onclick = () => {
          CourtSZN.audio.playClick();
          ctCfg[key] = btn.dataset.val;
          grp.querySelectorAll('.opt-pill').forEach((b) => b.classList.toggle('active', b === btn));
          if (onChange) onChange();
        };
      });
    };

    const getCtPool = () => {
      const pool =
        ctCfg.tour === 'female'
          ? CourtSZN.data.WOMEN_RIVALS
          : ctCfg.tour === 'mixed'
          ? CourtSZN.data.ALL_RIVALS
          : CourtSZN.data.MEN_RIVALS;
      return [...pool].sort((a, b) => b.ovr - a.ovr || a.rank - b.rank);
    };

    const populateCustomSlots = (shuffleLegends = false) => {
      const grid = $('ct-slots-grid');
      if (!grid) return;
      const sorted = getCtPool();
      const opts = sorted.map((r) => `<option value="${r.id}">#${r.rank} ${r.name} (${r.ovr})</option>`).join('');
      const topPool = sorted.slice(0, Math.min(20, sorted.length));
      if (shuffleLegends) topPool.sort(() => Math.random() - 0.5);

      grid.innerHTML = Array.from({ length: 8 }, (_, i) => {
        const lbl = i === 0 ? '⭐ SENİN OYUNCUN' : `OYUNCU #${i + 1}`;
        return `
          <div class="ct-slot">
            <label>${lbl}</label>
            <select id="ct-p${i}" class="select-input" style="font-size:11px; padding:4px 6px;">${opts}</select>
          </div>
        `;
      }).join('');

      for (let i = 0; i < 8; i++) {
        const sel = $(`ct-p${i}`);
        if (sel && topPool[i]) sel.value = topPool[i].id;
      }
    };

    wireCtPills('ct-pills-tour', 'tour', () => populateCustomSlots(false));
    wireCtPills('ct-pills-surface', 'surface');
    wireCtPills('ct-pills-lighting', 'lighting');
    wireCtPills('ct-pills-diff', 'difficulty');

    const openCustomBracketModal = () => {
      const modal = $('modal-custom-bracket');
      const view = $('cb-bracket-view');
      const statusEl = $('cb-status-line');
      const playBtn = $('btn-cb-play-next');
      if (!modal || !customTourney) return;
      const ct = customTourney;
      const br = ct.bracket;
      const mBox = (m) => `
        <div class="bracket-match">
          <div class="${m.winner === m.a ? 'bm-win' : ''}">${m.a}</div>
          <div class="${m.winner === m.b ? 'bm-win' : ''}">${m.b} ${m.score ? `<small>${m.score}</small>` : ''}</div>
        </div>
      `;
      view.innerHTML = `
        <div class="bracket-grid">
          <div class="bracket-col"><div class="bracket-lbl">ÇEYREK FİNAL</div>${br.qf.map(mBox).join('')}</div>
          <div class="bracket-col"><div class="bracket-lbl">YARI FİNAL</div>${br.sf.map(mBox).join('')}</div>
          <div class="bracket-col"><div class="bracket-lbl">🏆 FİNAL</div>${mBox(br.final)}</div>
        </div>
      `;
      if (ct.champion) {
        statusEl.textContent = `🏆 ŞAMPİYON: ${ct.champion}!`;
        playBtn.classList.add('hidden');
      } else if (ct.eliminated) {
        statusEl.textContent = `❌ Turnuvadan elendin. Yeni bir 8'li turnuva kurabilirsin!`;
        playBtn.classList.add('hidden');
      } else {
        const rdLbl = ct.round === 0 ? 'ÇEYREK FİNAL' : ct.round === 1 ? 'YARI FİNAL' : 'BÜYÜK FİNAL';
        const nextOpp = ct.round === 0 ? ct.opponents[0] : ct.round === 1 ? ct.opponents[1] : ct.opponents[2];
        statusEl.textContent = `▶ ${rdLbl}: ${ct.player.name} vs ${nextOpp.name} (${nextOpp.ovr} OVR)`;
        playBtn.textContent = `▶ ${rdLbl} OYNA`;
        playBtn.classList.remove('hidden');
      }
      modal.classList.remove('hidden');
    };

    if ($('btn-custom-tourn')) {
      $('btn-custom-tourn').onclick = () => {
        CourtSZN.audio.playClick();
        populateCustomSlots(false);
        $('modal-custom-tourn').classList.remove('hidden');
      };
    }
    if ($('btn-ct-legends')) {
      $('btn-ct-legends').onclick = () => {
        CourtSZN.audio.playClick();
        populateCustomSlots(true);
      };
    }
    if ($('btn-ct-cancel')) {
      $('btn-ct-cancel').onclick = () => $('modal-custom-tourn').classList.add('hidden');
    }
    if ($('btn-ct-start')) {
      $('btn-ct-start').onclick = () => {
        CourtSZN.audio.playUpgrade();
        $('modal-custom-tourn').classList.add('hidden');
        const findPro = (id) => (CourtSZN.data.findRivalById ? CourtSZN.data.findRivalById(id) : CourtSZN.data.RIVALS[0]);
        const p = Array.from({ length: 8 }, (_, i) => findPro($(`ct-p${i}`).value));
        const simMatch = (a, b) => {
          const w = a.ovr + Math.random() * 6 >= b.ovr + Math.random() * 6 ? a : b;
          const sc = ['3-1', '3-2', '3-0'][Math.floor(Math.random() * 3)];
          return { winner: w, score: sc };
        };
        const qf2 = simMatch(p[2], p[3]);
        const qf3 = simMatch(p[4], p[5]);
        const qf4 = simMatch(p[6], p[7]);
        const sf2 = simMatch(qf3.winner, qf4.winner);
        customTourney = {
          active: true,
          round: 0,
          player: p[0],
          opponents: [p[1], qf2.winner, sf2.winner],
          surface: ctCfg.surface,
          lighting: ctCfg.lighting,
          difficulty: ctCfg.difficulty,
          bracket: {
            qf: [
              { a: p[0].name, b: p[1].name, winner: null, score: '' },
              { a: p[2].name, b: p[3].name, winner: qf2.winner.name, score: qf2.score },
              { a: p[4].name, b: p[5].name, winner: qf3.winner.name, score: qf3.score },
              { a: p[6].name, b: p[7].name, winner: qf4.winner.name, score: qf4.score },
            ],
            sf: [
              { a: '?', b: qf2.winner.name, winner: null, score: '' },
              { a: qf3.winner.name, b: qf4.winner.name, winner: sf2.winner.name, score: sf2.score },
            ],
            final: { a: '?', b: sf2.winner.name, winner: null, score: '' },
          },
        };
        openCustomBracketModal();
      };
    }
    if ($('btn-cb-play-next')) {
      $('btn-cb-play-next').onclick = () => {
        if (!customTourney || !customTourney.active) return;
        CourtSZN.audio.playClick();
        $('modal-custom-bracket').classList.add('hidden');
        const ct = customTourney;
        launchMatch({
          mode: 'match',
          customPlayer: ct.player,
          rival: ct.opponents[ct.round],
          surfaceId: ct.surface,
          lighting: ct.lighting,
          difficulty: ct.difficulty,
          gamesToWin: 3,
          setsToWin: 1,
          quick: true,
        });
      };
    }
    if ($('btn-cb-exit')) {
      $('btn-cb-exit').onclick = () => {
        $('modal-custom-bracket').classList.add('hidden');
        customTourney = null;
        initTitle();
      };
    }

    if ($('btn-hawkeye-challenge')) {
      $('btn-hawkeye-challenge').onclick = () => {
        CourtSZN.audio.playClick();
        if (engine) engine.triggerChallenge();
      };
    }
    if ($('btn-hawkeye-skip')) {
      $('btn-hawkeye-skip').onclick = () => {
        CourtSZN.audio.playClick();
        if (engine) engine.skipChallenge();
      };
    }

    // Touch / Mouse Virtual Controls + Analog Joystick
    document.querySelectorAll('.touch-btn').forEach((btn) => {
      const key = btn.dataset.vkey;
      const down = (e) => {
        e.preventDefault();
        if (engine) engine.setVirtualInput(key, true);
      };
      const up = (e) => {
        e.preventDefault();
        if (engine) engine.setVirtualInput(key, false);
      };
      btn.addEventListener('pointerdown', down);
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointerleave', up);
      btn.addEventListener('pointercancel', up);
    });

    const joyZone = $('joystick-zone');
    const joyBase = $('virtual-joystick');
    const joyKnob = $('virtual-joystick-knob');
    const joyModeBtn = $('btn-pause-joy-mode');
    if (joyZone && joyBase && joyKnob) {
      let dynamicJoy = true;
      try {
        dynamicJoy = localStorage.getItem('deuce99_joy_mode') !== 'fixed';
      } catch (_) {}

      const syncJoyModeUI = () => {
        joyZone.classList.toggle('joy-fixed', !dynamicJoy);
        if (joyModeBtn) {
          joyModeBtn.textContent = dynamicJoy
            ? '🕹️ ANALOG: DİNAMİK (SERBEST)'
            : '🕹️ ANALOG: SABİT (ERGONOMİK)';
        }
      };
      syncJoyModeUI();

      if (joyModeBtn) {
        joyModeBtn.onclick = () => {
          CourtSZN.audio.playClick();
          dynamicJoy = !dynamicJoy;
          try {
            localStorage.setItem('deuce99_joy_mode', dynamicJoy ? 'dynamic' : 'fixed');
          } catch (_) {}
          resetJoy();
          syncJoyModeUI();
        };
      }

      let activePointerId = null;
      let originX = 0;
      let originY = 0;
      const maxR = 34;

      const updateJoy = (clientX, clientY) => {
        let dx = clientX - originX;
        let dy = clientY - originY;
        const dist = Math.hypot(dx, dy);
        if (dist > maxR) {
          dx = (dx / dist) * maxR;
          dy = (dy / dist) * maxR;
        }
        joyKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
        if (engine) engine.setAnalogInput(dx / maxR, dy / maxR);
      };

      const resetJoy = () => {
        activePointerId = null;
        joyBase.classList.remove('active');
        joyBase.style.left = '';
        joyBase.style.top = '';
        joyBase.style.bottom = '';
        joyKnob.style.transform = 'translate(-50%, -50%)';
        if (engine) engine.setAnalogInput(0, 0);
      };

      const startJoy = (e, isDynamic) => {
        if (activePointerId !== null) return;
        e.preventDefault();
        activePointerId = e.pointerId;
        joyBase.classList.add('active');

        if (isDynamic) {
          const zRect = joyZone.getBoundingClientRect();
          const baseR = joyBase.offsetWidth / 2 || 48;
          const pad = baseR + 6;
          const relX = Math.max(pad, Math.min(zRect.width - pad, e.clientX - zRect.left));
          const relY = Math.max(pad, Math.min(zRect.height - pad, e.clientY - zRect.top));
          joyBase.style.left = `${relX - baseR}px`;
          joyBase.style.top = `${relY - baseR}px`;
          joyBase.style.bottom = 'auto';
          originX = zRect.left + relX;
          originY = zRect.top + relY;
          try { joyZone.setPointerCapture(e.pointerId); } catch (_) {}
        } else {
          const rect = joyBase.getBoundingClientRect();
          originX = rect.left + rect.width / 2;
          originY = rect.top + rect.height / 2;
          try { joyBase.setPointerCapture(e.pointerId); } catch (_) {}
        }
        updateJoy(e.clientX, e.clientY);
      };

      const moveJoy = (e) => {
        if (activePointerId !== e.pointerId) return;
        e.preventDefault();
        updateJoy(e.clientX, e.clientY);
      };

      const endJoy = (e) => {
        if (activePointerId !== e.pointerId) return;
        resetJoy();
      };

      joyZone.addEventListener('pointerdown', (e) => {
        if (dynamicJoy) startJoy(e, true);
      });
      joyZone.addEventListener('pointermove', moveJoy);
      joyZone.addEventListener('pointerup', endJoy);
      joyZone.addEventListener('pointercancel', endJoy);

      joyBase.addEventListener('pointerdown', (e) => {
        if (!dynamicJoy) startJoy(e, false);
      });
      joyBase.addEventListener('pointermove', moveJoy);
      joyBase.addEventListener('pointerup', endJoy);
      joyBase.addEventListener('pointercancel', endJoy);
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    initTitle();
  });
})(window);
