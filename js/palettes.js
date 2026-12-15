// 30+ Curated KKN Vest Color Palettes (60/30/10 Rule) & Multi-Pattern Layouts
(function () {
  var NS = (window.VestDesignStudio = window.VestDesignStudio || {});

  var PALETTE_CATEGORIES = [
    { id: 'all', label: 'Semua (48)' },
    { id: 'top5', label: '★ Top 5 Shortlist' },
    { id: 'pastel', label: 'Pastel & Playful' },
    { id: 'sporty', label: 'Sporty & Futuristic' },
    { id: 'nature', label: 'Nature & Earth Tone' },
    { id: 'retro', label: 'Retro & Vintage' },
    { id: 'experimental', label: 'Experimental' },
    { id: 'toystory', label: 'Toy Story (5)' },
    { id: 'gundam', label: 'Gundam (5)' },
    { id: 'stitch', label: 'Stitch (2)' },
    { id: 'pokemon', label: 'Pokémon (5)' }
  ];

  // Each palette follows 60% (base) / 30% (secondary) / 10% (accent)
  var COLOR_PALETTES = [
    // 1. Pastel & Playful (01-06 + bonus Strawberry Matcha from referensi)
    { id: '01_padel_pop', num: '01', name: 'Padel Pop', category: 'pastel', top5: true, vibe: '★ Top 5 — paling unik, cerah, dan fresh', base: '#A9D8E8', secondary: '#F2AFC0', accent: '#F5D982', trim: '#2C3E50', pocket: '#F2AFC0', textOnDark: '#FFFFFF', textOnLight: '#1E293B' },
    { id: '02_pastel_dream', num: '02', name: 'Pastel Dream', category: 'pastel', top5: false, vibe: 'Lilac lembut, mint sejuk, dan aksen peach', base: '#B9A7D8', secondary: '#A9D5C0', accent: '#F3B99D', trim: '#3B3054', pocket: '#A9D5C0', textOnDark: '#FFFFFF', textOnLight: '#2E243B' },
    { id: '03_retro_candy', num: '03', name: 'Retro Candy', category: 'pastel', top5: false, vibe: 'Coral hangat, pink pastel, dan kuning permen', base: '#E97852', secondary: '#EAA9B9', accent: '#EBCB66', trim: '#4A251B', pocket: '#EAA9B9', textOnDark: '#FFFFFF', textOnLight: '#3B1D14' },
    { id: '04_soda_pop', num: '04', name: 'Soda Pop', category: 'pastel', top5: false, vibe: 'Biru segar, hijau lime, dan aksen ungu muda', base: '#4E9CCB', secondary: '#B6D96D', accent: '#A58BCB', trim: '#1E3A5F', pocket: '#B6D96D', textOnDark: '#FFFFFF', textOnLight: '#182D49' },
    { id: '05_peach_gelato', num: '05', name: 'Peach Gelato', category: 'pastel', top5: false, vibe: 'Peach creamy, vanila lembut, dan sage mint', base: '#F2B99C', secondary: '#F5E5C7', accent: '#A8CBB4', trim: '#5A3E32', pocket: '#F5E5C7', textOnDark: '#FFFFFF', textOnLight: '#3F2B22' },
    { id: '06_bubblegum', num: '06', name: 'Bubblegum', category: 'pastel', top5: false, vibe: 'Pink bubblegum, biru langit, dan ungu manis', base: '#EBAFC4', secondary: '#93C8E5', accent: '#8F79B7', trim: '#3D2B52', pocket: '#93C8E5', textOnDark: '#FFFFFF', textOnLight: '#2E1E40' },
    { id: '31_strawberry_matcha', num: '★', name: 'Strawberry Matcha (Ref)', category: 'pastel', top5: false, vibe: 'Referensi viral: badan cream, yoke matcha, flap pink', base: '#F3EFE4', secondary: '#8BBF78', accent: '#F4B6C9', trim: '#2D4228', pocket: '#F3EFE4', textOnDark: '#FFFFFF', textOnLight: '#23331F' },

    // 2. Sporty & Futuristic (07-12)
    { id: '07_motorsport', num: '07', name: 'Motorsport', category: 'sporty', top5: false, vibe: 'Merah balap, navy dalam, dan off-white tegas', base: '#182D49', secondary: '#D93432', accent: '#F0EFE8', trim: '#0F1C2E', pocket: '#F0EFE8', textOnDark: '#F0EFE8', textOnLight: '#182D49' },
    { id: '08_cyber_sport', num: '08', name: 'Cyber Sport', category: 'sporty', top5: false, vibe: 'Teal futuristik, oranye sporty, dan krem netral', base: '#087E83', secondary: '#E9E4D5', accent: '#F08B43', trim: '#054E52', pocket: '#E9E4D5', textOnDark: '#FFFFFF', textOnLight: '#054E52' },
    { id: '09_neon_arcade', num: '09', name: 'Neon Arcade', category: 'sporty', top5: false, vibe: 'Dark violet malam, hijau neon, dan ungu elektrik', base: '#29243D', secondary: '#9874CF', accent: '#A6D94E', trim: '#181426', pocket: '#3A3254', textOnDark: '#F4F4F5', textOnLight: '#181426' },
    { id: '10_superhero', num: '10', name: 'Superhero', category: 'sporty', top5: false, vibe: 'Biru heroik, off-white bersih, dan kuning cerah', base: '#2253A2', secondary: '#F5F3EA', accent: '#F1CA39', trim: '#153466', pocket: '#F5F3EA', textOnDark: '#FFFFFF', textOnLight: '#153466' },
    { id: '11_tactical', num: '11', name: 'Tactical', category: 'sporty', top5: false, vibe: 'Olive militer, charcoal gelap, dan oranye karamel', base: '#59664B', secondary: '#282B27', accent: '#D28B48', trim: '#1B1D1A', pocket: '#282B27', textOnDark: '#F4F4F5', textOnLight: '#1B1D1A' },
    { id: '12_gundam_ice', num: '12', name: 'Gundam Ice', category: 'sporty', top5: true, vibe: '★ Top 5 — paling clean, modern, dan futuristic', base: '#A7D3E7', secondary: '#243C59', accent: '#BEC6CD', trim: '#162638', pocket: '#BEC6CD', textOnDark: '#FFFFFF', textOnLight: '#162638' },

    // 3. Nature & Earth Tone (13-18)
    { id: '13_forest_camp', num: '13', name: 'Forest Camp', category: 'nature', top5: false, vibe: 'Hijau rimba, krem perkemahan, dan terracotta hangat', base: '#345442', secondary: '#E9DFC7', accent: '#C87952', trim: '#1E3327', pocket: '#E9DFC7', textOnDark: '#F5EFE2', textOnLight: '#1E3327' },
    { id: '14_vintage_harvest', num: '14', name: 'Vintage Harvest', category: 'nature', top5: false, vibe: 'Sage panen, cokelat tanah, dan emas mustard', base: '#A4AA82', secondary: '#70513F', accent: '#D4AC4E', trim: '#422F24', pocket: '#70513F', textOnDark: '#FAF5EB', textOnLight: '#3B281E' },
    { id: '15_tropical_coast', num: '15', name: 'Tropical Coast', category: 'nature', top5: true, vibe: '★ Top 5 — paling ceria, tropis, dan fotogenik', base: '#48A9A6', secondary: '#F3D36B', accent: '#F18B75', trim: '#1F5654', pocket: '#F3D36B', textOnDark: '#FFFFFF', textOnLight: '#1F4746' },
    { id: '16_countryside', num: '16', name: 'Countryside', category: 'nature', top5: false, vibe: 'Hijau pedesaan, krem oat, dan biru abu tenang', base: '#697A51', secondary: '#D9CDB0', accent: '#829DA7', trim: '#3D482F', pocket: '#D9CDB0', textOnDark: '#F8F5EE', textOnLight: '#2E3623' },
    { id: '17_autumn_field', num: '17', name: 'Autumn Field', category: 'nature', top5: false, vibe: 'Oranye bata musim gugur, cokelat tua, dan krem', base: '#C36E3E', secondary: '#F0E3C9', accent: '#624638', trim: '#422E24', pocket: '#F0E3C9', textOnDark: '#FFF8EE', textOnLight: '#422E24' },
    { id: '18_morning_dew', num: '18', name: 'Morning Dew', category: 'nature', top5: false, vibe: 'Biru embun pagi, hijau sage, dan krem lembut', base: '#809DA9', secondary: '#E9DFC9', accent: '#A7B69A', trim: '#3E525B', pocket: '#E9DFC9', textOnDark: '#FFFFFF', textOnLight: '#2D3C42' },

    // 4. Retro & Vintage (19-24)
    { id: '19_ivy_league', num: '19', name: 'Ivy League', category: 'retro', top5: true, vibe: '★ Top 5 — paling classy, akademik & timeless', base: '#713B48', secondary: '#E9E0CC', accent: '#3D634D', trim: '#47222B', pocket: '#E9E0CC', textOnDark: '#F5EFE2', textOnLight: '#47222B' },
    { id: '20_old_school', num: '20', name: 'Old School', category: 'retro', top5: false, vibe: 'Varsity navy, merah bata klasik, dan kuning emas', base: '#263C62', secondary: '#C64B45', accent: '#E6BD54', trim: '#16243D', pocket: '#E6BD54', textOnDark: '#F8FAFC', textOnLight: '#16243D' },
    { id: '21_mocha_cream', num: '21', name: 'Mocha Cream', category: 'retro', top5: false, vibe: 'Cokelat moka hangat, krem susu, dan dusty rose', base: '#694C43', secondary: '#F1E5D3', accent: '#D9AFA7', trim: '#402D27', pocket: '#F1E5D3', textOnDark: '#FAF3E8', textOnLight: '#402D27' },
    { id: '22_seventies', num: '22', name: 'Seventies', category: 'retro', top5: false, vibe: 'Mustard 70-an, teal retro, dan terracotta bata', base: '#397A78', secondary: '#D3A63F', accent: '#B65D42', trim: '#214A49', pocket: '#D3A63F', textOnDark: '#FAF6EE', textOnLight: '#214A49' },
    { id: '23_french_club', num: '23', name: 'French Club', category: 'retro', top5: false, vibe: 'Navy klasik, krem gading, dan aksen burgundy', base: '#263A52', secondary: '#EDE3CF', accent: '#9D4E55', trim: '#162230', pocket: '#EDE3CF', textOnDark: '#F5EFE4', textOnLight: '#162230' },
    { id: '24_kodak_summer', num: '24', name: 'Kodak Summer', category: 'retro', top5: false, vibe: 'Cokelat kamera film, kuning hangat, dan oranye retro', base: '#493D31', secondary: '#F0D68C', accent: '#DB8148', trim: '#2B231C', pocket: '#F0D68C', textOnDark: '#FAF3E0', textOnLight: '#2B231C' },

    // 5. Experimental (25-30)
    { id: '25_grape_kiwi', num: '25', name: 'Grape Kiwi', category: 'experimental', top5: false, vibe: 'Ungu anggur bold, kiwi cerah, dan aksen blush pink', base: '#51406F', secondary: '#B7D46A', accent: '#E9B6C6', trim: '#312545', pocket: '#B7D46A', textOnDark: '#FFFFFF', textOnLight: '#312545' },
    { id: '26_electric_summer', num: '26', name: 'Electric Summer', category: 'experimental', top5: false, vibe: 'Biru kobalt elektrik, oranye cerah, dan lilac', base: '#315FC0', secondary: '#B7A7D9', accent: '#EE905A', trim: '#1C3975', pocket: '#B7A7D9', textOnDark: '#FFFFFF', textOnLight: '#1C3975' },
    { id: '27_acid_minimal', num: '27', name: 'Acid Minimal', category: 'experimental', top5: false, vibe: 'Hitam arang minimal, krem bersih, dan acid lime', base: '#252725', secondary: '#EEE9D9', accent: '#C4D94B', trim: '#111211', pocket: '#EEE9D9', textOnDark: '#F4F4F5', textOnLight: '#181A18' },
    { id: '28_petrol_vintage', num: '28', name: 'Petrol Vintage', category: 'experimental', top5: true, vibe: '★ Top 5 — paling mature, berkarakter & elegan', base: '#285A63', secondary: '#D8D7CE', accent: '#CF754C', trim: '#17363C', pocket: '#D8D7CE', textOnDark: '#F4F4F2', textOnLight: '#17363C' },
    { id: '29_cherry_cola', num: '29', name: 'Cherry Cola', category: 'experimental', top5: false, vibe: 'Merah ceri gelap, pink lembut, dan plum pekat', base: '#8C263B', secondary: '#E6A5B1', accent: '#49313B', trim: '#49313B', pocket: '#E6A5B1', textOnDark: '#FFF5F7', textOnLight: '#49313B' },
    { id: '30_arctic', num: '30', name: 'Arctic', category: 'experimental', top5: false, vibe: 'Biru es kutub, mint dingin, dan ungu lavender', base: '#B5C8E2', secondary: '#B8D9CC', accent: '#9B8DBD', trim: '#394B63', pocket: '#B8D9CC', textOnDark: '#FFFFFF', textOnLight: '#283547' },

    // 6. Toy Story (32-36)
    { id: '32_buzz_lightyear', num: '32', name: 'Buzz Lightyear', franchise: 'Toy Story', category: 'toystory', top5: false, vibe: 'Toy Story — Space Green, Galactic Purple & Cosmic White', base: '#6F9E4A', secondary: '#F4F4F0', accent: '#62468A', trim: '#3A2854', pocket: '#F4F4F0', textOnDark: '#FFFFFF', textOnLight: '#2D3A22' },
    { id: '33_woody', num: '33', name: 'Woody', franchise: 'Toy Story', category: 'toystory', top5: false, vibe: 'Toy Story — Cowboy Yellow, Denim Blue & Leather Brown', base: '#3B5B8C', secondary: '#E5B742', accent: '#6E4229', trim: '#3D2315', pocket: '#E5B742', textOnDark: '#FAF5E8', textOnLight: '#2B1B11' },
    { id: '34_jessie', num: '34', name: 'Jessie', franchise: 'Toy Story', category: 'toystory', top5: false, vibe: 'Toy Story — Western Red, Bright Yellow & Denim Blue', base: '#C63A35', secondary: '#F0C643', accent: '#34568B', trim: '#1F3457', pocket: '#F0C643', textOnDark: '#FFFFFF', textOnLight: '#1F3457' },
    { id: '35_emperor_zurg', num: '35', name: 'Emperor Zurg', franchise: 'Toy Story', category: 'toystory', top5: false, vibe: 'Toy Story — Dark Purple, Crimson Red & Gunmetal Grey', base: '#3E2559', secondary: '#4A4F57', accent: '#B52B3B', trim: '#231433', pocket: '#4A4F57', textOnDark: '#F4F4F5', textOnLight: '#231433' },
    { id: '36_stinky_pete', num: '36', name: 'Stinky Pete', franchise: 'Toy Story', category: 'toystory', top5: false, vibe: 'Toy Story — Mustard Gold, Deep Brown & Dusty Green', base: '#543726', secondary: '#C99A3B', accent: '#6E7F68', trim: '#332016', pocket: '#C99A3B', textOnDark: '#FAF3E3', textOnLight: '#332016' },

    // 7. Gundam (37-41)
    { id: '37_rx78_gundam', num: '37', name: 'RX-78-2 Gundam', franchise: 'Gundam', category: 'gundam', top5: false, vibe: 'Gundam — Gundam White, Gundam Blue & Gundam Red', base: '#F2F3F0', secondary: '#2B5BA8', accent: '#C83232', trim: '#183463', pocket: '#F2F3F0', textOnDark: '#FFFFFF', textOnLight: '#183463' },
    { id: '38_chars_zaku_ii', num: '38', name: "Char's Zaku II", franchise: 'Gundam', category: 'gundam', top5: false, vibe: 'Gundam — Char Red, Dark Burgundy & Charcoal Grey', base: '#B84349', secondary: '#6B232D', accent: '#36393F', trim: '#222428', pocket: '#6B232D', textOnDark: '#FAF4F5', textOnLight: '#222428' },
    { id: '39_gundam_barbatos', num: '39', name: 'Gundam Barbatos', franchise: 'Gundam', category: 'gundam', top5: false, vibe: 'Gundam — White, Deep Blue & Crimson Red', base: '#F3F2ED', secondary: '#1F3561', accent: '#B32837', trim: '#142240', pocket: '#F3F2ED', textOnDark: '#FFFFFF', textOnLight: '#142240' },
    { id: '40_gundam_aerial', num: '40', name: 'Gundam Aerial', franchise: 'Gundam', category: 'gundam', top5: false, vibe: 'Gundam — White, Pale Blue & Red', base: '#F4F6F8', secondary: '#8CB7D9', accent: '#C93B43', trim: '#2A4A66', pocket: '#8CB7D9', textOnDark: '#FFFFFF', textOnLight: '#1F364A' },
    { id: '41_unicorn_gundam', num: '41', name: 'Unicorn Gundam', franchise: 'Gundam', category: 'gundam', top5: false, vibe: 'Gundam — White, Electric Blue & Red', base: '#F5F5F7', secondary: '#2563EB', accent: '#D62839', trim: '#173A8A', pocket: '#F5F5F7', textOnDark: '#FFFFFF', textOnLight: '#173A8A' },

    // 8. Stitch (42-43)
    { id: '42_stitch', num: '42', name: 'Stitch', franchise: 'Stitch', category: 'stitch', top5: false, vibe: 'Stitch — Ocean Blue, Deep Blue & Light Cyan', base: '#2D6FA8', secondary: '#1C3D6E', accent: '#8ED1E6', trim: '#122747', pocket: '#8ED1E6', textOnDark: '#FFFFFF', textOnLight: '#122747' },
    { id: '43_experiment_626', num: '43', name: 'Experiment 626', franchise: 'Stitch', category: 'stitch', top5: false, vibe: 'Stitch — Dark Blue, Electric Blue & Purple', base: '#1B2E59', secondary: '#2D7DD2', accent: '#6C4E99', trim: '#111D38', pocket: '#2D7DD2', textOnDark: '#FFFFFF', textOnLight: '#111D38' },

    // 9. Pokémon (44-48)
    { id: '44_charizard', num: '44', name: 'Charizard', franchise: 'Pokémon', category: 'pokemon', top5: false, vibe: 'Pokémon — Flame Orange, Deep Blue & Sand Cream', base: '#D96B2B', secondary: '#1F4E5F', accent: '#EFE0B9', trim: '#14323D', pocket: '#EFE0B9', textOnDark: '#FFF8EC', textOnLight: '#14323D' },
    { id: '45_greninja', num: '45', name: 'Greninja', franchise: 'Pokémon', category: 'pokemon', top5: false, vibe: 'Pokémon — Ninja Blue, Charcoal Black & Crimson Pink', base: '#2B4D8C', secondary: '#24272E', accent: '#D45B7A', trim: '#15171C', pocket: '#24272E', textOnDark: '#F8FAFC', textOnLight: '#15171C' },
    { id: '46_decidueye', num: '46', name: 'Decidueye', franchise: 'Pokémon', category: 'pokemon', top5: false, vibe: 'Pokémon — Forest Olive, Rust Brown & Beige', base: '#4A6343', secondary: '#E6DAC3', accent: '#9E4E34', trim: '#2B3B27', pocket: '#E6DAC3', textOnDark: '#F7F3EA', textOnLight: '#2B3B27' },
    { id: '47_lucario', num: '47', name: 'Lucario', franchise: 'Pokémon', category: 'pokemon', top5: false, vibe: 'Pokémon — Steel Blue, Charcoal & Sand Beige', base: '#3C6E9C', secondary: '#2B2F36', accent: '#DDD1B8', trim: '#1A1D22', pocket: '#DDD1B8', textOnDark: '#F8FAFC', textOnLight: '#1A1D22' },
    { id: '48_gengar', num: '48', name: 'Gengar', franchise: 'Pokémon', category: 'pokemon', top5: false, vibe: 'Pokémon — Royal Purple, Deep Red & Cream', base: '#4E376E', secondary: '#EFE8D8', accent: '#A32A3C', trim: '#2F1F45', pocket: '#EFE8D8', textOnDark: '#FAF6EE', textOnLight: '#2F1F45' }
  ];

  var PATTERN_LAYOUTS = [
    { id: 'pola_yoke_klasik', name: 'Pola 1: Yoke Lurus Klasik', desc: 'Yoke atas lurus + 4 saku seragam + pita aksen' },
    { id: 'pola_strawberry_matcha', name: 'Pola 2: Strawberry Matcha', desc: 'Yoke warna 2 + 4 saku badan + flap aksen + D-Ring' },
    { id: 'pola_yoke_lengkung', name: 'Pola 3: Yoke Melengkung', desc: 'Potongan yoke lengkung ala Episode Karanggede' },
    { id: 'pola_cargo_twotone', name: 'Pola 4: Cargo Two-Tone & Buckle', desc: 'Shoulder cap + zip dada + cargo flap kontras + gesper samping' },
    { id: 'pola_diagonal_sporty', name: 'Pola 5: Diagonal Sporty', desc: 'Panel miring dinamis + list reflektif gaya futuristic' },
    { id: 'pola_minimalis_typo', name: 'Pola 6: Minimalis Tipografi', desc: 'Badan polos bersih 1 warna + fokus tipografi Tanahbaya' }
  ];

  NS.PALETTE_CATEGORIES = PALETTE_CATEGORIES;
  NS.COLOR_PALETTES = COLOR_PALETTES;
  NS.PATTERN_LAYOUTS = PATTERN_LAYOUTS;
})();
