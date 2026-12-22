// DEUCE 99 — 100 Men's Tour (ATP) + 100 Women's Tour (WTA) Parody Pro Roster Generator
(function (global) {
  'use strict';

  const CourtSZN = (global.CourtSZN = global.CourtSZN || {});

  const SURFACES_LIST = ['street', 'clay', 'hard', 'grass'];
  const SKINS = ['#f7d1b0', '#e5b288', '#c68652', '#8d5524', '#5c3317'];
  const HAIRS = ['#1b1b22', '#4a2c18', '#b87a2e', '#d9483b', '#e2e8f0'];
  const SHIRTS = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#f8fafc', '#14b8a6', '#ec4899', '#f97316', '#0ea5e9'];
  const HEADBANDS = ['#ffffff', '#facc15', '#ef4444', '#38bdf8', '#22c55e', 'none', 'none'];
  const RACKETS = ['#38bdf8', '#facc15', '#ef4444', '#22c55e', '#a855f7', '#f97316', '#cbd5e1'];

  // Curated Top 30 Men's Parody Legends & Stars + 70 Tour Pros = 100 Men!
  const MEN_TOP = [
    ['Nole Kovaç', 'RS', 98, 'Kusursuz Efsane', 'hard', '#f7d1b0', '#1b1b22', '#14b8a6', 'none', '#a855f7'],
    ['Roger Feder', 'CH', 97, 'Çim Maestrosu', 'grass', '#f7d1b0', '#4a2c18', '#f8fafc', '#ffffff', '#ef4444'],
    ['Karlos Alkaras', 'ES', 96, 'Süper Atlet & Drop', 'grass', '#e5b288', '#1b1b22', '#f8fafc', '#22c55e', '#facc15'],
    ['Yanik Siner', 'IT', 96, 'Lazer Makine', 'hard', '#f7d1b0', '#d9483b', '#22c55e', '#ffffff', '#f97316'],
    ['Rafa Nadel', 'ES', 95, 'Toprak Kralı', 'clay', '#c68652', '#1b1b22', '#f97316', '#ffffff', '#facc15'],
    ['Pete Sampr', 'US', 94, 'Servis-Vole Efsanesi', 'grass', '#e5b288', '#1b1b22', '#f8fafc', 'none', '#cbd5e1'],
    ['Andre Agas', 'US', 93, 'Return Ustası', 'hard', '#f7d1b0', '#b87a2e', '#ec4899', '#facc15', '#38bdf8'],
    ['Bjorn Bor', 'SE', 93, 'Buz Adam', 'clay', '#f7d1b0', '#b87a2e', '#f8fafc', '#ef4444', '#facc15'],
    ['Danil Medev', 'RU', 92, 'Ahtapot Savunma', 'hard', '#f7d1b0', '#4a2c18', '#f8fafc', 'none', '#e2e8f0'],
    ['Aleks Zver', 'DE', 91, 'Çift El Backhand', 'hard', '#f7d1b0', '#b87a2e', '#1e293b', '#38bdf8', '#38bdf8'],
    ['Andy Mari', 'GB', 90, 'Taktik Dehası', 'grass', '#f7d1b0', '#4a2c18', '#3b82f6', 'none', '#38bdf8'],
    ['Stan Vavri', 'CH', 89, 'Tek El Füze', 'clay', '#f7d1b0', '#4a2c18', '#ef4444', 'none', '#ef4444'],
    ['Taylor Friz', 'US', 89, 'Ağır Servis', 'hard', '#f7d1b0', '#4a2c18', '#f8fafc', '#3b82f6', '#38bdf8'],
    ['Stef Tsitsi', 'GR', 88, 'Tek El Maestro', 'clay', '#e5b288', '#4a2c18', '#3b82f6', '#ffffff', '#38bdf8'],
    ['Andrey Rubel', 'RU', 88, 'Bomba Forehand', 'hard', '#f7d1b0', '#d9483b', '#f97316', 'none', '#f97316'],
    ['Casper Rud', 'NO', 87, 'Ağır Topspin', 'clay', '#f7d1b0', '#b87a2e', '#22c55e', '#ffffff', '#facc15'],
    ['Grigor Dimitro', 'BG', 86, 'Zarif Tek El', 'grass', '#e5b288', '#4a2c18', '#a855f7', 'none', '#a855f7'],
    ['Alex DeMino', 'AU', 86, 'Süper Hız', 'hard', '#f7d1b0', '#4a2c18', '#22c55e', '#facc15', '#22c55e'],
    ['Tommy Pol', 'US', 85, 'Atletik Komple', 'hard', '#f7d1b0', '#b87a2e', '#3b82f6', '#ffffff', '#38bdf8'],
    ['Hubert Hurkaç', 'PL', 85, 'Dev Servis', 'grass', '#f7d1b0', '#b87a2e', '#f8fafc', 'none', '#cbd5e1'],
    ['Ben Şelton', 'US', 84, 'Solak Roket Servis', 'hard', '#8d5524', '#1b1b22', '#a855f7', 'none', '#a855f7'],
    ['Nik Kiryos', 'AU', 84, 'Şovmen & Ace', 'grass', '#c68652', '#1b1b22', '#14b8a6', '#facc15', '#22c55e'],
    ['Holger Run', 'DK', 83, 'Agresif Genç', 'clay', '#f7d1b0', '#b87a2e', '#ef4444', '#ffffff', '#38bdf8'],
    ['Fransis Tiaf', 'US', 82, 'Büyük Maç Oyuncusu', 'hard', '#5c3317', '#1b1b22', '#ec4899', '#ffffff', '#facc15'],
    ['Felix Oje', 'CA', 82, 'Patlayıcı Güç', 'hard', '#8d5524', '#1b1b22', '#3b82f6', 'none', '#38bdf8'],
    ['Lorenzo Museti', 'IT', 81, 'Tek El Sanatçı', 'clay', '#e5b288', '#4a2c18', '#14b8a6', 'none', '#14b8a6'],
    ['Mateo Beret', 'IT', 80, 'Çekiç Forehand', 'grass', '#e5b288', '#1b1b22', '#f8fafc', '#22c55e', '#ef4444'],
    ['Jack Dreypr', 'GB', 80, 'Solak Baskı', 'hard', '#f7d1b0', '#b87a2e', '#22c55e', 'none', '#22c55e'],
    ['Ugo Umber', 'FR', 79, 'Hızlı Solak', 'hard', '#f7d1b0', '#4a2c18', '#3b82f6', '#ffffff', '#38bdf8'],
    ['Kenji Nişi', 'JP', 78, 'Hızlı Kontracı', 'hard', '#f7d1b0', '#1b1b22', '#f8fafc', '#ef4444', '#f43f5e'],
  ];

  // Curated Top 30 Women's Parody Legends & Stars (WTA) + 70 Tour Pros = 100 Women!
  const WOMEN_TOP = [
    ['Serena Vilyams', 'US', 98, 'Güç Efsanesi', 'hard', '#5c3317', '#1b1b22', '#a855f7', '#facc15', '#a855f7'],
    ['Steffi Grafi', 'CH', 97, 'Altın Forehand', 'grass', '#f7d1b0', '#b87a2e', '#f8fafc', '#ffffff', '#38bdf8'],
    ['İga Şivontek', 'RS', 96, 'Toprak Kraliçesi', 'clay', '#f7d1b0', '#4a2c18', '#ef4444', '#ffffff', '#ef4444'],
    ['Arina Sabalen', 'RS', 96, 'Kaplan Gücü', 'hard', '#f7d1b0', '#b87a2e', '#f97316', 'none', '#f97316'],
    ['Koko Gof', 'US', 95, 'Süper Savunma & Hız', 'hard', '#5c3317', '#1b1b22', '#22c55e', '#facc15', '#22c55e'],
    ['Mariya Şarapo', 'RS', 94, 'Sert Çizgi Vuruşu', 'clay', '#f7d1b0', '#b87a2e', '#ec4899', '#ffffff', '#ec4899'],
    ['Elena Ribak', 'RS', 93, 'Buz Gibi Servis', 'grass', '#f7d1b0', '#4a2c18', '#38bdf8', 'none', '#38bdf8'],
    ['Naomi Osak', 'JP', 92, 'Sert Kort Kraliçesi', 'hard', '#8d5524', '#1b1b22', '#ef4444', '#ffffff', '#facc15'],
    ['Venüs Vilyams', 'US', 92, 'Çim Efsanesi', 'grass', '#5c3317', '#1b1b22', '#f8fafc', '#facc15', '#38bdf8'],
    ['Jesika Pegul', 'US', 90, 'İstikrarlı Duvar', 'hard', '#f7d1b0', '#4a2c18', '#3b82f6', '#ffffff', '#3b82f6'],
    ['Jasmin Paolin', 'IT', 89, 'Bitmeyen Enerji', 'clay', '#e5b288', '#4a2c18', '#22c55e', '#ffffff', '#facc15'],
    ['Qinwen Zeng', 'JP', 89, 'Olimpiyat Yıldızı', 'hard', '#f7d1b0', '#1b1b22', '#ef4444', '#facc15', '#ef4444'],
    ['Emma Navaro', 'US', 87, 'Zeki Taktik', 'hard', '#f7d1b0', '#b87a2e', '#14b8a6', 'none', '#14b8a6'],
    ['Ons Jabur', 'FR', 87, 'Drop Shot Sihirbazı', 'grass', '#c68652', '#1b1b22', '#ef4444', '#ffffff', '#facc15'],
    ['Paula Bados', 'ES', 86, 'Agresif Çizgi', 'clay', '#e5b288', '#4a2c18', '#a855f7', '#ffffff', '#a855f7'],
    ['Mirra Andrey', 'RS', 85, 'Genç Harika', 'clay', '#f7d1b0', '#b87a2e', '#38bdf8', '#ffffff', '#38bdf8'],
    ['Daria Kasat', 'RS', 85, 'Yaratıcı Spin', 'clay', '#f7d1b0', '#b87a2e', '#22c55e', 'none', '#22c55e'],
    ['Madison Kiz', 'US', 84, 'Roket Forehand', 'hard', '#8d5524', '#1b1b22', '#f97316', 'none', '#f97316'],
    ['Elena Ostapen', 'RS', 84, 'Riskli Winner', 'clay', '#f7d1b0', '#b87a2e', '#ec4899', '#facc15', '#ec4899'],
    ['Karolina Muhov', 'CH', 83, 'Komple Vole', 'grass', '#f7d1b0', '#4a2c18', '#f8fafc', 'none', '#38bdf8'],
    ['Emma Raduk', 'US', 82, 'Genç Slam Şampiyonu', 'hard', '#f7d1b0', '#1b1b22', '#f8fafc', '#ffffff', '#ef4444'],
    ['Barbora Krej', 'CH', 82, 'Çiftler & Çim Ustası', 'grass', '#f7d1b0', '#b87a2e', '#22c55e', '#ffffff', '#22c55e'],
    ['Marta Kostyuk', 'RS', 81, 'Patlayıcı Hareket', 'hard', '#f7d1b0', '#b87a2e', '#facc15', 'none', '#38bdf8'],
    ['Leyla Fernan', 'US', 80, 'Solak Savaşçı', 'hard', '#c68652', '#1b1b22', '#a855f7', '#ffffff', '#a855f7'],
    ['Beatriz Hadad', 'BR', 80, 'Solak Topspin', 'clay', '#e5b288', '#4a2c18', '#22c55e', '#facc15', '#22c55e'],
    ['Zeynep Sönmezli', 'TR', 79, 'Türk Yıldızı', 'hard', '#f7d1b0', '#4a2c18', '#ef4444', '#ffffff', '#ef4444'],
    ['Donna Vekic', 'RS', 79, 'Sert Vuruş', 'grass', '#f7d1b0', '#b87a2e', '#ec4899', 'none', '#facc15'],
    ['Çağla Büyükak', 'TR', 78, 'Ulusal Kaptan', 'clay', '#f7d1b0', '#1b1b22', '#ef4444', '#facc15', '#38bdf8'],
    ['Katie Bulter', 'US', 78, 'Hızlı Çim', 'grass', '#f7d1b0', '#b87a2e', '#f8fafc', '#38bdf8', '#38bdf8'],
    ['İpek Özkan', 'TR', 77, 'Toprak Savaşçısı', 'clay', '#e5b288', '#4a2c18', '#3b82f6', '#ffffff', '#38bdf8'],
  ];

  const MEN_FIRST = ['Kaan', 'Arda', 'Cem', 'Altuğ', 'Emre', 'Mert', 'Yusuf', 'Kerem', 'Burak', 'Ege', 'Mateo', 'Lucas', 'Diego', 'Joao', 'Marco', 'Liam', 'Noah', 'Hugo', 'Sasha', 'Tomas', 'Riku', 'Kai', 'Leo', 'Max', 'Ivan', 'Luka', 'Alex', 'Nico', 'Gael', 'Denis', 'Taro', 'Borna', 'Jiri', 'Flavio', 'Arthur'];
  const MEN_LAST = ['Demir', 'Kaya', 'İlkerli', 'Çelik', 'Yıldız', 'Karahan', 'Aksoy', 'Şahin', 'Öztürk', 'Aydın', 'Silva', 'Morel', 'Navar', 'Fons', 'Belini', 'Brooks', 'Vance', 'Costa', 'Kral', 'Sato', 'Mori', 'Bauer', 'Keller', 'Novak', 'Peric', 'Rossi', 'Gomez', 'Vidal', 'Fils', 'Coboli', 'Navon', 'Machac', 'Tabilo', 'Baez', 'Monfi'];

  const WOMEN_FIRST = ['Elif', 'Defne', 'Selin', 'Ada', 'Maya', 'Ece', 'Beren', 'Melis', 'Derin', 'Aylin', 'Sofia', 'Clara', 'Elena', 'Luna', 'Chloe', 'Hana', 'Yuki', 'Nina', 'Mila', 'Sara', 'Anna', 'Lara', 'Vera', 'Klara', 'Nadia', 'Camila', 'Eva', 'Olga', 'Tereza', 'Bianca', 'Sloane', 'Linda', 'Diane', 'Lucia', 'Daria'];
  const WOMEN_LAST = ['Yılmaz', 'Kaya', 'Demir', 'Arslan', 'Çetin', 'Koç', 'Şen', 'Kurt', 'Acar', 'Öz', 'Marti', 'Moreau', 'Rossi', 'Silva', 'Sato', 'Tanaka', 'Vance', 'Garcia', 'Bauer', 'Novak', 'Kova', 'Lin', 'Park', 'Ferre', 'Mendez', 'Andres', 'Fruh', 'Nosko', 'Bronz', 'Potap', 'Tomla', 'Sramk', 'Parry', 'Burel', 'Ruse'];

  const FLAGS = ['TR', 'ES', 'US', 'IT', 'RS', 'CH', 'JP', 'FR', 'BR'];
  const STYLES = ['Ağır Topspin', 'Roket Servis', 'Komple Oyuncu', 'Hızlı Kontracı', 'Toprak Uzmanı', 'Servis-Vole', 'Sert Forehand'];

  function makeStatsForOvr(ovr, seed) {
    const jitter = (n) => ((seed * (n + 7) * 13) % 7) - 3;
    const clamp = (v) => Math.max(46, Math.min(99, Math.round(v)));
    return {
      serve: clamp(ovr + jitter(1)),
      power: clamp(ovr + jitter(2)),
      control: clamp(ovr + jitter(3)),
      speed: clamp(ovr + jitter(4)),
      stamina: clamp(ovr + jitter(5)),
      volley: clamp(ovr + jitter(6)),
    };
  }

  function tierForRank(rank) {
    if (rank <= 10) return 4;
    if (rank <= 32) return 3;
    if (rank <= 58) return 2;
    if (rank <= 80) return 1;
    return 0;
  }

  function buildTourRoster(gender, topList, firsts, lasts) {
    const out = [];
    const usedNames = new Set();

    // 1. Add curated Top 30 stars
    topList.forEach((t, idx) => {
      const rank = idx + 1;
      usedNames.add(t[0]);
      out.push({
        id: `${gender === 'female' ? 'w' : 'm'}${rank}`,
        gender,
        rank,
        tier: tierForRank(rank),
        name: t[0],
        flag: t[1],
        ovr: t[2],
        style: t[3],
        surface: t[4],
        skin: t[5],
        hair: t[6],
        shirt: t[7],
        headband: t[8],
        racket: t[9],
        stats: makeStatsForOvr(t[2], rank * 17),
      });
    });

    // 2. Generate ranks #31..#100 cleanly with diverse unique names & international flags!
    for (let rank = 31; rank <= 100; rank++) {
      const n = rank - 31;
      const fIdx = (n * 3 + (gender === 'female' ? 2 : 0)) % firsts.length;
      const lIdx = (n * 5 + Math.floor(n / firsts.length) * 7 + 4) % lasts.length;
      let name = `${firsts[fIdx]} ${lasts[lIdx]}`;
      let attempt = 1;
      while (usedNames.has(name) && attempt < 20) {
        name = `${firsts[(fIdx + attempt) % firsts.length]} ${lasts[(lIdx + attempt * 2) % lasts.length]}`;
        attempt++;
      }
      usedNames.add(name);

      const ovr = Math.max(51, Math.round(76 - (n / 69) * 25));
      const tier = tierForRank(rank);
      const flag = rank % 6 === 0 ? 'TR' : FLAGS[(rank * 5 + 1) % FLAGS.length];
      const surface = tier === 0 ? 'street' : tier === 1 ? 'clay' : SURFACES_LIST[(rank % 3) + 1];

      out.push({
        id: `${gender === 'female' ? 'w' : 'm'}${rank}`,
        gender,
        rank,
        tier,
        name,
        flag,
        ovr,
        style: STYLES[rank % STYLES.length],
        surface,
        skin: SKINS[rank % SKINS.length],
        hair: HAIRS[(rank * 3) % HAIRS.length],
        shirt: SHIRTS[(rank * 7) % SHIRTS.length],
        headband: HEADBANDS[rank % HEADBANDS.length],
        racket: RACKETS[(rank * 5) % RACKETS.length],
        stats: makeStatsForOvr(ovr, rank * 23),
      });
    }

    return out;
  }

  const MEN_RIVALS = buildTourRoster('male', MEN_TOP, MEN_FIRST, MEN_LAST);
  const WOMEN_RIVALS = buildTourRoster('female', WOMEN_TOP, WOMEN_FIRST, WOMEN_LAST);
  const ALL_RIVALS = [...MEN_RIVALS, ...WOMEN_RIVALS];

  // Attach cleanly onto CourtSZN.data!
  if (CourtSZN.data) {
    CourtSZN.data.MEN_RIVALS = MEN_RIVALS;
    CourtSZN.data.WOMEN_RIVALS = WOMEN_RIVALS;
    CourtSZN.data.RIVALS = MEN_RIVALS; // Default tour list
    CourtSZN.data.ALL_RIVALS = ALL_RIVALS;
    CourtSZN.data.getTourRivals = (gender) => (gender === 'female' ? WOMEN_RIVALS : MEN_RIVALS);
    CourtSZN.data.findRivalById = (id, fallbackTier = 0) => {
      const found = ALL_RIVALS.find((r) => r.id === id);
      if (found) return found;
      // Safe fallback matching player's tier instead of dropping #1 Nole Kovaç on Tier 0 rookies!
      const tierPool = MEN_RIVALS.filter((r) => r.tier === fallbackTier);
      return tierPool[tierPool.length - 1] || MEN_RIVALS[MEN_RIVALS.length - 1];
    };
  }
})(window);
