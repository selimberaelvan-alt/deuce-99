// DEUCE — MyCareer State, ATP/WTA 12-Week Calendar, Entry Rules, H2H, SP Camp & Season End
(function (global) {
  'use strict';

  const CourtSZN = (global.CourtSZN = global.CourtSZN || {});
  const SAVE_KEY = 'courtszn_career_v1';

  const STAT_KEYS = ['serve', 'power', 'control', 'speed', 'stamina', 'volley'];
  const STAT_LABELS = {
    serve: 'SERVİS',
    power: 'GÜÇ',
    control: 'KONTROL',
    speed: 'HIZ',
    stamina: 'DAYANIKLILIK',
    volley: 'VOLE',
  };

  function calcEffectiveStats(career) {
    const base = career.stats;
    const racket = CourtSZN.data.RACKETS.find((r) => r.id === career.equippedRacket) || CourtSZN.data.RACKETS[0];
    const shoe = CourtSZN.data.SHOES.find((s) => s.id === career.equippedShoe) || CourtSZN.data.SHOES[0];
    const out = {};
    for (const k of STAT_KEYS) {
      const bonus = (racket.bonus[k] || 0) + (shoe.bonus[k] || 0);
      out[k] = Math.min(99, (base[k] || 50) + bonus);
    }
    return out;
  }

  function calcOvr(stats) {
    const weighted =
      stats.serve * 0.18 +
      stats.power * 0.20 +
      stats.control * 0.22 +
      stats.speed * 0.17 +
      stats.stamina * 0.13 +
      stats.volley * 0.10;
    return Math.max(50, Math.min(99, Math.round(weighted)));
  }

  function getUpgradeCost(currentVal) {
    if (currentVal >= 99) return null;
    const delta = Math.max(0, currentVal - 48);
    // Balanced SP curve so 1-2 seasons smoothly carry you from 55 -> 85+ OVR
    const sp = Math.round(7 + delta * 1.18 + (delta > 32 ? (delta - 32) * 1.3 : 0));
    const coins = Math.round(28 + delta * 6.0 + (delta > 32 ? (delta - 32) * 8 : 0));
    return { sp, coins };
  }

  function ensureCareerFields(c) {
    if (!c.h2h) c.h2h = {};
    if (!c.seasonStats) c.seasonStats = { wins: 0, losses: 0, titles: 0, startRank: c.rank || 500 };
    if (typeof c.trainedThisWeek !== 'boolean') c.trainedThisWeek = false;
    if (!c.doublesInviteWeek) c.doublesInviteWeek = 0;
    if (!c.surfaceStats) {
      c.surfaceStats = {
        hard: { w: 0, l: 0 },
        clay: { w: 0, l: 0 },
        grass: { w: 0, l: 0 },
        street: { w: 0, l: 0 },
      };
    }
    if (!c.totals) c.totals = { aces: 0, winners: 0, perfects: 0, clayWins: 0, aPlusGames: 0 };
    if (!c.totals.fastestServe) c.totals.fastestServe = 0;
    if (!Array.isArray(c.matchHistory)) c.matchHistory = [];
    return c;
  }

  function isRivalry(career, rivalId) {
    if (!career || !career.h2h || !rivalId) return false;
    const rec = career.h2h[rivalId];
    return !!(rec && rec.w + rec.l >= 3);
  }

  function exportCareerCode(career) {
    try {
      const json = JSON.stringify(career);
      return btoa(unescape(encodeURIComponent(json)));
    } catch {
      return '';
    }
  }

  function importCareerCode(code) {
    try {
      const raw = decodeURIComponent(escape(atob((code || '').trim())));
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.stats || !parsed.name) return null;
      const fixed = ensureCareerFields(parsed);
      saveCareer(fixed);
      return fixed;
    } catch {
      return null;
    }
  }

  function createCareer({ name, flag, gender, archetypeId, skin, hair, shirt, headband }) {
    const arch = CourtSZN.data.ARCHETYPES.find((a) => a.id === archetypeId) || CourtSZN.data.ARCHETYPES[2];
    const career = {
      name: (name || 'ACE PLAYER').trim().slice(0, 16),
      flag: flag || 'TR',
      gender: gender === 'female' ? 'female' : 'male',
      archetypeId: arch.id,
      archetypeName: arch.name,
      appearance: {
        gender: gender === 'female' ? 'female' : 'male',
        skin: skin || '#f7d1b0',
        hair: hair || '#1b1b22',
        shirt: shirt || '#3b82f6',
        headband: headband || '#facc15',
      },
      stats: { ...arch.stats },
      equippedRacket: 'wood',
      ownedRackets: ['wood'],
      equippedShoe: 'basic',
      ownedShoes: ['basic'],
      coins: 150,
      sp: 35,
      rank: 500,
      tier: 0,
      season: 1,
      week: 1,
      wins: 0,
      losses: 0,
      winStreak: 0,
      bestStreak: 0,
      trophies: [],
      badges: [],
      h2h: {},
      trainedThisWeek: false,
      seasonStats: { wins: 0, losses: 0, titles: 0, startRank: 500 },
      pendingSeasonSummary: null,
      totals: {
        aces: 0,
        winners: 0,
        perfects: 0,
        clayWins: 0,
        aPlusGames: 0,
      },
      tournamentProgress: {
        active: false,
        tier: 0,
        round: 0,
        totalRounds: 3,
        opponents: [],
        eventId: null,
        customName: null,
        customSurface: null,
        isQualifying: false,
        gamesToWin: 3,
        setsToWin: 1,
      },
      news: [
        'DEUCE Turu başlıyor! Ocak takviminden ilk turnuvanı seç ve dünya sıralamasında yüksel.',
        'İPUCU: Sıralaman yükseldikçe ATP 250, 500, Masters 1000 ve Grand Slam ana tabloları açılır!',
      ],
    };
    saveCareer(career);
    return career;
  }

  function loadCareer() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.stats) return null;
      return ensureCareerFields(parsed);
    } catch {
      return null;
    }
  }

  function saveCareer(career) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(career));
    } catch {}
  }

  function deleteCareer() {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {}
  }

  function getCurrentCalendarWeek(career) {
    const cal = CourtSZN.data.SEASON_CALENDAR || [];
    const idx = Math.max(0, Math.min(cal.length - 1, (career.week || 1) - 1));
    return cal[idx] || cal[0];
  }

  function getTournamentEntryStatus(career, ev) {
    if (career.rank <= ev.directRank) {
      return { status: 'direct', label: 'ANA TABLO', color: '#4ade80', rounds: 3 };
    }
    if (ev.qualRank && career.rank <= ev.qualRank) {
      return { status: 'qualifying', label: 'ELEME TURU', color: '#facc15', rounds: 4 };
    }
    return { status: 'locked', label: `İlk #${ev.qualRank || ev.directRank} Gerekir`, color: '#94a3b8', rounds: 0 };
  }

  function startCalendarEvent(career, ev) {
    const entry = getTournamentEntryStatus(career, ev);
    if (entry.status === 'locked') return null;

    const tourList = CourtSZN.data.getTourRivals ? CourtSZN.data.getTourRivals(career.gender) : CourtSZN.data.RIVALS;
    const pool = tourList.filter((r) => r.tier === ev.tier);
    const fallbackPool = pool.length >= 3 ? pool : tourList;
    const sorted = [...fallbackPool].sort((a, b) => a.ovr - b.ovr);

    const usedIds = new Set();
    const pickUnique = (frac) => {
      const start = Math.min(sorted.length - 1, Math.max(0, Math.floor((sorted.length - 1) * frac)));
      for (let off = 0; off < sorted.length; off++) {
        for (const dir of [1, -1]) {
          const idx = start + off * dir;
          if (idx >= 0 && idx < sorted.length && !usedIds.has(sorted[idx].id)) {
            usedIds.add(sorted[idx].id);
            return sorted[idx];
          }
        }
      }
      return sorted[start];
    };
    const qfOpp = pickUnique(0.25);
    const sfOpp = pickUnique(0.62);
    const finOpp = pickUnique(0.95);
    const qualOpp = pickUnique(0.06);
    const extra1 = pickUnique(0.18);
    const extra2 = pickUnique(0.45);
    const extra3 = pickUnique(0.78);
    const extra4 = pickUnique(0.86);

    const opponents =
      entry.status === 'qualifying'
        ? [qualOpp.id, qfOpp.id, sfOpp.id, finOpp.id] // Eleme -> QF -> SF -> Final
        : [qfOpp.id, sfOpp.id, finOpp.id]; // QF -> SF -> Final

    const simScore = () => ['6-3', '6-4', '7-5', '7-6'][Math.floor(Math.random() * 4)];
    const bracket = {
      qf: [
        { a: career.name, b: qfOpp.name, bOvr: qfOpp.ovr, winner: null, score: '' },
        { a: sfOpp.name, b: extra1.name, winner: sfOpp.name, score: simScore() },
        { a: extra3.name, b: extra2.name, winner: extra3.name, score: simScore() },
        { a: finOpp.name, b: extra4.name, winner: finOpp.name, score: simScore() },
      ],
      sf: [
        { a: '?', b: sfOpp.name, winner: null, score: '' },
        { a: extra3.name, b: finOpp.name, winner: finOpp.name, score: simScore() },
      ],
      final: { a: '?', b: finOpp.name, winner: null, score: '' },
    };

    career.tournamentProgress = {
      active: true,
      eventId: ev.id,
      tier: ev.tier,
      cat: ev.cat,
      round: 0,
      totalRounds: opponents.length,
      isQualifying: entry.status === 'qualifying',
      opponents,
      bracket,
      customName: ev.name,
      customSurface: ev.surface,
      lighting: ev.lighting || (ev.id === 'w10_gs' ? 'night' : ev.id === 'w6_gs' ? 'sunset' : 'day'),
      gamesToWin: ev.gamesToWin || 3,
      setsToWin: ev.setsToWin || 1,
      rewardCoins: ev.coins,
      rewardSp: ev.sp,
      pts: ev.pts,
      isSlam: !!ev.isSlam,
    };
    saveCareer(career);
    return career.tournamentProgress;
  }

  function getWeeklyDoublesInvite(career) {
    // Organic 3-candidate partner selection on weeks 1, 3, 5, 7, 9, 11!
    if ((career.week || 1) % 2 === 0) return null;
    const tourList = CourtSZN.data.getTourRivals ? CourtSZN.data.getTourRivals(career.gender) : CourtSZN.data.RIVALS;
    const eff = calcEffectiveStats(career);
    const ovr = calcOvr(eff);
    const sorted = [...tourList].sort((a, b) => Math.abs(a.ovr - ovr) - Math.abs(b.ovr - ovr));
    const base = (career.week + career.season) % Math.max(1, Math.min(8, sorted.length - 4));
    const partners = [
      sorted[base % sorted.length],
      sorted[(base + 1) % sorted.length],
      sorted[(base + 2) % sorted.length],
    ].filter(Boolean);
    const rival = sorted[(base + 3) % sorted.length] || sorted[0];
    const rival2 = sorted[(base + 4) % sorted.length] || sorted[1] || sorted[0];
    return { partner: partners[0], partners, rival, rival2 };
  }

  function buySpCamp(career, coinCost, spGain) {
    if (career.coins < coinCost) return false;
    career.coins -= coinCost;
    career.sp += spGain;
    career.news.unshift(`🏋️ Özel Antrenman Kampı tamamlandı! +${spGain} SP kazandın.`);
    career.news = career.news.slice(0, 8);
    saveCareer(career);
    return true;
  }

  function checkAndAwardBadges(career) {
    const eff = calcEffectiveStats(career);
    const ovr = calcOvr(eff);
    const newlyEarned = [];
    const grant = (id) => {
      if (!career.badges.includes(id)) {
        career.badges.push(id);
        const def = CourtSZN.data.BADGES.find((b) => b.id === id);
        if (def) newlyEarned.push(def);
      }
    };

    if (career.wins >= 1) grant('first_win');
    if (career.totals.aces >= 5) grant('ace_machine');
    if (career.totals.perfects >= 25) grant('green_light');
    if (career.totals.aPlusGames >= 1) grant('grade_aplus');
    if (career.bestStreak >= 5) grant('streak_5');
    if (ovr >= 80) grant('ovr_80');
    if (career.trophies.some((t) => t.tier === 4 || t.isSlam)) grant('slam_champ');
    if (career.rank <= 1) grant('world_no1');
    return newlyEarned;
  }

  function getWorldLeaderboard(career) {
    const eff = calcEffectiveStats(career);
    const ovr = calcOvr(eff);
    const tourList = CourtSZN.data.getTourRivals ? CourtSZN.data.getTourRivals(career.gender) : CourtSZN.data.RIVALS;
    // Shift NPC ranks down by 1 when player enters Top 100 so NO two players share the same rank number!
    const list = tourList.map((r) => ({
      rank: career.rank <= 100 && r.rank >= career.rank ? r.rank + 1 : r.rank,
      name: r.name,
      flag: r.flag,
      ovr: r.ovr,
      style: r.style,
      isPlayer: false,
    }));
    list.push({
      rank: career.rank,
      name: career.name,
      flag: career.flag,
      ovr,
      style: career.archetypeName,
      isPlayer: true,
    });
    list.sort((a, b) => a.rank - b.rank || (a.isPlayer ? -1 : 1));
    return list;
  }

  function advanceCalendarWeek(career) {
    career.trainedThisWeek = false;
    career.week += 1;
    let seasonSummary = null;
    if (career.week > 12) {
      // End of Season! Build Season Summary & Year-End Award
      const startRank = career.seasonStats.startRank || 500;
      const climb = Math.max(0, startRank - career.rank);
      const award =
        career.rank <= 1
          ? '👑 Yılın Dünya 1 Numarası!'
          : career.seasonStats.titles >= 3
          ? '🏆 Yılın Şampiyonu!'
          : climb >= 120
          ? '🚀 En Çok Gelişen Oyuncu!'
          : career.season === 1
          ? '⭐ Yılın Çaylağı!'
          : '🎾 İstikrarlı Tur Oyuncusu';
      const bonusCoins = 300 + (career.rank <= 10 ? 800 : career.rank <= 50 ? 450 : 150);
      const bonusSp = 45 + (career.rank <= 10 ? 90 : career.rank <= 50 ? 55 : 25);

      career.coins += bonusCoins;
      career.sp += bonusSp;

      seasonSummary = {
        season: career.season,
        endRank: career.rank,
        rankGain: climb,
        wins: career.seasonStats.wins,
        losses: career.seasonStats.losses,
        titles: career.seasonStats.titles,
        award,
        bonusCoins,
        bonusSp,
      };
      career.pendingSeasonSummary = seasonSummary;
      career.season += 1;
      career.week = 1;
      career.seasonStats = { wins: 0, losses: 0, titles: 0, startRank: career.rank };
      career.news.unshift(`🎉 SEZON ${seasonSummary.season} BİTTİ! ${award} (Yıl Sonu: #${career.rank})`);
    }
    return seasonSummary;
  }

  function applyMatchResult(career, result) {
    ensureCareerFields(career);
    const tp = career.tournamentProgress;
    const tierInfo = CourtSZN.data.TIERS[result.rival.tier] || CourtSZN.data.TIERS[0];

    const evCoins = (result.isTournament && tp && tp.rewardCoins) ? tp.rewardCoins : tierInfo.rewardCoins;
    const evSp = (result.isTournament && tp && tp.rewardSp) ? tp.rewardSp : tierInfo.rewardSp;

    const baseCoins = result.won ? Math.round(evCoins * 0.52) : Math.round(evCoins * 0.25);
    const baseSp = result.won ? Math.round(evSp * 0.65) : Math.round(evSp * 0.35);
    const roundMult = result.isTournament ? 1.0 + (result.tournamentRound || 0) * 0.22 : 1.0;

    let earnedCoins = Math.round(baseCoins * result.gradeMult * roundMult);
    let earnedSp = Math.round(baseSp * result.gradeMult * roundMult);

    // Check Match Objective completion!
    let objectiveBonus = null;
    if (result.objective && result.objective.check && result.objective.check(result.stats)) {
      earnedCoins += result.objective.rewardCoins;
      earnedSp += result.objective.rewardSp;
      objectiveBonus = result.objective;
    }

    // Check Rivalry Prestige Bonus (+20% SP when defeating an Ezeli Rakip!)
    const rivalryMatch = !!(result.rival && isRivalry(career, result.rival.id));
    if (rivalryMatch && result.won) {
      earnedSp = Math.round(earnedSp * 1.2);
    }

    career.coins += earnedCoins;
    career.sp += earnedSp;

    // Update Head-to-Head (H2H) & Surface Win/Loss Records!
    if (result.rival && result.rival.id) {
      if (!career.h2h[result.rival.id]) career.h2h[result.rival.id] = { w: 0, l: 0 };
      if (result.won) career.h2h[result.rival.id].w += 1;
      else career.h2h[result.rival.id].l += 1;
    }
    const surfKey = result.surface || 'hard';
    if (!career.surfaceStats[surfKey]) career.surfaceStats[surfKey] = { w: 0, l: 0 };
    if (result.won) career.surfaceStats[surfKey].w += 1;
    else career.surfaceStats[surfKey].l += 1;

    career.totals.aces += result.stats.aces || 0;
    career.totals.winners += result.stats.winners || 0;
    career.totals.perfects += result.stats.perfects || 0;
    if ((result.stats.fastestServe || 0) > (career.totals.fastestServe || 0)) {
      career.totals.fastestServe = result.stats.fastestServe;
    }
    if (result.grade === 'A+') career.totals.aPlusGames += 1;

    // Record into Match History (Last 10 Matches Archive!)
    const histScore =
      result.setsToWin > 1 && result.setHistory && result.setHistory.length
        ? result.setHistory.join(', ')
        : `${result.pGames}-${result.oGames}`;
    career.matchHistory.unshift({
      won: !!result.won,
      rivalName: (result.rival && result.rival.name) || 'Rakip',
      rivalOvr: (result.rival && result.rival.ovr) || 70,
      score: histScore,
      surface: surfKey,
      eventName: result.isTournament && tp && tp.customName ? tp.customName : '2v2 Çiftler / Tur',
      grade: result.grade || 'B',
      season: career.season,
      week: career.week,
    });
    career.matchHistory = career.matchHistory.slice(0, 10);

    let rankDelta = 0;
    let wonTrophy = null;
    let promotedTier = null;
    let seasonSummary = null;

    if (result.won) {
      career.wins += 1;
      career.seasonStats.wins += 1;
      career.winStreak += 1;
      career.bestStreak = Math.max(career.bestStreak, career.winStreak);
      if (result.surface === 'clay') career.totals.clayWins += 1;

      const prevRank = career.rank;
      const ptsWeight = result.isTournament && tp && tp.pts ? Math.min(2.2, 0.7 + tp.pts / 700) : 0.75;
      const climb = Math.max(2, Math.round((career.rank * 0.12 + 8) * ptsWeight));
      career.rank = Math.max(1, career.rank - climb);
      if (result.isTournament && tp && tp.isSlam && tp.round >= (tp.totalRounds || 3) - 1 && career.rank <= 6) {
        career.rank = 1;
      }
      rankDelta = prevRank - career.rank;

      // Advance Tournament Round or finish week!
      if (result.isTournament && tp && tp.active) {
        const lastRound = (tp.totalRounds || 3) - 1;
        // Update live 8-player bracket progression!
        if (tp.bracket) {
          const offset = tp.isQualifying ? 1 : 0;
          const mainRd = tp.round - offset;
          const scoreStr = `${result.pGames}-${result.oGames}`;
          if (mainRd === 0) {
            tp.bracket.qf[0].winner = career.name;
            tp.bracket.qf[0].score = scoreStr;
            tp.bracket.sf[0].a = career.name;
          } else if (mainRd === 1) {
            tp.bracket.sf[0].winner = career.name;
            tp.bracket.sf[0].score = scoreStr;
            tp.bracket.final.a = career.name;
          } else if (mainRd === 2) {
            tp.bracket.final.winner = career.name;
            tp.bracket.final.score = scoreStr;
          }
        }
        if (tp.round < lastRound) {
          tp.round += 1;
          career.news.unshift(`✅ ${tp.customName}: ${result.rival.name} elendi! Sıradaki tur başlıyor.`);
        } else {
          // Championship Trophy!
          const trophyTitle = tp.customName || tierInfo.tournamentName;
          wonTrophy = {
            name: trophyTitle,
            tier: tp.tier,
            isSlam: !!tp.isSlam,
            season: career.season,
          };
          career.trophies.push(wonTrophy);
          career.seasonStats.titles += 1;
          career.coins += Math.round(evCoins * 0.75);
          career.sp += Math.round(evSp * 0.65);
          tp.active = false;
          career.news.unshift(`🏆 ŞAMPİYON! ${career.name}, ${trophyTitle} kupasını kaldırdı!`);
          seasonSummary = advanceCalendarWeek(career);
        }
      } else {
        career.news.unshift(`✅ ${result.rival.name} (${result.rival.ovr} OVR) karşısında galibiyet! Not: ${result.grade}`);
        seasonSummary = advanceCalendarWeek(career);
      }

      // Update Tier cleanly based on World Ranking
      const newTier = career.rank <= 15 ? 4 : career.rank <= 55 ? 3 : career.rank <= 140 ? 2 : career.rank <= 280 ? 1 : 0;
      if (newTier > career.tier) {
        career.tier = newTier;
        promotedTier = CourtSZN.data.TIERS[career.tier];
        career.news.unshift(`🚀 YENİ SEVİYE! Artık ${promotedTier.name} kategorisindesin!`);
      }
    } else {
      career.losses += 1;
      career.seasonStats.losses += 1;
      career.winStreak = 0;
      if (result.isTournament && tp && tp.active) {
        tp.active = false;
        career.news.unshift(`❌ ${tp.customName} turnuvasından elendin (${result.rival.name}).`);
      } else {
        career.news.unshift(`📉 ${result.rival.name} maçını kaybettin ama +${earnedSp} SP tecrübe kazandın.`);
      }
      seasonSummary = advanceCalendarWeek(career);
    }

    career.news = career.news.slice(0, 8);
    const newBadges = checkAndAwardBadges(career);
    saveCareer(career);

    return {
      earnedCoins,
      earnedSp,
      rankDelta,
      wonTrophy,
      promotedTier,
      newBadges,
      objectiveBonus,
      seasonSummary,
      rivalryMatch,
    };
  }

  CourtSZN.state = {
    STAT_KEYS,
    STAT_LABELS,
    calcEffectiveStats,
    calcOvr,
    getUpgradeCost,
    createCareer,
    loadCareer,
    saveCareer,
    deleteCareer,
    isRivalry,
    exportCareerCode,
    importCareerCode,
    getCurrentCalendarWeek,
    getTournamentEntryStatus,
    startCalendarEvent,
    getWeeklyDoublesInvite,
    buySpCamp,
    checkAndAwardBadges,
    getWorldLeaderboard,
    applyMatchResult,
  };
})(window);
