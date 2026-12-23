// DEUCE — 120 Real Parody Men (ATP) + 30 Generated & 120 Real Parody Women (WTA) + 30 Generated = 300 Pros
(function (global) {
  'use strict';

  const CourtSZN = (global.CourtSZN = global.CourtSZN || {});

  const SURFACES_LIST = ['street', 'clay', 'hard', 'grass'];
  const SKINS = ['#f7d1b0', '#e5b288', '#c68652', '#8d5524', '#5c3317'];
  const HAIRS = ['#1b1b22', '#4a2c18', '#b87a2e', '#d9483b', '#e2e8f0'];
  const SHIRTS = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#f8fafc', '#14b8a6', '#ec4899', '#f97316', '#0ea5e9'];
  const HEADBANDS = ['#ffffff', '#facc15', '#ef4444', '#38bdf8', '#22c55e', 'none', 'none'];
  const RACKETS = ['#38bdf8', '#facc15', '#ef4444', '#22c55e', '#a855f7', '#f97316', '#cbd5e1'];

  // 120 Curated Real Men's Tennis Parodies (All-Time Legends + Active ATP Stars + Turkish Pros!)
  // Format: [name, flag, ovr, style, surface, skin?, hair?, shirt?, headband?, racket?]
  const MEN_TOP = [
    ['Nole Kovaç', 'RS', 98, 'Kusursuz Efsane', 'hard', '#f7d1b0', '#1b1b22', '#14b8a6', 'none', '#a855f7'],
    ['Roger Feder', 'CH', 97, 'Çim Maestrosu', 'grass', '#f7d1b0', '#4a2c18', '#f8fafc', '#ffffff', '#ef4444'],
    ['Karlos Alkaras', 'ES', 96, 'Süper Atlet & Drop', 'grass', '#e5b288', '#1b1b22', '#f8fafc', '#22c55e', '#facc15'],
    ['Yanik Siner', 'IT', 96, 'Lazer Makine', 'hard', '#f7d1b0', '#d9483b', '#22c55e', '#ffffff', '#f97316'],
    ['Rafa Nadel', 'ES', 95, 'Toprak Kralı', 'clay', '#c68652', '#1b1b22', '#f97316', '#ffffff', '#facc15'],
    ['Pete Sampr', 'US', 94, 'Servis-Vole Efsanesi', 'grass', '#e5b288', '#1b1b22', '#f8fafc', 'none', '#cbd5e1'],
    ['Andre Agas', 'US', 93, 'Return Ustası', 'hard', '#f7d1b0', '#b87a2e', '#ec4899', '#facc15', '#38bdf8'],
    ['Bjorn Bor', 'SE', 93, 'Buz Adam', 'clay', '#f7d1b0', '#b87a2e', '#f8fafc', '#ef4444', '#facc15'],
    ['Rod Leyvır', 'AU', 93, 'Solak Grand Slam', 'grass', '#f7d1b0', '#d9483b', '#f8fafc', 'none', '#cbd5e1'],
    ['Ivan Lendl', 'CZ', 92, 'Sert Çizgi Makinesi', 'hard', '#f7d1b0', '#b87a2e', '#ef4444', 'none', '#ef4444'],
    ['Danil Medev', 'RU', 92, 'Ahtapot Savunma', 'hard', '#f7d1b0', '#4a2c18', '#f8fafc', 'none', '#e2e8f0'],
    ['Boris Beker', 'DE', 91, 'Uçan Servis-Vole', 'grass', '#f7d1b0', '#d9483b', '#f8fafc', '#ffffff', '#ef4444'],
    ['Aleks Zver', 'DE', 91, 'Çift El Backhand', 'hard', '#f7d1b0', '#b87a2e', '#1e293b', '#38bdf8', '#38bdf8'],
    ['John Makenro', 'US', 91, 'Solak Vole Dehası', 'grass', '#f7d1b0', '#4a2c18', '#f8fafc', '#ef4444', '#38bdf8'],
    ['Jimmy Konırs', 'US', 90, 'Hırslı Kontracı', 'hard', '#f7d1b0', '#4a2c18', '#f8fafc', 'none', '#cbd5e1'],
    ['Stefan Edber', 'SE', 90, 'Zarif Servis-Vole', 'grass', '#f7d1b0', '#b87a2e', '#3b82f6', 'none', '#38bdf8'],
    ['Andy Mari', 'GB', 90, 'Taktik Dehası', 'grass', '#f7d1b0', '#4a2c18', '#3b82f6', 'none', '#38bdf8'],
    ['Stan Vavri', 'CH', 89, 'Tek El Füze', 'clay', '#f7d1b0', '#4a2c18', '#ef4444', 'none', '#ef4444'],
    ['Mats Viland', 'SE', 89, 'Toprak Stratejisti', 'clay'],
    ['Taylor Friz', 'US', 89, 'Ağır Servis', 'hard', '#f7d1b0', '#4a2c18', '#f8fafc', '#3b82f6', '#38bdf8'],
    ['Stef Tsitsi', 'GR', 88, 'Tek El Maestro', 'clay', '#e5b288', '#4a2c18', '#3b82f6', '#ffffff', '#38bdf8'],
    ['Andrey Rubel', 'RU', 88, 'Bomba Forehand', 'hard', '#f7d1b0', '#d9483b', '#f97316', 'none', '#f97316'],
    ['Juan DelPo', 'AR', 88, 'Çekiç Forehand', 'hard', '#e5b288', '#4a2c18', '#38bdf8', '#ffffff', '#38bdf8'],
    ['Guga Kuert', 'BR', 88, 'Toprak Sihirbazı', 'clay'],
    ['Marat Safin', 'RU', 88, 'Fırtına Gücü', 'hard'],
    ['Andy Rodik', 'US', 88, '240 KM/H Roket', 'hard'],
    ['Lleyton Hyuvit', 'AU', 87, 'Hızlı Savunmacı', 'grass'],
    ['Casper Rud', 'NO', 87, 'Ağır Topspin', 'clay', '#f7d1b0', '#b87a2e', '#22c55e', '#ffffff', '#facc15'],
    ['Jim Kuriyer', 'US', 87, 'İçten Dışa Forehand', 'clay'],
    ['Pat Rafter', 'AU', 87, 'Klasik Servis-Vole', 'grass'],
    ['Grigor Dimitro', 'BG', 86, 'Zarif Tek El', 'grass', '#e5b288', '#4a2c18', '#a855f7', 'none', '#a855f7'],
    ['Alex DeMino', 'AU', 86, 'Süper Hız', 'hard', '#f7d1b0', '#4a2c18', '#22c55e', '#facc15', '#22c55e'],
    ['David Ferer', 'ES', 86, 'Bitmeyen Duvar', 'clay'],
    ['Dominik Tim', 'AT', 86, 'Tek El Topspin', 'clay'],
    ['Goran İvaniş', 'HR', 86, 'Solak Ace Makinesi', 'grass'],
    ['Yevgeni Kafel', 'RU', 85, 'Komple Şampiyon', 'hard'],
    ['Tommy Pol', 'US', 85, 'Atletik Komple', 'hard'],
    ['Hubert Hurkaç', 'PL', 85, 'Dev Servis', 'grass'],
    ['Jo-Wil Tson', 'FR', 85, 'Patlayıcı Atlet', 'hard'],
    ['Tomas Berdi', 'CZ', 85, 'Düz Bomba Vuruş', 'hard'],
    ['Ben Şelton', 'US', 84, 'Solak Roket Servis', 'hard', '#8d5524', '#1b1b22', '#a855f7', 'none', '#a855f7'],
    ['Nik Kiryos', 'AU', 84, 'Şovmen & Ace', 'grass', '#c68652', '#1b1b22', '#14b8a6', '#facc15', '#22c55e'],
    ['Marin Çiliç', 'HR', 84, 'Dev Servis & Çizgi', 'hard'],
    ['David Nalban', 'AR', 84, 'Backhand Sanatçısı', 'hard'],
    ['Milos Raoniç', 'CA', 84, 'Topçu Servis', 'grass'],
    ['Holger Run', 'DK', 83, 'Agresif Genç', 'clay'],
    ['Lorenzo Museti', 'IT', 83, 'Tek El Sanatçı', 'clay'],
    ['Jack Dreypr', 'GB', 83, 'Solak Baskı', 'hard'],
    ['Arthur Eş', 'US', 83, 'Klasik Servis-Vole', 'grass'],
    ['Guillermo Vilas', 'AR', 83, 'Solak Toprak', 'clay'],
    ['Fransis Tiaf', 'US', 82, 'Büyük Maç Oyuncusu', 'hard'],
    ['Felix Oje', 'CA', 82, 'Patlayıcı Güç', 'hard'],
    ['Gael Monfi', 'FR', 82, 'Akrobat Şovmen', 'hard'],
    ['Richard Gaske', 'FR', 82, 'İpek Tek El', 'grass'],
    ['Kei Nişiko', 'JP', 82, 'Hızlı Kontracı', 'hard'],
    ['Ugo Umber', 'FR', 81, 'Hızlı Solak', 'hard'],
    ['Arthur Fils', 'FR', 81, 'Genç Güç', 'clay'],
    ['Karen Kaçan', 'RU', 81, 'Ağır Çizgi', 'hard'],
    ['Seb Korda', 'US', 81, 'Temiz Vuruş', 'hard'],
    ['Mateo Beret', 'IT', 81, 'Çekiç Forehand', 'grass'],
    ['Joao Fonseka', 'BR', 80, 'Brezilyalı Harika', 'clay'],
    ['Tomas Maçak', 'CZ', 80, 'Hızlı Kontra', 'hard'],
    ['Jiri Leheçka', 'CZ', 80, 'Sert Çizgi', 'hard'],
    ['Alek Popirin', 'AU', 80, 'Sert Servis', 'hard'],
    ['Fransisko Serun', 'AR', 80, 'Toprak Forehand', 'clay'],
    ['Alej Tabilo', 'CL', 79, 'Solak Drop & Slice', 'clay'],
    ['Seb Baez', 'AR', 79, 'Toprak Savaşçısı', 'clay'],
    ['Jordan Tomps', 'AU', 79, 'Servis-Vole Savaşçı', 'grass'],
    ['Flavio Koboli', 'IT', 79, 'Agresif Genç', 'clay'],
    ['Matteo Arnal', 'IT', 79, 'Hızlı Kontracı', 'hard'],
    ['Giovanni Mpet', 'FR', 78, 'Dev Ace Makinesi', 'grass'],
    ['Diego Şvartz', 'AR', 78, 'Bitmeyen Savunma', 'clay'],
    ['Denis Şapoval', 'CA', 78, 'Uçan Tek El', 'hard'],
    ['John İsner', 'US', 78, 'Gökdelen Servis', 'hard'],
    ['Ivo Karloviç', 'HR', 78, '250 KM/H Ace', 'grass'],
    ['Niko Jarri', 'CL', 77, 'Ağır Toprak Servisi', 'clay'],
    ['Alej Davidoviç', 'ES', 77, 'Akrobat Drop', 'clay'],
    ['Tallon Griks', 'NL', 77, 'Sert Kort Gücü', 'hard'],
    ['Jan-Lennard Ştruf', 'DE', 77, 'Servis-Vole Baskı', 'clay'],
    ['Cam Nori', 'GB', 77, 'Solak Topspin', 'hard'],
    ['Pedro Marti', 'ES', 76, 'Toprak Uzmanı', 'clay'],
    ['Luciano Dard', 'IT', 76, 'Kızıl Toprak', 'clay'],
    ['Lorenzo Sone', 'IT', 76, 'Hırslı Forehand', 'clay'],
    ['Jakub Menşik', 'CZ', 76, 'Genç Roket', 'hard'],
    ['Alex Mikels', 'US', 76, 'Komple Genç', 'hard'],
    ['Brandon Naka', 'US', 75, 'Dengeli Çizgi', 'hard'],
    ['Marcos Giron', 'US', 75, 'Hızlı Ayak', 'hard'],
    ['Nuno Borjes', 'PT', 75, 'Sabırlı Ralli', 'clay'],
    ['Mariano Navo', 'AR', 75, 'Toprak Maratonu', 'clay'],
    ['Tomas Etçeve', 'AR', 75, 'Ağır Topspin', 'clay'],
    ['Miomir Keçma', 'RS', 74, 'Sert Çizgi', 'hard'],
    ['Laslo Cere', 'RS', 74, 'Toprak Vuruşu', 'clay'],
    ['Duşan Layoviç', 'RS', 74, 'Tek El Toprak', 'clay'],
    ['Roberto Bauti', 'ES', 74, 'Düz Makine', 'hard'],
    ['Pablo Karen', 'ES', 74, 'İstikrarlı Duvar', 'hard'],
    ['Fabio Fonini', 'IT', 73, 'Drop & Şovmen', 'clay'],
    ['Borna Çoriç', 'HR', 73, 'Kontra Savunma', 'hard'],
    ['Zhizhen Zang', 'CN', 73, 'Ağır Servis', 'hard'],
    ['Junçeng Şang', 'CN', 73, 'Solak Hızlı Genç', 'hard'],
    ['Yosihito Nişi', 'JP', 72, 'Solak Hız', 'hard'],
    ['Taro Daniel', 'JP', 72, 'Sabırlı Kontra', 'hard'],
    ['Botic VanDeZ', 'NL', 72, 'Sert Düz Vuruş', 'hard'],
    ['Zizu Bergs', 'BE', 72, 'Atletik Hücum', 'hard'],
    ['David Gofin', 'BE', 72, 'Zarif Kontracı', 'hard'],
    ['Arthur Rinder', 'FR', 71, 'Büyük Servis', 'hard'],
    ['Corentin Mute', 'FR', 71, 'Solak Drop Ustası', 'clay'],
    ['Adrian Manar', 'FR', 71, 'Düz Solak Slice', 'grass'],
    ['Alexandar Vuk', 'AU', 71, 'Sert Kort', 'hard'],
    ['Rinki Hicika', 'AU', 70, 'Hızlı Çiftler', 'hard'],
    ['Thanasi Koki', 'AU', 70, 'Bomba Forehand', 'hard'],
    ['Chris Yubanks', 'US', 70, 'Dev Servis-Vole', 'grass'],
    ['Reilly Opelka', 'US', 70, 'Gökdelen Ace', 'hard'],
    ['Fabian Maroz', 'HU', 69, 'Sürpriz Drop', 'clay'],
    ['Marton Fuçov', 'HU', 69, 'Güçlü Fizik', 'grass'],
    ['Emil Ruusuvu', 'FI', 69, 'Hızlı Ritim', 'hard'],
    ['Dominik Köpf', 'DE', 68, 'Solak Mücadele', 'clay'],
    ['Cem İlkel', 'TR', 68, 'Türk Tur Yıldızı', 'hard', '#e5b288', '#1b1b22', '#ef4444', '#ffffff', '#ef4444'],
    ['Altuğ Çelik', 'TR', 67, 'Hızlı Servis & Vole', 'hard', '#f7d1b0', '#4a2c18', '#ef4444', '#facc15', '#38bdf8'],
    ['Yankı Erel', 'TR', 66, 'Türk Genç Güç', 'hard', '#f7d1b0', '#1b1b22', '#ef4444', 'none', '#38bdf8'],
    ['Ergi Kırkın', 'TR', 65, 'Toprak Savaşçısı', 'clay', '#e5b288', '#4a2c18', '#ef4444', '#ffffff', '#facc15'],
  ];

  // 120 Curated Real Women's Tennis Parodies (All-Time Legends + Active WTA Stars + Turkish Pros!)
  const WOMEN_TOP = [
    ['Serena Vilyams', 'US', 98, 'Güç Efsanesi', 'hard', '#5c3317', '#1b1b22', '#a855f7', '#facc15', '#a855f7'],
    ['Steffi Grafi', 'DE', 97, 'Altın Forehand', 'grass', '#f7d1b0', '#b87a2e', '#f8fafc', '#ffffff', '#38bdf8'],
    ['İga Şivontek', 'PL', 96, 'Toprak Kraliçesi', 'clay', '#f7d1b0', '#4a2c18', '#ef4444', '#ffffff', '#ef4444'],
    ['Arina Sabalen', 'BY', 96, 'Kaplan Gücü', 'hard', '#f7d1b0', '#b87a2e', '#f97316', 'none', '#f97316'],
    ['Martina Navra', 'US', 95, 'Servis-Vole Kraliçesi', 'grass', '#f7d1b0', '#b87a2e', '#f8fafc', '#ffffff', '#38bdf8'],
    ['Koko Gof', 'US', 95, 'Süper Savunma & Hız', 'hard', '#5c3317', '#1b1b22', '#22c55e', '#facc15', '#22c55e'],
    ['Kris Evert', 'US', 94, 'Buz Gibi Çizgi', 'clay', '#f7d1b0', '#b87a2e', '#ec4899', '#ffffff', '#ef4444'],
    ['Mariya Şarapo', 'RU', 94, 'Sert Çizgi Vuruşu', 'clay', '#f7d1b0', '#b87a2e', '#ec4899', '#ffffff', '#ec4899'],
    ['Monika Seles', 'RS', 93, 'Çift El Fırtına', 'clay'],
    ['Elena Ribak', 'KZ', 93, 'Buz Gibi Servis', 'grass', '#f7d1b0', '#4a2c18', '#38bdf8', 'none', '#38bdf8'],
    ['Billie Jin Kin', 'US', 93, 'Vole Efsanesi', 'grass'],
    ['Justine Enen', 'BE', 92, 'Tek El Maestro', 'clay'],
    ['Naomi Osak', 'JP', 92, 'Sert Kort Kraliçesi', 'hard', '#8d5524', '#1b1b22', '#ef4444', '#ffffff', '#facc15'],
    ['Venüs Vilyams', 'US', 92, 'Çim Efsanesi', 'grass', '#5c3317', '#1b1b22', '#f8fafc', '#facc15', '#38bdf8'],
    ['Martina Hingis', 'CH', 91, 'Taktik & Drop Ustası', 'hard'],
    ['Ash Barti', 'AU', 91, 'Slice & Vole Dehası', 'grass'],
    ['Kim Klijst', 'BE', 90, 'Süper Esnek Savunma', 'hard'],
    ['Jesika Pegul', 'US', 90, 'İstikrarlı Duvar', 'hard', '#f7d1b0', '#4a2c18', '#3b82f6', '#ffffff', '#3b82f6'],
    ['Lindsey Daven', 'US', 90, 'Düz Bomba Vuruş', 'hard'],
    ['Jasmin Paolin', 'IT', 89, 'Bitmeyen Enerji', 'clay'],
    ['Qinwen Zeng', 'CN', 89, 'Olimpiyat Yıldızı', 'hard'],
    ['Simona Halep', 'RO', 88, 'Hızlı Kontra Kraliçe', 'clay'],
    ['Li Na', 'CN', 88, 'Asya Efsanesi', 'hard'],
    ['Ameli Morezmo', 'FR', 88, 'Tek El Çim', 'grass'],
    ['Emma Navaro', 'US', 87, 'Zeki Taktik', 'hard'],
    ['Ons Jabur', 'TN', 87, 'Drop Shot Sihirbazı', 'grass'],
    ['Petra Kvito', 'CZ', 87, 'Solak Çim Bombası', 'grass'],
    ['Viktorya Azar', 'BY', 87, 'Sert Kort Gücü', 'hard'],
    ['Paula Bados', 'ES', 86, 'Agresif Çizgi', 'clay'],
    ['Angelik Kerb', 'DE', 86, 'Solak Savunma Duvarı', 'grass'],
    ['Garbine Mugu', 'ES', 86, 'Sert Slam Gücü', 'grass'],
    ['Mirra Andrey', 'RU', 85, 'Genç Harika', 'clay'],
    ['Daria Kasat', 'RU', 85, 'Yaratıcı Spin', 'clay'],
    ['Karolin Vozni', 'DK', 85, 'Maraton Savunmacı', 'hard'],
    ['Svetlana Kuzne', 'RU', 85, 'Ağır Topspin', 'clay'],
    ['Madison Kiz', 'US', 84, 'Roket Forehand', 'hard'],
    ['Elena Ostapen', 'LV', 84, 'Riskli Winner', 'clay'],
    ['Danielle Kolin', 'US', 84, 'Sert Hücum', 'hard'],
    ['Elina Svito', 'UA', 84, 'Savaşçı Savunma', 'hard'],
    ['Ana İvanoviç', 'RS', 84, 'Altın Forehand', 'clay'],
    ['Karolina Muhov', 'CZ', 83, 'Komple Vole', 'grass'],
    ['Belinda Bençiç', 'CH', 83, 'Erken Temas', 'hard'],
    ['Diana Şnayd', 'RU', 83, 'Solak Genç Güç', 'grass'],
    ['Anna Kalins', 'RU', 83, 'Düz Keskin Vuruş', 'hard'],
    ['Agnieszka Rad', 'PL', 83, 'Ninja Drop & Vole', 'grass'],
    ['Emma Raduk', 'GB', 82, 'Genç Slam Şampiyonu', 'hard'],
    ['Barbora Krej', 'CZ', 82, 'Çiftler & Çim Ustası', 'grass'],
    ['Marketa Vondru', 'CZ', 82, 'Solak Drop & Slice', 'grass'],
    ['Sloane Stivıns', 'US', 82, 'Atletik Kontra', 'hard'],
    ['Bianca Andres', 'CA', 82, 'Çeşitli Hücum', 'hard'],
    ['Marta Kostyuk', 'UA', 81, 'Patlayıcı Hareket', 'hard'],
    ['Liudmila Samso', 'RU', 81, 'Ağır Servis', 'hard'],
    ['Ekaterina Aleks', 'RU', 81, 'Hızlı Düz Vuruş', 'grass'],
    ['Yulia Putint', 'KZ', 81, 'Kurnaz Drop', 'clay'],
    ['Karolina Plişk', 'CZ', 81, 'Ace Kraliçesi', 'hard'],
    ['Leyla Fernan', 'CA', 80, 'Solak Savaşçı', 'hard'],
    ['Beatriz Hadad', 'BR', 80, 'Solak Topspin', 'clay'],
    ['Donna Vekic', 'HR', 80, 'Sert Vuruş', 'grass'],
    ['Linda Nosko', 'CZ', 80, 'Genç Güç', 'hard'],
    ['Dayana Yastrem', 'UA', 80, 'Riskli Bomba', 'hard'],
    ['Zeynep Sönmezli', 'TR', 79, 'Türk Yıldızı', 'hard', '#f7d1b0', '#4a2c18', '#ef4444', '#ffffff', '#ef4444'],
    ['Katie Bulter', 'GB', 79, 'Hızlı Çim', 'grass'],
    ['Anastasia Pavly', 'RU', 79, 'Sert Çizgi', 'hard'],
    ['Veronika Kuder', 'RU', 79, 'Büyük Servis', 'hard'],
    ['Anastasia Potap', 'RU', 79, 'Agresif Ritim', 'clay'],
    ['Elise Mertens', 'BE', 78, 'Çiftler & Tekler', 'hard'],
    ['Magdalena Freh', 'PL', 78, 'Sabırlı Savunma', 'hard'],
    ['Magda Linet', 'PL', 78, 'İstikrarlı Çizgi', 'hard'],
    ['Marie Buzko', 'CZ', 78, 'Bitmeyen Savunma', 'hard'],
    ['Katerina Sinyak', 'CZ', 78, 'Çiftler Kraliçesi', 'grass'],
    ['Çağla Büyükak', 'TR', 77, 'Ulusal Kaptan', 'clay', '#f7d1b0', '#1b1b22', '#ef4444', '#facc15', '#38bdf8'],
    ['İpek Özkan', 'TR', 77, 'Toprak Savaşçısı', 'clay', '#e5b288', '#4a2c18', '#3b82f6', '#ffffff', '#38bdf8'],
    ['Amanda Anisim', 'US', 77, 'Keskin Backhand', 'hard'],
    ['Peyton Şterns', 'US', 77, 'Güçlü Forehand', 'clay'],
    ['McCartney Kesl', 'US', 77, 'Hızlı Sert Kort', 'hard'],
    ['Ashlyn Kruger', 'US', 76, 'Uzun Servis', 'hard'],
    ['Caroline Garci', 'FR', 76, 'Servis-Vole Hücum', 'hard'],
    ['Clara Burel', 'FR', 76, 'Hırslı Toprak', 'clay'],
    ['Diane Pari', 'FR', 76, 'Tek El Backhand', 'clay'],
    ['Varvara Graç', 'FR', 76, 'Hızlı Kontra', 'hard'],
    ['Xinyu Vang', 'CN', 75, 'Sert Çizgi', 'grass'],
    ['Yue Yuan', 'CN', 75, 'Sabırlı Ralli', 'hard'],
    ['Moyuka Uçicima', 'JP', 75, 'Hızlı Ayak', 'hard'],
    ['Lulu Sun', 'NZ', 75, 'Solak Çim Sürprizi', 'grass'],
    ['Sorana Kırstea', 'RO', 75, 'Düz Hücum', 'hard'],
    ['Jaqueline Kris', 'RO', 74, 'Toprak Gücü', 'clay'],
    ['Elena-Gabi Ruse', 'RO', 74, 'Agresif Servis', 'clay'],
    ['Elisabetta Koç', 'IT', 74, 'Toprak Ritim', 'clay'],
    ['Lucia Bronzet', 'IT', 74, 'İstikrarlı Çizgi', 'clay'],
    ['Sara Errani', 'IT', 74, 'Toprak & Çiftler', 'clay'],
    ['Jessica Buzas', 'ES', 73, 'Genç İspanyol', 'clay'],
    ['Cristina Buksa', 'ES', 73, 'Komple Oyun', 'hard'],
    ['Sara Sorribes', 'ES', 73, 'Maraton Savunma', 'clay'],
    ['Camila Osorio', 'CO', 73, 'Toprak Mücadele', 'clay'],
    ['Nadia Podor', 'AR', 73, 'Kızıl Toprak', 'clay'],
    ['Maria Karle', 'AR', 72, 'Toprak Savaşçısı', 'clay'],
    ['Renata Zaraz', 'MX', 72, 'Hızlı Savunma', 'clay'],
    ['Rebecca Sramk', 'SK', 72, 'Sert Çizgi', 'hard'],
    ['Anna Şmidlo', 'SK', 72, 'Sabırlı Toprak', 'clay'],
    ['Viktoriya Tomo', 'BG', 72, 'İstikrarlı Oyun', 'clay'],
    ['Olga Daniloviç', 'RS', 71, 'Solak Toprak', 'clay'],
    ['Tatjana Mariya', 'DE', 71, 'Slice Kraliçesi', 'grass'],
    ['Laura Zigmund', 'DE', 71, 'Vole & Drop', 'clay'],
    ['Eva Lys', 'DE', 71, 'Hızlı Genç', 'hard'],
    ['Clara Tauson', 'DK', 71, 'Ağır Servis', 'hard'],
    ['Ajla Tomljan', 'AU', 70, 'Sert Çizgi', 'grass'],
    ['Daria Savil', 'AU', 70, 'Hızlı Kontra', 'hard'],
    ['Kimberly Birel', 'AU', 70, 'Sert Kort', 'hard'],
    ['Harriet Dart', 'GB', 70, 'Çim Uzmanı', 'grass'],
    ['Sonay Kartal', 'GB', 70, 'Hızlı Yükselen', 'grass'],
    ['Anhelina Kalin', 'UA', 69, 'Toprak Çizgi', 'clay'],
    ['Lesia Tsuren', 'UA', 69, 'Kontra Savunma', 'hard'],
    ['Bernarda Pera', 'US', 69, 'Solak Topspin', 'clay'],
    ['Taylor Taunzen', 'US', 69, 'Solak Servis-Vole', 'hard'],
    ['Sofia Kenin', 'US', 69, 'Erken Vuruş', 'hard'],
    ['Arantxa Rus', 'NL', 68, 'Solak Toprak', 'clay'],
    ['Suzan Lamens', 'NL', 68, 'Hızlı Çıkış', 'hard'],
    ['Mayar Şerif', 'EG', 68, 'Toprak Uzmanı', 'clay'],
    ['Ayla Aksu', 'TR', 67, 'Türk Tur Oyuncusu', 'hard', '#e5b288', '#1b1b22', '#ef4444', '#ffffff', '#facc15'],
    ['Berfu Cengiz', 'TR', 66, 'Türk Solak Güç', 'clay', '#f7d1b0', '#4a2c18', '#ef4444', '#facc15', '#38bdf8'],
  ];

  const MEN_FIRST = ['Kaan', 'Arda', 'Emre', 'Mert', 'Yusuf', 'Kerem', 'Burak', 'Ege', 'Mateo', 'Lucas', 'Diego', 'Joao', 'Marco', 'Liam', 'Noah', 'Hugo', 'Sasha', 'Tomas', 'Riku', 'Kai', 'Leo', 'Max', 'Ivan', 'Luka', 'Nico', 'Borna', 'Jiri', 'Flavio', 'Arthur', 'Eren'];
  const MEN_LAST = ['Demir', 'Kaya', 'Yıldız', 'Karahan', 'Aksoy', 'Şahin', 'Öztürk', 'Aydın', 'Silva', 'Morel', 'Navar', 'Belini', 'Brooks', 'Vance', 'Costa', 'Kral', 'Sato', 'Mori', 'Bauer', 'Keller', 'Novak', 'Peric', 'Rossi', 'Gomez', 'Vidal', 'Coboli', 'Ramos', 'Alves', 'Lind', 'Koç'];

  const WOMEN_FIRST = ['Elif', 'Defne', 'Selin', 'Ada', 'Maya', 'Ece', 'Beren', 'Melis', 'Derin', 'Aylin', 'Sofia', 'Clara', 'Elena', 'Luna', 'Chloe', 'Hana', 'Yuki', 'Nina', 'Mila', 'Sara', 'Anna', 'Lara', 'Vera', 'Klara', 'Nadia', 'Camila', 'Eva', 'Olga', 'Tereza', 'Bianca'];
  const WOMEN_LAST = ['Yılmaz', 'Kaya', 'Demir', 'Arslan', 'Çetin', 'Koç', 'Şen', 'Kurt', 'Acar', 'Öz', 'Marti', 'Moreau', 'Rossi', 'Silva', 'Sato', 'Tanaka', 'Vance', 'Garcia', 'Bauer', 'Novak', 'Kova', 'Lin', 'Park', 'Ferre', 'Mendez', 'Fruh', 'Bronz', 'Ruse', 'Vidal', 'Lind'];

  const FLAGS = ['TR', 'ES', 'US', 'IT', 'RS', 'CH', 'JP', 'FR', 'BR', 'DE', 'GB', 'AU', 'CZ', 'AR', 'PL'];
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
    if (rank <= 16) return 4;
    if (rank <= 48) return 3;
    if (rank <= 88) return 2;
    if (rank <= 122) return 1;
    return 0;
  }

  function buildTourRoster(gender, topList, firsts, lasts) {
    const out = [];
    const usedNames = new Set();

    // 1. Add all 120 curated real tennis parodies sorted cleanly by OVR
    const sortedTop = [...topList].sort((a, b) => b[2] - a[2]);
    sortedTop.forEach((t, idx) => {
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
        skin: t[5] || SKINS[rank % SKINS.length],
        hair: t[6] || HAIRS[(rank * 3) % HAIRS.length],
        shirt: t[7] || SHIRTS[(rank * 7) % SHIRTS.length],
        headband: t[8] || HEADBANDS[rank % HEADBANDS.length],
        racket: t[9] || RACKETS[(rank * 5) % RACKETS.length],
        stats: makeStatsForOvr(t[2], rank * 17),
      });
    });

    // 2. Fill remaining 30 lower-circuit spots (#121..#150) with unique generated names!
    const startGen = sortedTop.length + 1;
    const totalCount = 150;
    for (let rank = startGen; rank <= totalCount; rank++) {
      const n = rank - startGen;
      const fIdx = (n * 3 + (gender === 'female' ? 2 : 0)) % firsts.length;
      const lIdx = (n * 5 + Math.floor(n / firsts.length) * 7 + 4) % lasts.length;
      let name = `${firsts[fIdx]} ${lasts[lIdx]}`;
      let attempt = 1;
      while (usedNames.has(name) && attempt < 25) {
        name = `${firsts[(fIdx + attempt) % firsts.length]} ${lasts[(lIdx + attempt * 2) % lasts.length]}`;
        attempt++;
      }
      usedNames.add(name);

      const ovr = Math.max(51, Math.round(64 - (n / Math.max(1, totalCount - startGen)) * 13));
      const tier = tierForRank(rank);
      const flag = rank % 5 === 0 ? 'TR' : FLAGS[(rank * 5 + 1) % FLAGS.length];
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

  if (CourtSZN.data) {
    CourtSZN.data.MEN_RIVALS = MEN_RIVALS;
    CourtSZN.data.WOMEN_RIVALS = WOMEN_RIVALS;
    CourtSZN.data.RIVALS = MEN_RIVALS;
    CourtSZN.data.ALL_RIVALS = ALL_RIVALS;
    CourtSZN.data.getTourRivals = (gender) => (gender === 'female' ? WOMEN_RIVALS : MEN_RIVALS);
    CourtSZN.data.findRivalById = (id, fallbackTier = 0) => {
      const found = ALL_RIVALS.find((r) => r.id === id);
      if (found) return found;
      const tierPool = MEN_RIVALS.filter((r) => r.tier === fallbackTier);
      return tierPool[tierPool.length - 1] || MEN_RIVALS[MEN_RIVALS.length - 1];
    };
  }
})(window);
