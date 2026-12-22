// MATCHPOINT — Game Data: 4 Surfaces, 4 Grand Slams, 25 Parody Pros, Gear, Badges, Commentary
(function (global) {
  'use strict';

  const CourtSZN = (global.CourtSZN = global.CourtSZN || {});

  const SURFACES = {
    street: {
      id: 'street',
      name: 'Mahalle Asfaltı',
      badge: 'SOKAK',
      courtColor: '#4c5769',
      courtInner: '#59667a',
      outerColor: '#373e4d',
      lineColor: '#e8edf5',
      bounceRestitution: 0.78,
      bounceFriction: 0.90,
      ballSpeedMult: 1.02,
      topspinKick: 1.12,
      sliceSkid: 1.05,
      bounceParticles: 7,
      dustColor: '#98a6bd',
      skyTop: '#241c38',
      skyBottom: '#693954',
      ambient: 'sunset',
    },
    clay: {
      id: 'clay',
      name: 'Paris Kızıl Toprak',
      badge: 'TOPRAK',
      courtColor: '#c45b33',
      courtInner: '#cf653b',
      outerColor: '#9b4425',
      lineColor: '#f8f2e8',
      bounceRestitution: 0.85,
      bounceFriction: 0.76,
      ballSpeedMult: 0.91,
      topspinKick: 1.26,
      sliceSkid: 0.88,
      bounceParticles: 11,
      dustColor: '#e38859',
      skyTop: '#1f3654',
      skyBottom: '#4e7ca8',
      ambient: 'day',
    },
    hard: {
      id: 'hard',
      name: 'Pro Sert Kort',
      badge: 'SERT',
      courtColor: '#2563a8',
      courtInner: '#2e74c2',
      outerColor: '#1f7a5a',
      lineColor: '#ffffff',
      bounceRestitution: 0.79,
      bounceFriction: 0.91,
      ballSpeedMult: 1.05,
      topspinKick: 1.08,
      sliceSkid: 1.04,
      bounceParticles: 6,
      dustColor: '#93c5fd',
      skyTop: '#0f172a',
      skyBottom: '#1e3a5f',
      ambient: 'night',
    },
    grass: {
      id: 'grass',
      name: 'Grand Slam Çim',
      badge: 'ÇİM',
      courtColor: '#257d3e',
      courtInner: '#2c8f47',
      outerColor: '#1a5c2d',
      lineColor: '#f8fafc',
      bounceRestitution: 0.69,
      bounceFriction: 0.97,
      ballSpeedMult: 1.12,
      topspinKick: 0.90,
      sliceSkid: 1.28,
      bounceParticles: 9,
      dustColor: '#86efac',
      skyTop: '#16354d',
      skyBottom: '#2b6cb0',
      ambient: 'stadium',
    },
  };

  const GRAND_SLAMS = [
    { id: 'melbourne', name: 'Melbourne Open', surface: 'hard', tag: 'OCAK • SERT', color: '#38bdf8' },
    { id: 'paris', name: 'Paris Clay Slam', surface: 'clay', tag: 'MAYIS • TOPRAK', color: '#f97316' },
    { id: 'london', name: 'London Grass Slam', surface: 'grass', tag: 'TEMMUZ • ÇİM', color: '#22c55e' },
    { id: 'nyc', name: 'NYC Night Open', surface: 'hard', tag: 'EYLÜL • GECE', color: '#a855f7' },
  ];

  const ARCHETYPES = [
    {
      id: 'big_server',
      name: 'Roket Servis',
      tag: 'ACE MAKİNESİ',
      desc: 'Öldürücü servisler ve ağır forehandler. Puanları kısa kesmeyi sever.',
      stats: { serve: 63, power: 60, control: 51, speed: 52, stamina: 53, volley: 54 },
      color: '#f97316',
    },
    {
      id: 'baseliner',
      name: 'Arka Çizgi Ustası',
      tag: 'AĞIR TOPSPIN',
      desc: 'Çizgi gerisinden keskin açılar ve bitmeyen ralli baskısı kurar.',
      stats: { serve: 53, power: 61, control: 60, speed: 54, stamina: 58, volley: 49 },
      color: '#ef4444',
    },
    {
      id: 'all_court',
      name: 'Komple Oyuncu',
      tag: 'HER KORTA UYGUN',
      desc: 'Hem servis-vole hem arka çizgi. Dengeli ve yaratıcı oyun stili.',
      stats: { serve: 57, power: 56, control: 57, speed: 56, stamina: 55, volley: 60 },
      color: '#38bdf8',
    },
    {
      id: 'counterpuncher',
      name: 'Duvar / Kontracı',
      tag: 'HIZ & SAVUNMA',
      desc: 'Her topa yetişir, rakipleri hataya zorlar ve keskin kontralar vurur.',
      stats: { serve: 51, power: 52, control: 61, speed: 63, stamina: 62, volley: 52 },
      color: '#22c55e',
    },
  ];

  const APPEARANCE_PRESETS = {
    skins: ['#f7d1b0', '#e5b288', '#c68652', '#8d5524', '#5c3317'],
    hairs: ['#1b1b22', '#4a2c18', '#b87a2e', '#d9483b', '#e2e8f0', '#38bdf8'],
    shirts: ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#f8fafc', '#14b8a6', '#ec4899'],
    headbands: ['#facc15', '#ffffff', '#ef4444', '#38bdf8', '#22c55e', 'none'],
    flags: [
      { code: 'TR', label: '🇹🇷 Türkiye' },
      { code: 'ES', label: '🇪🇸 İspanya' },
      { code: 'US', label: '🇺🇸 ABD' },
      { code: 'IT', label: '🇮🇹 İtalya' },
      { code: 'RS', label: '🇷🇸 Sırbistan' },
      { code: 'CH', label: '🇨🇭 İsviçre' },
      { code: 'JP', label: '🇯🇵 Japonya' },
      { code: 'FR', label: '🇫🇷 Fransa' },
      { code: 'BR', label: '🇧🇷 Brezilya' },
    ],
  };

  const TIERS = [
    {
      id: 0,
      name: 'MAHALLE & LİSE',
      shortName: 'SOKAK',
      surface: 'street',
      minOvr: 50,
      targetRank: 250,
      rewardCoins: 185,
      rewardSp: 36,
      gamesToWin: 3,
      tournamentName: 'Mahalle Yaz Kupası',
      color: '#f59e0b',
      desc: 'Asfalt kortta adını duyur, lise seçmelerini kazan ve scoutların dikkatini çek.',
    },
    {
      id: 1,
      name: 'GENÇLER & KULÜP',
      shortName: 'GENÇLER',
      surface: 'clay',
      minOvr: 62,
      targetRank: 120,
      rewardCoins: 330,
      rewardSp: 58,
      gamesToWin: 3,
      tournamentName: 'Akdeniz Gençler Open',
      color: '#ea580c',
      desc: 'Kızıl toprak kortta kulüp şampiyonlarıyla kapış, profesyonel lisansı kap.',
    },
    {
      id: 2,
      name: 'CHALLENGER TURU',
      shortName: 'CHALLENGER',
      surface: 'hard',
      minOvr: 73,
      targetRank: 40,
      rewardCoins: 540,
      rewardSp: 82,
      gamesToWin: 3,
      tournamentName: 'İstanbul Challenger 125',
      color: '#3b82f6',
      desc: 'Stadyum ışıkları altında yükselen yıldızlara karşı ilk 40 mücadelesi.',
    },
    {
      id: 3,
      name: 'MASTERS 1000 TURU',
      shortName: 'MASTERS',
      surface: 'hard',
      minOvr: 83,
      targetRank: 10,
      rewardCoins: 880,
      rewardSp: 118,
      gamesToWin: 3,
      tournamentName: 'Masters 1000 Şampiyonası',
      color: '#a855f7',
      desc: 'Dünya ilk 10 kapısı! Elit rakiplere karşı Masters kupasını kovala.',
    },
    {
      id: 4,
      name: 'GRAND SLAM & EFSANELER',
      shortName: 'GRAND SLAM',
      surface: 'grass',
      minOvr: 91,
      targetRank: 1,
      rewardCoins: 1600,
      rewardSp: 175,
      gamesToWin: 4,
      tournamentName: 'London Grass Slam',
      color: '#22c55e',
      desc: '4 büyük Grand Slam, merkez kort ve efsaneler! Kupayı kaldırıp #1 ol.',
    },
  ];

  // 25 Iconic Parody / Real-Inspired Tennis Pros across all 5 Tiers!
  const RIVALS = [
    // Tier 0 — Street & Turkish Local Circuit (52–62 OVR, Ranks #420–#260)
    { id: 'r1', rank: 420, tier: 0, name: 'Kaan "Kort" Demir', flag: 'TR', ovr: 52, style: 'Sokak Oyuncusu', surface: 'street', skin: '#f7d1b0', hair: '#1b1b22', shirt: '#f97316', headband: '#ffffff', racket: '#cbd5e1', stats: { serve: 50, power: 53, control: 51, speed: 54, stamina: 52, volley: 48 } },
    { id: 'r2', rank: 375, tier: 0, name: 'Arda Kaya', flag: 'TR', ovr: 55, style: 'Lise Kaptanı', surface: 'street', skin: '#e5b288', hair: '#4a2c18', shirt: '#3b82f6', headband: '#facc15', racket: '#94a3b8', stats: { serve: 55, power: 54, control: 56, speed: 55, stamina: 56, volley: 52 } },
    { id: 'r3', rank: 330, tier: 0, name: 'Cem İlkerli', flag: 'TR', ovr: 58, style: 'Ulusal Genç', surface: 'street', skin: '#f7d1b0', hair: '#1b1b22', shirt: '#ef4444', headband: '#ffffff', racket: '#ef4444', stats: { serve: 58, power: 59, control: 58, speed: 58, stamina: 57, volley: 55 } },
    { id: 'r4', rank: 295, tier: 0, name: 'Altuğ Çelik', flag: 'TR', ovr: 60, style: 'Sert Forehand', surface: 'street', skin: '#e5b288', hair: '#4a2c18', shirt: '#ef4444', headband: 'none', racket: '#38bdf8', stats: { serve: 61, power: 62, control: 60, speed: 59, stamina: 60, volley: 57 } },
    { id: 'r5', rank: 260, tier: 0, name: 'Emre Yıldız', flag: 'TR', ovr: 62, style: 'Bölge Şampiyonu', surface: 'street', skin: '#f7d1b0', hair: '#1b1b22', shirt: '#22c55e', headband: '#facc15', racket: '#22c55e', stats: { serve: 62, power: 62, control: 63, speed: 61, stamina: 62, volley: 59 } },

    // Tier 1 — Juniors & Club Clay (64–72 OVR, Ranks #225–#125)
    { id: 'r6', rank: 225, tier: 1, name: 'Joao Fons', flag: 'BR', ovr: 64, style: 'Brezilya Ateşi', surface: 'clay', skin: '#c68652', hair: '#4a2c18', shirt: '#facc15', headband: '#22c55e', racket: '#f59e0b', stats: { serve: 63, power: 67, control: 64, speed: 65, stamina: 66, volley: 59 } },
    { id: 'r7', rank: 195, tier: 1, name: 'Gael Monfi', flag: 'FR', ovr: 67, style: 'Akrobat Şovmen', surface: 'clay', skin: '#5c3317', hair: '#1b1b22', shirt: '#3b82f6', headband: '#ffffff', racket: '#38bdf8', stats: { serve: 67, power: 68, control: 65, speed: 73, stamina: 68, volley: 66 } },
    { id: 'r8', rank: 168, tier: 1, name: 'Lorenzo Museti', flag: 'IT', ovr: 69, style: 'Tek El Sanatçı', surface: 'clay', skin: '#e5b288', hair: '#4a2c18', shirt: '#14b8a6', headband: 'none', racket: '#14b8a6', stats: { serve: 66, power: 69, control: 72, speed: 70, stamina: 71, volley: 69 } },
    { id: 'r9', rank: 145, tier: 1, name: 'Diego Şvartz', flag: 'ES', ovr: 71, style: 'Toprak Savaşçısı', surface: 'clay', skin: '#e5b288', hair: '#1b1b22', shirt: '#38bdf8', headband: '#ffffff', racket: '#38bdf8', stats: { serve: 64, power: 70, control: 74, speed: 75, stamina: 76, volley: 67 } },
    { id: 'r10', rank: 125, tier: 1, name: 'Mateo Beret', flag: 'IT', ovr: 73, style: 'Çekiç Forehand', surface: 'clay', skin: '#e5b288', hair: '#1b1b22', shirt: '#f8fafc', headband: '#22c55e', racket: '#ef4444', stats: { serve: 77, power: 76, control: 71, speed: 70, stamina: 71, volley: 70 } },

    // Tier 2 — Challenger Tour (75–82 OVR, Ranks #105–#42)
    { id: 'r11', rank: 105, tier: 2, name: 'Kenji Nişi', flag: 'JP', ovr: 75, style: 'Hızlı Kontracı', surface: 'hard', skin: '#f7d1b0', hair: '#1b1b22', shirt: '#f8fafc', headband: '#ef4444', racket: '#f43f5e', stats: { serve: 71, power: 74, control: 79, speed: 81, stamina: 78, volley: 73 } },
    { id: 'r12', rank: 86, tier: 2, name: 'Fransis Tiaf', flag: 'US', ovr: 77, style: 'Büyük Maç Oyuncusu', surface: 'hard', skin: '#5c3317', hair: '#1b1b22', shirt: '#ec4899', headband: '#ffffff', racket: '#facc15', stats: { serve: 77, power: 79, control: 76, speed: 79, stamina: 77, volley: 76 } },
    { id: 'r13', rank: 68, tier: 2, name: 'Holger Run', flag: 'FR', ovr: 79, style: 'Agresif Genç', surface: 'clay', skin: '#f7d1b0', hair: '#b87a2e', shirt: '#ef4444', headband: '#ffffff', racket: '#38bdf8', stats: { serve: 78, power: 81, control: 79, speed: 81, stamina: 80, volley: 76 } },
    { id: 'r14', rank: 54, tier: 2, name: 'Ben Şelton', flag: 'US', ovr: 81, style: 'Solak Roket Servis', surface: 'hard', skin: '#8d5524', hair: '#1b1b22', shirt: '#a855f7', headband: 'none', racket: '#a855f7', stats: { serve: 87, power: 84, control: 76, speed: 81, stamina: 79, volley: 78 } },
    { id: 'r15', rank: 42, tier: 2, name: 'Nik Kiryos', flag: 'US', ovr: 83, style: 'Şovmen & Ace', surface: 'grass', skin: '#c68652', hair: '#1b1b22', shirt: '#14b8a6', headband: '#facc15', racket: '#22c55e', stats: { serve: 89, power: 85, control: 81, speed: 79, stamina: 76, volley: 85 } },

    // Tier 3 — Masters 1000 Pro Tour (85–91 OVR, Ranks #32–#11)
    { id: 'r16', rank: 32, tier: 3, name: 'Casper Rud', flag: 'FR', ovr: 85, style: 'Ağır Topspin', surface: 'clay', skin: '#f7d1b0', hair: '#b87a2e', shirt: '#22c55e', headband: '#ffffff', racket: '#facc15', stats: { serve: 83, power: 86, control: 87, speed: 85, stamina: 89, volley: 80 } },
    { id: 'r17', rank: 24, tier: 3, name: 'Andrey Rubel', flag: 'RS', ovr: 87, style: 'Bomba Forehand', surface: 'hard', skin: '#f7d1b0', hair: '#d9483b', shirt: '#f97316', headband: 'none', racket: '#f97316', stats: { serve: 86, power: 91, control: 86, speed: 86, stamina: 87, volley: 82 } },
    { id: 'r18', rank: 18, tier: 3, name: 'Stef Tsitsi', flag: 'IT', ovr: 88, style: 'Tek El Maestro', surface: 'clay', skin: '#e5b288', hair: '#4a2c18', shirt: '#3b82f6', headband: '#ffffff', racket: '#38bdf8', stats: { serve: 88, power: 89, control: 88, speed: 87, stamina: 88, volley: 88 } },
    { id: 'r19', rank: 14, tier: 3, name: 'Aleks Zver', flag: 'CH', ovr: 90, style: 'Çift El Backhand', surface: 'hard', skin: '#f7d1b0', hair: '#b87a2e', shirt: '#1e293b', headband: '#38bdf8', racket: '#38bdf8', stats: { serve: 92, power: 90, control: 90, speed: 89, stamina: 90, volley: 85 } },
    { id: 'r20', rank: 11, tier: 3, name: 'Danil Medev', flag: 'RS', ovr: 91, style: 'Ahtapot Savunma', surface: 'hard', skin: '#f7d1b0', hair: '#4a2c18', shirt: '#f8fafc', headband: 'none', racket: '#e2e8f0', stats: { serve: 90, power: 88, control: 93, speed: 92, stamina: 95, volley: 85 } },

    // Tier 4 — Grand Slam Legends (95–98 OVR, Top 5!)
    { id: 'r21', rank: 5, tier: 4, name: 'Rafa Nadel', flag: 'ES', ovr: 95, style: 'Toprak Kralı', surface: 'clay', skin: '#c68652', hair: '#1b1b22', shirt: '#f97316', headband: '#ffffff', racket: '#facc15', stats: { serve: 90, power: 97, control: 96, speed: 94, stamina: 99, volley: 92 } },
    { id: 'r22', rank: 4, tier: 4, name: 'Yanik Siner', flag: 'IT', ovr: 95, style: 'Lazer Makine', surface: 'hard', skin: '#f7d1b0', hair: '#d9483b', shirt: '#22c55e', headband: '#ffffff', racket: '#f97316', stats: { serve: 94, power: 97, control: 96, speed: 94, stamina: 95, volley: 91 } },
    { id: 'r23', rank: 3, tier: 4, name: 'Karlos Alkaras', flag: 'ES', ovr: 96, style: 'Süper Atlet & Drop', surface: 'grass', skin: '#e5b288', hair: '#1b1b22', shirt: '#f8fafc', headband: '#22c55e', racket: '#facc15', stats: { serve: 93, power: 97, control: 96, speed: 98, stamina: 97, volley: 95 } },
    { id: 'r24', rank: 2, tier: 4, name: 'Roger Feder', flag: 'CH', ovr: 97, style: 'Çim Maestrosu', surface: 'grass', skin: '#f7d1b0', hair: '#4a2c18', shirt: '#f8fafc', headband: '#ffffff', racket: '#ef4444', stats: { serve: 96, power: 95, control: 98, speed: 95, stamina: 94, volley: 99 } },
    { id: 'r25', rank: 1, tier: 4, name: 'Nole Kovaç', flag: 'RS', ovr: 98, style: 'Kusursuz Efsane', surface: 'hard', skin: '#f7d1b0', hair: '#1b1b22', shirt: '#14b8a6', headband: 'none', racket: '#a855f7', stats: { serve: 96, power: 96, control: 99, speed: 98, stamina: 99, volley: 96 } },
  ];

  const RACKETS = [
    { id: 'wood', name: 'Sokak Raketi', price: 0, color: '#cbd5e1', bonus: {}, desc: 'Başlangıç raketi. İdare eder.' },
    { id: 'carbon', name: 'Carbon Blade 98', price: 240, color: '#38bdf8', bonus: { control: 3, power: 2 }, desc: 'Keskin kontrol ve temiz his.' },
    { id: 'viper', name: 'Viper Aero Spin', price: 520, color: '#facc15', bonus: { power: 5, serve: 3 }, desc: 'Ağır topspin ve hızlı servis.' },
    { id: 'crimson', name: 'Crimson Pro Tour', price: 950, color: '#ef4444', bonus: { serve: 5, control: 5, volley: 3 }, desc: 'Masters oyuncularının tercihi.' },
    { id: 'apex', name: 'Apex Neon Titan', price: 1650, color: '#a855f7', bonus: { power: 7, control: 6, serve: 5 }, desc: 'Grand Slam seviyesi güç & hassasiyet.' },
    { id: 'gold', name: 'DEUCE Gold Legend', price: 2800, color: '#fbbf24', bonus: { serve: 8, power: 8, control: 8, volley: 6 }, desc: 'Dünya 1 numaralarına özel altın raket.' },
  ];

  const SHOES = [
    { id: 'basic', name: 'Eski Spor Ayakkabı', price: 0, color: '#94a3b8', bonus: {}, desc: 'Asfaltta aşınmış ama iş görür.' },
    { id: 'claygrip', name: 'ClayGrip Runner', price: 220, color: '#f97316', bonus: { speed: 3, stamina: 2 }, desc: 'Kortta daha dengeli adımlar.' },
    { id: 'turbo', name: 'TurboCourt Vapor', price: 640, color: '#22c55e', bonus: { speed: 5, stamina: 4 }, desc: 'Kısa toplara roket gibi yetiş.' },
    { id: 'slamair', name: 'Grand Slam Air', price: 1400, color: '#38bdf8', bonus: { speed: 8, stamina: 7 }, desc: 'Zirve hızı ve bitmeyen kondisyon.' },
  ];

  const BADGES = [
    { id: 'first_win', name: 'İlk Galibiyet', icon: '🏆', desc: 'Kariyerindeki ilk maçı kazan.' },
    { id: 'ace_machine', name: 'Ace Makinesi', icon: '⚡', desc: 'Kariyerinde toplam 5 Ace at.' },
    { id: 'green_light', name: 'Yeşil Işık', icon: '🎯', desc: 'Toplam 25 kez MÜKEMMEL vuruş yap.' },
    { id: 'grade_aplus', name: 'A+ Yıldız', icon: '⭐', desc: 'Bir maçı A+ performans notuyla bitir.' },
    { id: 'streak_5', name: 'Durdurulamaz', icon: '🔥', desc: 'Üst üste 5 maç kazan.' },
    { id: 'ovr_80', name: 'Pro Yıldız', icon: '💎', desc: '80 OVR seviyesine ulaş.' },
    { id: 'slam_champ', name: 'Grand Slam', icon: '👑', desc: 'Grand Slam turnuvasını kazan.' },
    { id: 'world_no1', name: 'Dünya #1', icon: '🌍', desc: 'Dünya sıralamasında 1 numara ol.' },
  ];

  const COMMENTARY = {
    perfect: [
      'YEŞİL IŞIK! MÜKEMMEL ZAMANLAMA!',
      'ROKET GİBİ VURUŞ! KORT ALEV ALDI!',
      'SWEET SPOT! KUSURSUZ TEMAS!',
      'İNANILMAZ VURUŞ! SPİKER AYAKTA!',
    ],
    ace: [
      'ACE!! RAKİP TOPU SADECE İZLEDİ!',
      'ÇİZGİYE ÇAKILAN SERVİS — ACE!',
      'MÜKEMMEL ACE! TRİBÜNLER COŞTU!',
    ],
    winner: [
      'NEFİS BİR WINNER! KÖŞEYE İĞNE DELİĞİNDEN!',
      'HARİKA BİTİRİŞ! PUAN SENİN!',
      'SAF YETENEK! RAKİP YETİŞEMEDİ!',
    ],
    dropWinner: [
      'KADİFE DOKUNUŞ! DROP SHOT İLE ŞAH MAT!',
      'FİLE ÖNÜNE ÖLDÜRÜCÜ KISA TOP!',
    ],
    lobWinner: [
      'USTACA AŞIRTMA (LOB)! RAKİBİN ÜSTÜNDEN GEÇTİ!',
    ],
    fault: [
      'FAUL! İkinci serviste dikkatli ol.',
      'Servis dışarıda — 2. servis geliyor.',
    ],
    doubleFault: [
      'ÇİFT HATA! Rakibe bedava puan gitti.',
    ],
    opponentWin: [
      'Rakip sert karşılık verdi, puan onun.',
      'Zorlu top, bir sonraki puanda toparla!',
      'Rakip çizgiyi buldu — konsantre ol!',
    ],
    gamePoint: [
      'OYUN PUANI! İşi bitirme zamanı!',
    ],
    matchPoint: [
      'MAÇ PUANI!! TRİBÜNLER NEFESİNİ TUTTU!',
    ],
  };

  // Authentic 12-Week Seasonal ATP/WTA Tour Calendar (ITF -> Challenger -> 250 -> 500 -> Masters 1000 -> Grand Slam -> Finals!)
  const SEASON_CALENDAR = [
    {
      week: 1, month: 'OCAK', title: 'Avustralya Hazırlık Haftası',
      events: [
        { id: 'w1_250', name: 'Brisbane Open 250', cat: '250', surface: 'hard', directRank: 150, qualRank: 280, tier: 2, pts: 250, coins: 460, sp: 88, gamesToWin: 3, setsToWin: 1, color: '#38bdf8' },
        { id: 'w1_ch', name: 'Canberra Challenger 100', cat: 'CHALLENGER', surface: 'hard', directRank: 380, qualRank: 500, tier: 1, pts: 100, coins: 290, sp: 62, gamesToWin: 3, setsToWin: 1, color: '#f97316' },
        { id: 'w1_itf', name: 'Antalya ITF M25', cat: 'ITF M25', surface: 'street', directRank: 999, qualRank: 999, tier: 0, pts: 25, coins: 190, sp: 46, gamesToWin: 3, setsToWin: 1, color: '#f59e0b' },
      ],
    },
    {
      week: 2, month: 'OCAK', title: 'Sezonun İlk Grand Slam’i!',
      events: [
        { id: 'w2_gs', name: 'Melbourne Open', cat: 'GRAND SLAM', surface: 'hard', directRank: 100, qualRank: 220, tier: 4, pts: 2000, coins: 1650, sp: 210, gamesToWin: 4, setsToWin: 2, color: '#22c55e', isSlam: true },
        { id: 'w2_ch', name: 'Sydney Challenger 125', cat: 'CHALLENGER', surface: 'hard', directRank: 360, qualRank: 500, tier: 1, pts: 125, coins: 330, sp: 68, gamesToWin: 3, setsToWin: 1, color: '#f97316' },
        { id: 'w2_itf', name: 'İzmir ITF M25', cat: 'ITF M25', surface: 'street', directRank: 999, qualRank: 999, tier: 0, pts: 25, coins: 200, sp: 48, gamesToWin: 3, setsToWin: 1, color: '#f59e0b' },
      ],
    },
    {
      week: 3, month: 'ŞUBAT', title: 'Avrupa & Güney Amerika Turu',
      events: [
        { id: 'w3_500', name: 'Rotterdam Open 500', cat: '500', surface: 'hard', directRank: 65, qualRank: 150, tier: 3, pts: 500, coins: 760, sp: 125, gamesToWin: 3, setsToWin: 1, color: '#a855f7' },
        { id: 'w3_250', name: 'Buenos Aires 250', cat: '250', surface: 'clay', directRank: 200, qualRank: 340, tier: 2, pts: 250, coins: 480, sp: 90, gamesToWin: 3, setsToWin: 1, color: '#38bdf8' },
        { id: 'w3_itf', name: 'İstanbul Salon M25', cat: 'ITF M25', surface: 'street', directRank: 999, qualRank: 999, tier: 0, pts: 25, coins: 210, sp: 50, gamesToWin: 3, setsToWin: 1, color: '#f59e0b' },
      ],
    },
    {
      week: 4, month: 'MART', title: 'Sunshine Double • Masters 1000',
      events: [
        { id: 'w4_1000', name: 'Indian Wells 1000', cat: 'MASTERS 1000', surface: 'hard', directRank: 50, qualRank: 120, tier: 3, pts: 1000, coins: 1120, sp: 160, gamesToWin: 3, setsToWin: 2, color: '#c084fc' },
        { id: 'w4_ch', name: 'Phoenix Challenger 125', cat: 'CHALLENGER', surface: 'hard', directRank: 320, qualRank: 500, tier: 1, pts: 125, coins: 350, sp: 74, gamesToWin: 3, setsToWin: 1, color: '#f97316' },
        { id: 'w4_itf', name: 'Ankara ITF M25', cat: 'ITF M25', surface: 'street', directRank: 999, qualRank: 999, tier: 0, pts: 25, coins: 210, sp: 52, gamesToWin: 3, setsToWin: 1, color: '#f59e0b' },
      ],
    },
    {
      week: 5, month: 'NİSAN', title: 'Kızıl Toprak Sezonu Başlıyor',
      events: [
        { id: 'w5_500', name: 'Barcelona Open 500', cat: '500', surface: 'clay', directRank: 70, qualRank: 160, tier: 3, pts: 500, coins: 780, sp: 130, gamesToWin: 3, setsToWin: 1, color: '#a855f7' },
        { id: 'w5_250', name: 'Estoril Clay 250', cat: '250', surface: 'clay', directRank: 220, qualRank: 360, tier: 2, pts: 250, coins: 490, sp: 94, gamesToWin: 3, setsToWin: 1, color: '#38bdf8' },
        { id: 'w5_itf', name: 'Bodrum Toprak Futures', cat: 'ITF M25', surface: 'clay', directRank: 999, qualRank: 999, tier: 1, pts: 35, coins: 250, sp: 58, gamesToWin: 3, setsToWin: 1, color: '#f59e0b' },
      ],
    },
    {
      week: 6, month: 'MAYIS', title: 'Toprağın Zirvesi • Grand Slam #2',
      events: [
        { id: 'w6_gs', name: 'Paris Clay Slam', cat: 'GRAND SLAM', surface: 'clay', directRank: 100, qualRank: 220, tier: 4, pts: 2000, coins: 1700, sp: 215, gamesToWin: 4, setsToWin: 2, color: '#22c55e', isSlam: true },
        { id: 'w6_ch', name: 'Bordeaux Challenger 125', cat: 'CHALLENGER', surface: 'clay', directRank: 340, qualRank: 500, tier: 1, pts: 125, coins: 360, sp: 76, gamesToWin: 3, setsToWin: 1, color: '#f97316' },
        { id: 'w6_itf', name: 'Akdeniz Toprak Open', cat: 'ITF M25', surface: 'clay', directRank: 999, qualRank: 999, tier: 0, pts: 25, coins: 220, sp: 54, gamesToWin: 3, setsToWin: 1, color: '#f59e0b' },
      ],
    },
    {
      week: 7, month: 'HAZİRAN', title: 'Çim Kort Sezonu',
      events: [
        { id: 'w7_500', name: 'Queen’s Club 500', cat: '500', surface: 'grass', directRank: 65, qualRank: 150, tier: 3, pts: 500, coins: 800, sp: 132, gamesToWin: 3, setsToWin: 1, color: '#a855f7' },
        { id: 'w7_250', name: 'Mallorca Grass 250', cat: '250', surface: 'grass', directRank: 210, qualRank: 360, tier: 2, pts: 250, coins: 500, sp: 95, gamesToWin: 3, setsToWin: 1, color: '#38bdf8' },
        { id: 'w7_ch', name: 'Nottingham Challenger', cat: 'CHALLENGER', surface: 'grass', directRank: 999, qualRank: 999, tier: 1, pts: 100, coins: 320, sp: 68, gamesToWin: 3, setsToWin: 1, color: '#f97316' },
      ],
    },
    {
      week: 8, month: 'TEMMUZ', title: 'Merkez Kort • Grand Slam #3',
      events: [
        { id: 'w8_gs', name: 'London Grass Slam', cat: 'GRAND SLAM', surface: 'grass', directRank: 100, qualRank: 220, tier: 4, pts: 2000, coins: 1800, sp: 220, gamesToWin: 4, setsToWin: 2, color: '#22c55e', isSlam: true },
        { id: 'w8_ch', name: 'Ilkley Challenger 125', cat: 'CHALLENGER', surface: 'grass', directRank: 360, qualRank: 500, tier: 1, pts: 125, coins: 370, sp: 78, gamesToWin: 3, setsToWin: 1, color: '#f97316' },
        { id: 'w8_itf', name: 'Eskişehir Sokak Kupası', cat: 'ITF M25', surface: 'street', directRank: 999, qualRank: 999, tier: 0, pts: 25, coins: 220, sp: 54, gamesToWin: 3, setsToWin: 1, color: '#f59e0b' },
      ],
    },
    {
      week: 9, month: 'AĞUSTOS', title: 'Kuzey Amerika Sert Kort',
      events: [
        { id: 'w9_1000', name: 'Cincinnati 1000', cat: 'MASTERS 1000', surface: 'hard', directRank: 50, qualRank: 120, tier: 3, pts: 1000, coins: 1150, sp: 165, gamesToWin: 3, setsToWin: 2, color: '#c084fc' },
        { id: 'w9_250', name: 'Winston-Salem 250', cat: '250', surface: 'hard', directRank: 220, qualRank: 380, tier: 2, pts: 250, coins: 510, sp: 96, gamesToWin: 3, setsToWin: 1, color: '#38bdf8' },
        { id: 'w9_ch', name: 'Bursa Challenger 75', cat: 'CHALLENGER', surface: 'hard', directRank: 999, qualRank: 999, tier: 1, pts: 75, coins: 310, sp: 66, gamesToWin: 3, setsToWin: 1, color: '#f97316' },
      ],
    },
    {
      week: 10, month: 'EYLÜL', title: 'Gece Işıkları • Grand Slam #4',
      events: [
        { id: 'w10_gs', name: 'NYC Night Open', cat: 'GRAND SLAM', surface: 'hard', directRank: 100, qualRank: 220, tier: 4, pts: 2000, coins: 1850, sp: 225, gamesToWin: 4, setsToWin: 2, color: '#22c55e', isSlam: true },
        { id: 'w10_ch', name: 'Cary Challenger 100', cat: 'CHALLENGER', surface: 'hard', directRank: 360, qualRank: 500, tier: 1, pts: 100, coins: 360, sp: 76, gamesToWin: 3, setsToWin: 1, color: '#f97316' },
        { id: 'w10_itf', name: 'İstanbul Yaz Kupası', cat: 'ITF M25', surface: 'street', directRank: 999, qualRank: 999, tier: 0, pts: 25, coins: 230, sp: 56, gamesToWin: 3, setsToWin: 1, color: '#f59e0b' },
      ],
    },
    {
      week: 11, month: 'EKİM', title: 'Asya & Avrupa Salon Turu',
      events: [
        { id: 'w11_1000', name: 'Shanghai 1000', cat: 'MASTERS 1000', surface: 'hard', directRank: 55, qualRank: 125, tier: 3, pts: 1000, coins: 1180, sp: 170, gamesToWin: 3, setsToWin: 2, color: '#c084fc' },
        { id: 'w11_500', name: 'Tokyo Open 500', cat: '500', surface: 'hard', directRank: 110, qualRank: 230, tier: 2, pts: 500, coins: 790, sp: 130, gamesToWin: 3, setsToWin: 1, color: '#a855f7' },
        { id: 'w11_250', name: 'Stockholm Open 250', cat: '250', surface: 'hard', directRank: 999, qualRank: 999, tier: 1, pts: 250, coins: 460, sp: 90, gamesToWin: 3, setsToWin: 1, color: '#38bdf8' },
      ],
    },
    {
      week: 12, month: 'KASIM', title: '🏆 Sezon Sonu Finalleri!',
      events: [
        { id: 'w12_finals', name: 'DEUCE Tour Finals (Top 8)', cat: 'TOUR FINALS', surface: 'hard', directRank: 8, qualRank: 8, tier: 4, pts: 1500, coins: 2400, sp: 280, gamesToWin: 4, setsToWin: 2, color: '#facc15', isSlam: true },
        { id: 'w12_nextgen', name: 'Sezon Kapanış Kupası', cat: 'CHALLENGER', surface: 'hard', directRank: 999, qualRank: 999, tier: 1, pts: 150, coins: 450, sp: 95, gamesToWin: 3, setsToWin: 1, color: '#38bdf8' },
      ],
    },
  ];

  const MATCH_OBJECTIVES = [
    { id: 'obj_ace', text: 'Bu maçta en az 2 Ace at', check: (s) => (s.aces || 0) >= 2, rewardCoins: 140, rewardSp: 22 },
    { id: 'obj_perf', text: 'En az 6 kez MÜKEMMEL (Yeşil) vur', check: (s) => (s.perfects || 0) >= 6, rewardCoins: 120, rewardSp: 28 },
    { id: 'obj_rally', text: 'En az 5 vuruşluk bir ralli yap', check: (s) => (s.longestRally || 0) >= 5, rewardCoins: 110, rewardSp: 24 },
    { id: 'obj_win', text: 'En az 4 temiz Winner vur', check: (s) => (s.winners || 0) >= 4, rewardCoins: 150, rewardSp: 30 },
  ];

  CourtSZN.data = {
    SURFACES,
    GRAND_SLAMS,
    SEASON_CALENDAR,
    MATCH_OBJECTIVES,
    ARCHETYPES,
    APPEARANCE_PRESETS,
    TIERS,
    RIVALS,
    RACKETS,
    SHOES,
    BADGES,
    COMMENTARY,
  };
})(window);
