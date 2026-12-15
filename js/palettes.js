// Curated 20 Vest Color Palettes (KKN Konveksi, Earth Tone, Kampus, Pastel, Monokrom & 3-Color Trends)
(function () {
  var NS = (window.VestDesignStudio = window.VestDesignStudio || {});

  var PALETTE_CATEGORIES = [
    { id: 'all', label: 'Semua (20)' },
    { id: 'kampus', label: 'Kampus & Maroon' },
    { id: 'earth', label: 'Earth Tone' },
    { id: 'pastel', label: 'Pastel Utility' },
    { id: 'monokrom', label: 'Monokrom Tactical' },
    { id: 'dinamis', label: '3 Warna Dinamis' }
  ];

  var COLOR_PALETTES = [
    // 1–4: Kampus & Maroon
    {
      id: 'maroon_cream_klasik',
      name: 'Maroon Cream Klasik',
      category: 'kampus',
      vibe: 'Elegan, hangat & berwibawa — favorit tim KKN',
      base: '#5C1622',
      secondary: '#EFE6D5',
      accent: '#C7B89E',
      trim: '#3A0E16',
      pocket: '#EFE6D5',
      textOnDark: '#EFE6D5',
      textOnLight: '#450F18'
    },
    {
      id: 'cream_vintage_maroon',
      name: 'Cream Vintage Maroon',
      category: 'kampus',
      vibe: 'Estetik hangat ala vintage dengan aksen maroon tegas',
      base: '#EFE6D5',
      secondary: '#5C1622',
      accent: '#9E2A2B',
      trim: '#3A0E16',
      pocket: '#5C1622',
      textOnDark: '#EFE6D5',
      textOnLight: '#450F18'
    },
    {
      id: 'navy_khaki_pro',
      name: 'Navy Khaki Profesional',
      category: 'kampus',
      vibe: 'Rapi, terpercaya, dan bersih untuk dokumentasi desa',
      base: '#1B2A4A',
      secondary: '#DFD3BE',
      accent: '#94A3B8',
      trim: '#0F172A',
      pocket: '#DFD3BE',
      textOnDark: '#F8FAFC',
      textOnLight: '#1E293B'
    },
    {
      id: 'royal_blue_mustard',
      name: 'Royal Blue Mustard Campus',
      category: 'kampus',
      vibe: 'Cerah, energik, dan mudah dikenali di lapangan',
      base: '#1D4ED8',
      secondary: '#F8FAFC',
      accent: '#EAB308',
      trim: '#1E3A8A',
      pocket: '#E2E8F0',
      textOnDark: '#FFFFFF',
      textOnLight: '#1E3A8A'
    },

    // 5–10: Earth Tone
    {
      id: 'army_cream_explorer',
      name: 'Army Cream Explorer',
      category: 'earth',
      vibe: 'The ultimate earth tone — cocok di alam & pedesaan',
      base: '#3B4D36',
      secondary: '#EFE6D5',
      accent: '#A3B18A',
      trim: '#232E20',
      pocket: '#EFE6D5',
      textOnDark: '#F5F2EB',
      textOnLight: '#232E20'
    },
    {
      id: 'espresso_oat_milk',
      name: 'Espresso & Oat Milk',
      category: 'earth',
      vibe: 'Cokelat kopi tua berpadu krem lembut yang matang',
      base: '#3B2317',
      secondary: '#EAE0CC',
      accent: '#B6A68D',
      trim: '#24140C',
      pocket: '#EAE0CC',
      textOnDark: '#F5EFE6',
      textOnLight: '#2B1810'
    },
    {
      id: 'sage_butter',
      name: 'Sage Green & Butter',
      category: 'earth',
      vibe: 'Tren streetwear-outdoor 2026: hijau sage + butter yellow',
      base: '#7C9078',
      secondary: '#F7E5B7',
      accent: '#4A5D47',
      trim: '#2F3E2D',
      pocket: '#F7E5B7',
      textOnDark: '#F7E5B7',
      textOnLight: '#2F3E2D'
    },
    {
      id: 'terracotta_sand',
      name: 'Terracotta & Sand',
      category: 'earth',
      vibe: 'Bata hangat & pasir gurun — berani namun tetap natural',
      base: '#B5563B',
      secondary: '#F2E8DA',
      accent: '#3B2317',
      trim: '#7C3622',
      pocket: '#F2E8DA',
      textOnDark: '#FFF8F1',
      textOnLight: '#4A1F12'
    },
    {
      id: 'camel_chestnut',
      name: 'Camel Khaki & Chestnut',
      category: 'earth',
      vibe: 'Gaya safari/heritage klasik yang tak lekang waktu',
      base: '#C29B6B',
      secondary: '#4A2E1F',
      accent: '#EFE6D5',
      trim: '#2D1B12',
      pocket: '#4A2E1F',
      textOnDark: '#EFE6D5',
      textOnLight: '#2D1B12'
    },
    {
      id: 'olive_forest_rust',
      name: 'Olive Forest & Rust',
      category: 'earth',
      vibe: 'Nuansa rimba hijau zaitun dengan aksen rust hangat',
      base: '#4A5438',
      secondary: '#C86D51',
      accent: '#E5DEC9',
      trim: '#262D1C',
      pocket: '#E5DEC9',
      textOnDark: '#FAF6EE',
      textOnLight: '#262D1C'
    },

    // 11–14: Pastel Utility
    {
      id: 'pastel_butter_pink_sky',
      name: 'Pastel Butter, Pink & Sky',
      category: 'pastel',
      vibe: 'Gaya soft-utility patchwork kekinian yang ceria',
      base: '#F7E8A4',
      secondary: '#F2B8C6',
      accent: '#B4D2E7',
      trim: '#57534E',
      pocket: '#B4D2E7',
      textOnDark: '#FFFFFF',
      textOnLight: '#3F3F46'
    },
    {
      id: 'dusty_blue_oat',
      name: 'Dusty Blue & Oat',
      category: 'pastel',
      vibe: 'Biru lembut sejuk, cocok untuk cuaca terik lapangan',
      base: '#6B8EAE',
      secondary: '#F4EFE6',
      accent: '#2C3E50',
      trim: '#334E68',
      pocket: '#F4EFE6',
      textOnDark: '#FFFFFF',
      textOnLight: '#1E293B'
    },
    {
      id: 'matcha_lime_sky',
      name: 'Matcha Lime & Sky',
      category: 'pastel',
      vibe: 'Segar, modern, dan kontras ala mockup kreatif',
      base: '#8EA604',
      secondary: '#E8F4FA',
      accent: '#5B7300',
      trim: '#1F2937',
      pocket: '#8EA604',
      textOnDark: '#FFFFFF',
      textOnLight: '#1F2937'
    },
    {
      id: 'soft_lilac_ivory',
      name: 'Soft Lilac & Ivory',
      category: 'pastel',
      vibe: 'Unik, estetik halus & fotogenik untuk konten KKN',
      base: '#A799B7',
      secondary: '#F7F3EB',
      accent: '#4C3B63',
      trim: '#2E243B',
      pocket: '#F7F3EB',
      textOnDark: '#FFFFFF',
      textOnLight: '#2E243B'
    },

    // 15–17: Monokrom Tactical
    {
      id: 'jet_black_slate',
      name: 'Jet Black & Slate Tactical',
      category: 'monokrom',
      vibe: 'Maskulin, tahan noda, dan serbaguna di segala medan',
      base: '#18181B',
      secondary: '#52525B',
      accent: '#D4D4D8',
      trim: '#09090B',
      pocket: '#3F3F46',
      textOnDark: '#F4F4F5',
      textOnLight: '#18181B'
    },
    {
      id: 'charcoal_safety_orange',
      name: 'Charcoal & Safety Orange',
      category: 'monokrom',
      vibe: 'Abu arang urban dengan kontras aksen oranye surveyor',
      base: '#27272A',
      secondary: '#3F3F46',
      accent: '#F97316',
      trim: '#18181B',
      pocket: '#3F3F46',
      textOnDark: '#FFFFFF',
      textOnLight: '#18181B'
    },
    {
      id: 'stone_grey_midnight',
      name: 'Stone Grey & Midnight',
      category: 'monokrom',
      vibe: 'Bersih, profesional & futuristik untuk tim teknis',
      base: '#CBD5E1',
      secondary: '#1E293B',
      accent: '#64748B',
      trim: '#0F172A',
      pocket: '#1E293B',
      textOnDark: '#F8FAFC',
      textOnLight: '#0F172A'
    },

    // 18–20: 3 Warna Dinamis
    {
      id: 'tosca_navy_mustard',
      name: 'Tosca, Navy & Mustard',
      category: 'dinamis',
      vibe: 'Trio warna modern paling populer di konveksi kampus',
      base: '#162A45',
      secondary: '#1D8A8A',
      accent: '#EAB308',
      trim: '#0F1E33',
      pocket: '#1D8A8A',
      textOnDark: '#F8FAFC',
      textOnLight: '#0F1E33'
    },
    {
      id: 'merah_patriot_hitam_putih',
      name: 'Merah Patriot, Hitam & Putih',
      category: 'dinamis',
      vibe: 'Tegas, nasionalis & penuh semangat pengabdian',
      base: '#18181B',
      secondary: '#B91C1C',
      accent: '#F8FAFC',
      trim: '#09090B',
      pocket: '#27272A',
      textOnDark: '#FFFFFF',
      textOnLight: '#18181B'
    },
    {
      id: 'forest_tan_cream',
      name: 'Forest Green, Tan & Cream',
      category: 'dinamis',
      vibe: 'Perpaduan hijau hutan dalam dengan saku tan/cream',
      base: '#1B4332',
      secondary: '#D4A373',
      accent: '#FAF3E0',
      trim: '#0F291E',
      pocket: '#FAF3E0',
      textOnDark: '#FAF3E0',
      textOnLight: '#0F291E'
    }
  ];

  NS.PALETTE_CATEGORIES = PALETTE_CATEGORIES;
  NS.COLOR_PALETTES = COLOR_PALETTES;
})();
