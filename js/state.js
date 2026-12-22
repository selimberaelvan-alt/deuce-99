// CourtSZN — MyCareer State, OVR Calculator, Persistence & Progression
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
    // Smooth BallSZN-like scaling: cheap early (50-65), rewarding late (85-99)
    const delta = Math.max(0, currentVal - 48);
    const sp = Math.round(8 + delta * 1.45 + (delta > 30 ? (delta - 30) * 1.8 : 0));
    const coins = Math.round(30 + delta * 6.5 + (delta > 30 ? (delta - 30) * 10 : 0));
    return { sp, coins };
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
      coins: 120,
      sp: 25,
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
        round: 0, // 0 = QF, 1 = SF, 2 = Final
        opponents: [],
      },
      news: [
        'Mahalle kortunda yeni bir yetenek konuşuluyor! Kariyerin başlıyor.',
        'İPUCU: Yeşil zamanlama (Perfect) ile A+ notu alıp 2 kat SP & Coin kazan!',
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
      return parsed;
    } catch {
      return null;
    }
  }

  function saveCareer(career) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(career));
    } catch {
      // Ignore storage quota errors
    }
  }

  function deleteCareer() {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {}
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
    if (career.trophies.some((t) => t.tier === 4)) grant('slam_champ');
    if (career.rank <= 1) grant('world_no1');
    return newlyEarned;
  }

  function startTournament(career, tierId, slamId = null) {
    const tourList = CourtSZN.data.getTourRivals ? CourtSZN.data.getTourRivals(career.gender) : CourtSZN.data.RIVALS;
    const pool = tourList.filter((r) => r.tier === tierId);
    const sorted = [...pool].sort((a, b) => a.ovr - b.ovr);
    const opponents = [
      sorted[0]?.id || tourList[0].id,
      sorted[Math.min(Math.floor(sorted.length / 2), sorted.length - 1)]?.id || tourList[0].id,
      sorted[sorted.length - 1]?.id || tourList[0].id,
    ];
    const slam = slamId ? CourtSZN.data.GRAND_SLAMS.find((g) => g.id === slamId) : null;
    career.tournamentProgress = {
      active: true,
      tier: tierId,
      round: 0,
      opponents,
      slamId: slam ? slam.id : null,
      customName: slam ? slam.name : null,
      customSurface: slam ? slam.surface : null,
    };
    saveCareer(career);
    return career.tournamentProgress;
  }

  function getWorldLeaderboard(career) {
    const eff = calcEffectiveStats(career);
    const ovr = calcOvr(eff);
    const tourList = CourtSZN.data.getTourRivals ? CourtSZN.data.getTourRivals(career.gender) : CourtSZN.data.RIVALS;
    const list = tourList.map((r) => ({
      rank: r.rank,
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

  function pickNextExhibitionRival(career) {
    const tourList = CourtSZN.data.getTourRivals ? CourtSZN.data.getTourRivals(career.gender) : CourtSZN.data.RIVALS;
    const pool = tourList.filter((r) => r.tier === career.tier);
    if (!pool.length) return tourList[0];
    const eff = calcEffectiveStats(career);
    const ovr = calcOvr(eff);
    const sorted = [...pool].sort((a, b) => Math.abs(a.ovr - ovr) - Math.abs(b.ovr - ovr));
    const top = sorted.slice(0, Math.min(5, sorted.length));
    return top[Math.floor(Math.random() * top.length)];
  }

  function applyMatchResult(career, result) {
    // result: { won, rival, surface, isTournament, tournamentRound, grade, gradeMult, stats: { aces, winners, perfects } }
    const tierInfo = CourtSZN.data.TIERS[result.rival.tier] || CourtSZN.data.TIERS[0];
    const baseCoins = result.won ? tierInfo.rewardCoins : Math.round(tierInfo.rewardCoins * 0.42);
    const baseSp = result.won ? tierInfo.rewardSp : Math.round(tierInfo.rewardSp * 0.48);

    const tournBonus = result.isTournament ? 1.25 + (result.tournamentRound || 0) * 0.2 : 1.0;
    const earnedCoins = Math.round(baseCoins * result.gradeMult * tournBonus);
    const earnedSp = Math.round(baseSp * result.gradeMult * tournBonus);

    career.coins += earnedCoins;
    career.sp += earnedSp;
    career.week += 1;
    if (career.week > 12) {
      career.week = 1;
      career.season += 1;
    }

    career.totals.aces += result.stats.aces || 0;
    career.totals.winners += result.stats.winners || 0;
    career.totals.perfects += result.stats.perfects || 0;
    if (result.grade === 'A+') career.totals.aPlusGames += 1;

    let rankDelta = 0;
    let wonTrophy = null;
    let promotedTier = null;

    if (result.won) {
      career.wins += 1;
      career.winStreak += 1;
      career.bestStreak = Math.max(career.bestStreak, career.winStreak);
      if (result.surface === 'clay') career.totals.clayWins += 1;

      // Climb ranking cleanly toward tier target
      const prevRank = career.rank;
      const climb = Math.max(2, Math.round((career.rank - Math.max(1, tierInfo.targetRank - 10)) * 0.28 + (result.isTournament ? 12 : 6)));
      career.rank = Math.max(1, career.rank - climb);
      if (result.rival.tier === 4 && result.isTournament && result.tournamentRound === 2) {
        career.rank = 1;
      }
      rankDelta = prevRank - career.rank;

      // Advance tournament
      if (result.isTournament && career.tournamentProgress.active) {
        if (career.tournamentProgress.round < 2) {
          career.tournamentProgress.round += 1;
        } else {
          // Won Championship!
          const tData = CourtSZN.data.TIERS[career.tournamentProgress.tier];
          const trophyTitle = career.tournamentProgress.customName || tData.tournamentName;
          wonTrophy = {
            name: trophyTitle,
            tier: tData.id,
            season: career.season,
          };
          career.trophies.push(wonTrophy);
          career.coins += Math.round(tData.rewardCoins * 0.8);
          career.sp += Math.round(tData.rewardSp * 0.6);
          career.tournamentProgress.active = false;
          career.news.unshift(`🏆 ŞAMPİYON! ${career.name}, ${trophyTitle} kupasını kaldırdı!`);

          // Unlock next tier if currently on this tier
          if (career.tier === tData.id && career.tier < CourtSZN.data.TIERS.length - 1) {
            career.tier += 1;
            promotedTier = CourtSZN.data.TIERS[career.tier];
            career.news.unshift(`🚀 TERFİ! ${promotedTier.name} seviyesine yükseldin!`);
          }
        }
      } else {
        career.news.unshift(`✅ ${result.rival.name} (${result.rival.ovr} OVR) karşısında galibiyet! Not: ${result.grade}`);
      }

      // Auto-promote tier if ranking passed target
      const curTierObj = CourtSZN.data.TIERS[career.tier];
      if (curTierObj && career.rank <= curTierObj.targetRank && career.tier < CourtSZN.data.TIERS.length - 1 && !promotedTier) {
        career.tier += 1;
        promotedTier = CourtSZN.data.TIERS[career.tier];
        career.news.unshift(`🚀 SIRALAMA TERFİSİ! Artık ${promotedTier.name} ligindesin!`);
      }
    } else {
      career.losses += 1;
      career.winStreak = 0;
      if (result.isTournament && career.tournamentProgress.active) {
        career.tournamentProgress.active = false;
        career.news.unshift(`❌ Turnuvadan elendin (${result.rival.name}). Antrenman yapıp daha güçlü dön!`);
      } else {
        career.news.unshift(`📉 ${result.rival.name} maçı kaybettin ama +${earnedSp} SP tecrübe kazandın.`);
      }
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
    checkAndAwardBadges,
    startTournament,
    getWorldLeaderboard,
    pickNextExhibitionRival,
    applyMatchResult,
  };
})(window);
