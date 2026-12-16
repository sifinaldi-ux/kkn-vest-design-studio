// Main Studio UI Controller for KKN VEST DESIGN STUDIO
(function () {
  var NS = (window.VestDesignStudio = window.VestDesignStudio || {});

  var Store = NS.Store;
  var activeLeftTab = 'vest'; // 'vest' | 'palettes' | 'shapes' | 'components' | 'uploads' | 'text'
  var activeRightTab = 'props'; // 'props' | 'layers'
  var activePaletteCategory = 'all';
  var activeCalligFilter = 'all';
  var swapPaletteColors = false;
  var activePaletteId = '19_ivy_league';
  var activePatternId = 'pola_yoke_klasik';
  var customUploads = []; // Session custom uploaded images { name, src, category }
  var pendingUploadCategory = 'image_extra';
  var canvasEngine = null;

  var COLOR_SWATCHES = [
    '#5C1622', '#7F1D1D', '#EFE6D5', '#F2EFE9', '#1E293B',
    '#0F172A', '#14532D', '#3F6212', '#78350F', '#D97706',
    '#2563EB', '#52525B', '#18181B', '#FFFFFF'
  ];

  var LEFT_TAB_TITLES = {
    vest: 'Vest & Bahan',
    palettes: 'Palet Warna',
    shapes: 'Pola & Bentuk',
    components: 'Komponen Vest',
    uploads: 'Logo & Upload',
    text: 'Teks & Tipografi'
  };

  function isMobileView() {
    return window.innerWidth <= 768;
  }

  function closeMobileSheets() {
    var drawer = $('#left-drawer');
    var rightPanel = $('#right-panel');
    if (drawer) drawer.classList.remove('mobile-open');
    if (rightPanel) rightPanel.classList.remove('mobile-open');
    syncMobileRailHighlight();
  }

  function syncMobileRailHighlight() {
    var drawer = $('#left-drawer');
    var rightPanel = $('#right-panel');
    var mobilePropsBtn = $('#btn-mobile-props');
    var leftOpen = drawer && drawer.classList.contains('mobile-open');
    var rightOpen = rightPanel && rightPanel.classList.contains('mobile-open');
    if (isMobileView()) {
      $all('.rail-btn[data-left-tab]').forEach(function (b) {
        b.classList.toggle('active', !!(leftOpen && b.getAttribute('data-left-tab') === activeLeftTab));
      });
      if (mobilePropsBtn) mobilePropsBtn.classList.toggle('active', !!rightOpen);
    } else {
      $all('.rail-btn[data-left-tab]').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-left-tab') === activeLeftTab);
      });
      if (mobilePropsBtn) mobilePropsBtn.classList.remove('active');
    }
    var sheetTitle = $('#mobile-left-sheet-title');
    if (sheetTitle) {
      sheetTitle.textContent = LEFT_TAB_TITLES[activeLeftTab] || 'Panel Alat';
    }
  }

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  function $all(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg, isError) {
    var box = $('#toast-box');
    if (!box) return;
    box.textContent = msg;
    box.className = 'toast show' + (isError ? ' error' : '');
    clearTimeout(box._timer);
    box._timer = setTimeout(function () {
      box.className = 'toast';
    }, 2800);
  }

  function activeSideForInsert() {
    var st = Store.getState();
    return st.viewMode === 'back' ? 'back' : 'front';
  }

  function renderColorControl(label, key, value, isObjProp, objPropGroup) {
    var dataAttr = isObjProp
      ? 'data-obj-color="' + esc(key) + '"' + (objPropGroup ? ' data-color-group="' + esc(objPropGroup) + '"' : '')
      : 'data-vest-color="' + esc(key) + '"';
    var swatchesHtml = '';
    for (var i = 0; i < 7; i++) {
      var col = COLOR_SWATCHES[i];
      swatchesHtml +=
        '<button type="button" class="mini-swatch' + (String(value).toUpperCase() === col ? ' active' : '') + '" ' +
        'style="background:' + col + ';" title="' + col + '" ' + dataAttr + ' data-swatch-val="' + col + '"></button>';
    }
    return (
      '<div class="ctrl-row">' +
      '<label class="ctrl-label">' + esc(label) + '</label>' +
      '<div class="color-picker-wrap">' +
      '<input type="color" class="color-input" value="' + esc(value || '#18181B') + '" ' + dataAttr + ' />' +
      '<span class="color-hex">' + esc(String(value || '#18181B').toUpperCase()) + '</span>' +
      '<div class="swatch-strip">' + swatchesHtml + '</div>' +
      '</div>' +
      '</div>'
    );
  }

  // ================= LEFT DRAWER PANELS =================
  function renderLeftDrawer() {
    var drawer = $('#left-drawer-content');
    if (!drawer) return;
    var state = Store.getState();
    var vest = state.vest;

    if (activeLeftTab === 'vest') {
      var collarBtns = NS.COLLAR_OPTIONS.map(function (c) {
        return (
          '<button type="button" class="choice-pill' + (vest.collarStyle === c.id ? ' active' : '') + '" data-collar="' + c.id + '">' +
          esc(c.label) +
          '</button>'
        );
      }).join('');

      var fabricCards = NS.FABRIC_OPTIONS.map(function (f) {
        return (
          '<button type="button" class="fabric-card' + (vest.fabric === f.id ? ' active' : '') + '" data-fabric="' + f.id + '">' +
          '<div class="fabric-title">' + esc(f.label) + '</div>' +
          '<div class="fabric-desc">' + esc(f.desc) + '</div>' +
          '</button>'
        );
      }).join('');

      var tplCards = (NS.TEMPLATE_OPTIONS || []).map(function (t) {
        return (
          '<button type="button" class="tpl-card" data-load-tpl="' + esc(t.id) + '">' +
          '<strong>' + esc(t.label) + '</strong>' +
          '<span>' + esc(t.desc) + '</span>' +
          '</button>'
        );
      }).join('');

      var silBtns = (NS.SILHOUETTE_OPTIONS || []).map(function (s) {
        return (
          '<button type="button" class="seg-btn' + ((vest.silhouette || 'j_curve') === s.id ? ' active' : '') + '" data-silhouette="' + s.id + '">' +
          esc(s.label) +
          '</button>'
        );
      }).join('');

      drawer.innerHTML =
        '<div class="panel-section">' +
        '<h3 class="panel-title">Pilih Template Mockup Vest</h3>' +
        '<div class="tpl-list">' + tplCards + '</div>' +
        '</div>' +
        '<div class="panel-section">' +
        '<h3 class="panel-title">Bentuk Siluet & Bagian Vest</h3>' +
        '<div class="ctrl-row">' +
        '<label class="ctrl-label">Bentuk Bawah Vest</label>' +
        '<div class="seg-row">' + silBtns + '</div>' +
        '</div>' +
        renderColorControl('Warna Dasar Badan', 'baseColor', vest.baseColor, false) +
        renderColorControl('Warna Kerah Luar', 'collarOuterColor', vest.collarOuterColor, false) +
        renderColorControl('Warna Lapisan Dalam', 'collarInnerColor', vest.collarInnerColor, false) +
        renderColorControl('Warna List Tepi & Lengan', 'bindingColor', vest.bindingColor, false) +
        renderColorControl('Warna Pita Resleting', 'zipperColor', vest.zipperColor, false) +
        renderColorControl('Warna Gigi Resleting', 'zipperTeethColor', vest.zipperTeethColor || '#D4D4D8', false) +
        renderColorControl('Warna Tarikan / Kancing', 'zipperPullColor', vest.zipperPullColor, false) +
        '<div class="info-banner" style="margin-top:8px;">Klik elemen apa saja di kanvas untuk langsung ganti warna, lengkungan (curve), rotasi, atau hapus.</div>' +
        '</div>' +
        '<div class="panel-section">' +
        '<h3 class="panel-title">Komponen Struktur Vest</h3>' +
        '<div class="sub-box">' +
        '<label class="toggle-row" style="margin-bottom:6px;"><input type="checkbox" id="chk-show-collar"' + (vest.showCollar !== false ? ' checked' : '') + '/> <span>Tampilkan Kerah Vest</span></label>' +
        '<label class="toggle-row" style="margin-bottom:6px;"><input type="checkbox" id="chk-show-closure"' + (vest.showClosure !== false ? ' checked' : '') + '/> <span>Tampilkan Resleting / Placket</span></label>' +
        '<label class="toggle-row" style="margin-bottom:6px;"><input type="checkbox" id="chk-show-binding"' + (vest.showBinding !== false ? ' checked' : '') + '/> <span>Tampilkan List Tepi Lengan & Bawah</span></label>' +
        '<label class="toggle-row"><input type="checkbox" id="chk-center-binding"' + (vest.centerBinding ? ' checked' : '') + '/> <span>List Tepi Sepanjang Resleting</span></label>' +
        '</div>' +
        '<button type="button" class="btn-danger-outline" id="btn-clear-all-elements">🗑 Hapus Semua Elemen di Vest</button>' +
        '</div>' +
        '<div class="panel-section">' +
        '<h3 class="panel-title">Model Kerah & Penutup</h3>' +
        '<div class="pill-grid">' + collarBtns + '</div>' +
        '<div class="ctrl-row" style="margin-top:10px;">' +
        '<label class="ctrl-label">Penutup Tengah Depan</label>' +
        '<div class="seg-row">' +
        '<button type="button" class="seg-btn' + (vest.closureType === 'zipper' ? ' active' : '') + '" data-closure="zipper">Resleting</button>' +
        '<button type="button" class="seg-btn' + (vest.closureType === 'placket' ? ' active' : '') + '" data-closure="placket">Placket Kancing</button>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '<div class="panel-section">' +
        '<h3 class="panel-title">Tekstur Bahan Kain</h3>' +
        '<div class="fabric-list">' + fabricCards + '</div>' +
        '</div>';
    } else if (activeLeftTab === 'palettes') {
      var cats = NS.PALETTE_CATEGORIES || [];
      var pals = NS.COLOR_PALETTES || [];
      var pats = NS.PATTERN_LAYOUTS || [];
      var catChips = cats.map(function (c) {
        return (
          '<button type="button" class="filter-chip' + (activePaletteCategory === c.id ? ' active' : '') + '" data-pal-cat="' + esc(c.id) + '">' +
          esc(c.label) +
          '</button>'
        );
      }).join('');

      var filtered = pals.filter(function (p) {
        if (activePaletteCategory === 'all') return true;
        if (activePaletteCategory === 'top5') return !!p.top5;
        return p.category === activePaletteCategory;
      });

      var patternBtns = pats.map(function (pt) {
        return (
          '<button type="button" class="tpl-card' + (activePatternId === pt.id ? ' active-pat' : '') + '" data-apply-pattern="' + esc(pt.id) + '">' +
          '<strong>' + esc(pt.name) + '</strong>' +
          '<span>' + esc(pt.desc) + '</span>' +
          '</button>'
        );
      }).join('');

      var palCards = filtered.map(function (p) {
        var c1 = swapPaletteColors ? p.secondary : p.base;
        var c2 = swapPaletteColors ? p.base : p.secondary;
        return (
          '<button type="button" class="palette-card' + (activePaletteId === p.id ? ' active' : '') + '" data-apply-palette="' + esc(p.id) + '">' +
          '<div class="palette-swatches">' +
          '<span style="background:' + c1 + ';" title="60% Utama: ' + c1 + '"></span>' +
          '<span style="background:' + c2 + ';" title="30% Panel: ' + c2 + '"></span>' +
          '<span style="background:' + p.accent + ';" title="10% Aksen: ' + p.accent + '"></span>' +
          '<span style="background:' + p.trim + ';" title="List/Border: ' + p.trim + '"></span>' +
          '</div>' +
          '<div class="palette-name">' + esc((p.num ? p.num + '. ' : '') + p.name) + (p.top5 ? ' <span class="top5-badge">TOP 5</span>' : '') + (p.franchise ? ' <span class="top5-badge" style="background:#e0e7ff;color:#3730a3;">' + esc(p.franchise) + '</span>' : '') + '</div>' +
          '<div class="palette-hex-row">' +
          '<span data-copy-hex="' + esc(c1) + '" title="Klik untuk Copy HEX" style="cursor:copy;">' + esc(c1) + '</span> • ' +
          '<span data-copy-hex="' + esc(c2) + '" title="Klik untuk Copy HEX" style="cursor:copy;">' + esc(c2) + '</span> • ' +
          '<span data-copy-hex="' + esc(p.accent) + '" title="Klik untuk Copy HEX" style="cursor:copy;">' + esc(p.accent) + '</span>' +
          '</div>' +
          '<div class="palette-vibe">' + esc(p.vibe) + '</div>' +
          '</button>'
        );
      }).join('');

      drawer.innerHTML =
        '<div class="panel-section">' +
        '<h3 class="panel-title">1 Palet → Pilih Pola Vest (6 Pola)</h3>' +
        '<div class="tpl-list">' + patternBtns + '</div>' +
        '</div>' +
        '<div class="panel-section">' +
        '<h3 class="panel-title">30+ Palet Warna KKN (Aturan 60/30/10)</h3>' +
        '<div class="sub-box">' +
        '<label class="toggle-row"><input type="checkbox" id="chk-swap-palette"' + (swapPaletteColors ? ' checked' : '') + '/> <span>Tukar Warna Utama (60%) ↔ Panel (30%)</span></label>' +
        '</div>' +
        '<div class="palette-filter-row">' + catChips + '</div>' +
        '<div class="palette-list">' + palCards + '</div>' +
        '</div>';
    } else if (activeLeftTab === 'shapes') {
      var sideShp = activeSideForInsert() === 'back' ? 'Belakang' : 'Depan';
      var cat = NS.SHAPE_CATALOG || { basic: [], panels: [], motifs: [] };
      var renderShapeGrid = function (groupKey, list, badgeText) {
        return list.map(function (s, idx) {
          return (
            '<button type="button" class="shape-btn" data-add-shape-group="' + groupKey + '" data-add-shape-idx="' + idx + '">' +
            '<strong>' + esc(s.label) + '</strong>' +
            '<span>' + badgeText + ' • Tarik bebas</span>' +
            '</button>'
          );
        }).join('');
      };

      drawer.innerHTML =
        '<div class="panel-section">' +
        '<div class="info-banner">Tambahkan bentuk atau pola ke sisi <strong>' + sideShp + '</strong>. Semua bentuk otomatis terpotong rapi di siluet vest & bebas ditarik ukurannya!</div>' +
        '</div>' +
        '<div class="panel-section">' +
        '<h3 class="panel-title">Bentuk Dasar Bebas (Canva Shapes)</h3>' +
        '<div class="shape-grid">' + renderShapeGrid('basic', cat.basic || [], 'Bentuk') + '</div>' +
        '</div>' +
        '<div class="panel-section">' +
        '<h3 class="panel-title">Pola Potongan Vest (Cut & Sew)</h3>' +
        '<div class="shape-grid">' + renderShapeGrid('panels', cat.panels || [], 'Panel Vest') + '</div>' +
        '</div>' +
        '<div class="panel-section">' +
        '<h3 class="panel-title">Motif Pola Kain</h3>' +
        '<div class="shape-grid">' + renderShapeGrid('motifs', cat.motifs || [], 'Motif') + '</div>' +
        '</div>';
    } else if (activeLeftTab === 'components') {
      var sideLabel = activeSideForInsert() === 'back' ? 'Belakang' : 'Depan';
      var pocketItems = NS.COMPONENT_CATALOG.pockets.map(function (p, i) {
        return (
          '<button type="button" class="comp-btn" data-add-pocket="' + i + '">' +
          '<span class="comp-badge">Saku</span>' +
          '<span class="comp-name">' + esc(p.label) + '</span>' +
          '</button>'
        );
      }).join('');

      var patchItems = NS.COMPONENT_CATALOG.patches.map(function (p, i) {
        return (
          '<button type="button" class="comp-btn" data-add-patch="' + i + '">' +
          '<span class="comp-badge patch">Patch</span>' +
          '<span class="comp-name">' + esc(p.label) + '</span>' +
          '</button>'
        );
      }).join('');

      var stripeItems = NS.COMPONENT_CATALOG.stripes.map(function (p, i) {
        return (
          '<button type="button" class="comp-btn" data-add-stripe="' + i + '">' +
          '<span class="comp-badge stripe">Garis</span>' +
          '<span class="comp-name">' + esc(p.label) + '</span>' +
          '</button>'
        );
      }).join('');

      drawer.innerHTML =
        '<div class="panel-section">' +
        '<div class="info-banner">Klik item di bawah untuk menambahkan ke sisi <strong>' + sideLabel + '</strong> (bisa digeser, resize, dan ganti warna).</div>' +
        '</div>' +
        '<div class="panel-section">' +
        '<h3 class="panel-title">Model Saku Lapangan</h3>' +
        '<div class="comp-grid">' + pocketItems + '</div>' +
        '</div>' +
        '<div class="panel-section">' +
        '<h3 class="panel-title">Velcro, Patch & Ornamen</h3>' +
        '<div class="comp-grid">' + patchItems + '</div>' +
        '</div>' +
        '<div class="panel-section">' +
        '<h3 class="panel-title">Garis Dekoratif & List</h3>' +
        '<div class="comp-grid">' + stripeItems + '</div>' +
        '</div>';
    } else if (activeLeftTab === 'uploads') {
      var presetsHtml = (NS.LOGO_PRESETS || []).map(function (pr) {
        var isDarkPrev = !!(pr.darkPreview || pr.id.indexOf('putih') !== -1);
        return (
          '<button type="button" class="preset-logo-card' + (isDarkPrev ? ' dark-preview' : '') + '" data-preset-logo="' + esc(pr.id) + '" title="' + esc(pr.name) + '">' +
          '<img src="' + pr.dataUri + '" alt="' + esc(pr.name) + '"/>' +
          '<span>' + esc(pr.name) + '</span>' +
          '</button>'
        );
      }).join('');

      var customHtml = '';
      if (customUploads.length) {
        customHtml =
          '<div class="panel-section"><h3 class="panel-title">Hasil Upload Anda</h3><div class="preset-logo-grid">' +
          customUploads.map(function (u, idx) {
            return (
              '<button type="button" class="preset-logo-card" data-custom-upload="' + idx + '">' +
              '<img src="' + u.src + '" alt="' + esc(u.name) + '"/>' +
              '<span>' + esc(u.name) + '</span>' +
              '</button>'
            );
          }).join('') +
          '</div></div>';
      }

      drawer.innerHTML =
        '<div class="panel-section">' +
        '<h3 class="panel-title">Upload Logo & Gambar (PNG, JPG, SVG)</h3>' +
        '<div class="upload-btn-stack">' +
        '<button type="button" class="upload-cat-btn" data-upload-cat="logo_kkn"><strong>+ Upload Logo KKN</strong><span>PNG transparan / JPG / SVG</span></button>' +
        '<button type="button" class="upload-cat-btn" data-upload-cat="logo_univ"><strong>+ Upload Logo Universitas</strong><span>Logo kampus (UMP, dll.)</span></button>' +
        '<button type="button" class="upload-cat-btn" data-upload-cat="logo_desa"><strong>+ Upload Logo Desa / Pemda</strong><span>Lambang kabupaten/desa</span></button>' +
        '<button type="button" class="upload-cat-btn" data-upload-cat="image_extra"><strong>+ Upload Ilustrasi / Badge</strong><span>Gambar bebas tambahan</span></button>' +
        '</div>' +
        '</div>' +
        customHtml +
        '<div class="panel-section">' +
        '<h3 class="panel-title">Galeri Logo Siap Pakai</h3>' +
        '<div class="preset-logo-grid">' + presetsHtml + '</div>' +
        '</div>';
    } else if (activeLeftTab === 'text') {
      var typoCards = (NS.TYPO_PRESETS || []).map(function (tp) {
        var isLight = tp.id.indexOf('_light') !== -1;
        return (
          '<button type="button" class="preset-logo-card' + (isLight ? ' dark-preview' : '') + '" data-typo-preset="' + esc(tp.id) + '" title="' + esc(tp.name) + '">' +
          '<img src="' + tp.dataUri + '" alt="' + esc(tp.name) + '" style="width:100%;height:54px;object-fit:contain;"/>' +
          '<span>' + esc(tp.name) + '</span>' +
          '</button>'
        );
      }).join('');

      var fontSamples = NS.FONT_OPTIONS.slice(5, 13).map(function (f) {
        return (
          '<button type="button" class="font-preview-card" data-add-font="' + esc(f.id) + '">' +
          '<span class="fp-sample" style="font-family:' + f.stack + ';">Tanahbaya</span>' +
          '<span class="fp-meta">' + esc(f.label) + '</span>' +
          '</button>'
        );
      }).join('');

      var allCallig = NS.CALLIGRAPHY_LETTERS || NS.CALLIGRAPHY_T_PRESETS || [];
      var filteredCallig = activeCalligFilter === 'all'
        ? allCallig
        : allCallig.filter(function (c) { return c.letter === activeCalligFilter; });

      var calligFilterBtns = ['all', 'T', 'a', 'n', 'h', 'b', 'y'].map(function (ch) {
        var lbl = ch === 'all' ? 'Semua (' + allCallig.length + ')' : ch;
        return '<button type="button" class="cat-pill' + (activeCalligFilter === ch ? ' active' : '') + '" data-callig-filter="' + ch + '">' + lbl + '</button>';
      }).join('');

      var calligTCards = filteredCallig.map(function (ct) {
        var previewSvg =
          '<svg viewBox="0 0 160 160" style="width:100%;height:56px;display:block;">' +
          '<path d="' + ct.d + '" fill="none" stroke="#18181B" stroke-width="' + (ct.defaultThickness || 5) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
          (ct.stemD ? '<path d="' + ct.stemD + '" fill="none" stroke="#18181B" stroke-width="' + ((ct.defaultThickness || 5) * 1.35).toFixed(1) + '" stroke-linecap="round" stroke-linejoin="round"/>' : '') +
          '</svg>';
        return (
          '<button type="button" class="preset-logo-card" data-add-callig-t="' + esc(ct.variant) + '" title="' + esc(ct.desc) + '">' +
          previewSvg +
          '<span>' + esc(ct.label) + '</span>' +
          '</button>'
        );
      }).join('');

      drawer.innerHTML =
        '<div class="panel-section">' +
        '<h3 class="panel-title">Huruf Kaligrafi Sketsa (T, a, n, h, b, y)</h3>' +
        '<div class="info-banner" style="margin-bottom:8px;">Klik huruf di bawah untuk ditempel ke vest — bebas disusun jadi <strong>Tanahbaya</strong>, digeser, diubah ukuran, putar, warna, & ketebalan garis.</div>' +
        '<div class="cat-filter-row" style="margin-bottom:8px;">' + calligFilterBtns + '</div>' +
        '<div class="preset-logo-grid">' + calligTCards + '</div>' +
        '</div>' +
        '<div class="panel-section">' +
        '<h3 class="panel-title">Layout Tipografi Kosongan (Custom Bebas!)</h3>' +
        '<div class="info-banner" style="margin-bottom:8px;">Klik salah satu layout di bawah untuk menempelkan susunan teks terpisah yang <strong>bebas kamu ganti kata, font, warna, ukuran, & curve-nya</strong>.</div>' +
        '<div class="tpl-list">' +
        '<button type="button" class="tpl-card" data-typo-layout="layout_groovy"><strong>Layout 1: Gaya Groovy Retro (Kosongan)</strong><span>KKN DESA + Nama Desa + 2026 + Kampus (4 elemen editable)</span></button>' +
        '<button type="button" class="tpl-card" data-typo-layout="layout_editorial"><strong>Layout 2: Gaya Editorial + Garis (Kosongan)</strong><span>Desa + Garis Lengkung + Nama Desa + Lokasi (editable)</span></button>' +
        '<button type="button" class="tpl-card" data-typo-layout="layout_episode"><strong>Layout 3: Gaya Episode Swash Miring (Kosongan)</strong><span>Episode + Nama Desa miring -5° + Periode (editable)</span></button>' +
        '<button type="button" class="tpl-card" data-typo-layout="layout_artnouveau"><strong>Layout 4: Gaya Art Nouveau Megah (Kosongan)</strong><span>DESA + NAMA DESA + Garis Lengkung + Subjudul (editable)</span></button>' +
        '</div>' +
        '</div>' +
        '<div class="panel-section">' +
        '<h3 class="panel-title">Karya Tipografi "Desa Tanahbaya" (Siap Tempel)</h3>' +
        '<div class="preset-logo-grid">' + typoCards + '</div>' +
        '</div>' +
        '<div class="panel-section">' +
        '<h3 class="panel-title">Tambah Teks Cepat (Bisa Diedit & Curve)</h3>' +
        '<div class="text-preset-stack">' +
        '<button type="button" class="btn-primary-full" data-add-text-preset="free">+ Tambah Teks Bebas</button>' +
        '<button type="button" class="text-preset-btn" data-add-text-preset="desa"><strong>Desa Tanahbaya (Swash Elegan)</strong><span>Desa Tanahbaya</span></button>' +
        '<button type="button" class="text-preset-btn" data-add-text-preset="tanahbaya_art"><strong>DESA TANAHBAYA (Art Nouveau)</strong><span>DESA TANAHBAYA</span></button>' +
        '<button type="button" class="text-preset-btn" data-add-text-preset="tanahbaya_groovy"><strong>Tanahbaya (Groovy Retro)</strong><span>Tanahbaya</span></button>' +
        '<button type="button" class="text-preset-btn" data-add-text-preset="kkn"><strong>Judul KKN</strong><span>KKN UMP 2026</span></button>' +
        '<button type="button" class="text-preset-btn" data-add-text-preset="univ"><strong>Nama Universitas</strong><span>UNIVERSITAS MUHAMMADIYAH PURWOKERTO</span></button>' +
        '<button type="button" class="text-preset-btn" data-add-text-preset="anggota"><strong>Nama & Jabatan Anggota</strong><span>BUDI SANTOSO\nTIM INFORMATIKA</span></button>' +
        '</div>' +
        '</div>' +
        '<div class="panel-section">' +
        '<h3 class="panel-title">Inspirasi Font Referensi (Klik untuk Pakai)</h3>' +
        '<div class="font-preview-list">' + fontSamples + '</div>' +
        '</div>';
    }
  }

  // ================= RIGHT INSPECTOR & LAYERS =================
  function renderRightPanel() {
    var body = $('#right-panel-body');
    if (!body) return;
    var state = Store.getState();
    var sel = Store.getSelectedObject();

    // Update right tab header active class
    $all('.right-tab-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-right-tab') === activeRightTab);
    });

    if (activeRightTab === 'layers') {
      renderLayersTab(body, state, sel);
      return;
    }

    if (!sel) {
      body.innerHTML =
        '<div class="empty-inspector">' +
        '<div class="empty-icon">✦</div>' +
        '<h4>Belum Ada Elemen Dipilih</h4>' +
        '<p>Klik langsung <strong>saku, teks, patch, garis, atau logo</strong> di kanvas untuk memindah, mengubah ukuran, memutar, atau mengganti warnanya.</p>' +
        '<div class="shortcut-list">' +
        '<div><kbd>Drag</kbd> Geser elemen (auto-snap)</div>' +
        '<div><kbd>Handle Putih</kbd> Perbesar / Perkecil</div>' +
        '<div><kbd>Handle Bulat Atas</kbd> Putar objek</div>' +
        '<div><kbd>Ctrl+Z / Y</kbd> Undo / Redo</div>' +
        '<div><kbd>Ctrl+D</kbd> Duplikat objek</div>' +
        '<div><kbd>Del</kbd> Hapus elemen terpilih</div>' +
        '</div>' +
        '</div>';
      return;
    }

    var p = sel.props || {};
    var typeSpecificHtml = '';

    if (sel.type === 'shape') {
      var shapeCat = NS.SHAPE_CATALOG || { basic: [], panels: [], motifs: [] };
      var allShapeItems = [].concat(shapeCat.basic || [], shapeCat.panels || [], shapeCat.motifs || []);
      var seenVar = {};
      var shapeOpts = allShapeItems.filter(function (item) {
        if (seenVar[item.variant]) return false;
        seenVar[item.variant] = true;
        return true;
      }).map(function (v) {
        return '<option value="' + v.variant + '"' + (p.variant === v.variant ? ' selected' : '') + '>' + esc(v.label) + '</option>';
      }).join('');
      var showRadius = !p.variant || p.variant === 'rect' || p.variant === 'rounded_rect' || p.variant.indexOf('motif_') === 0;
      var showPatCol = p.variant && p.variant.indexOf('motif_') === 0;
      typeSpecificHtml =
        '<div class="panel-section">' +
        '<h3 class="panel-title">Pengaturan Bentuk & Pola</h3>' +
        '<div class="ctrl-row"><label class="ctrl-label">Bentuk / Pola</label>' +
        '<select id="prop-shape-variant" class="select-input">' + shapeOpts + '</select></div>' +
        renderColorControl('Warna Isi Bentuk', 'fillColor', p.fillColor || '#EFE6D5', true) +
        (showPatCol ? renderColorControl('Warna Garis/Titik Motif', 'patternColor', p.patternColor || '#3A0E16', true) : '') +
        renderColorControl('Warna Garis Tepi (Border)', 'strokeColor', p.strokeColor || '#18181B', true) +
        '<div class="ctrl-row"><label class="ctrl-label">Tebal Garis Tepi (' + (Number(p.strokeWidth) || 0) + 'px)</label>' +
        '<input type="range" min="0" max="12" value="' + (Number(p.strokeWidth) || 0) + '" id="prop-shape-stroke-w" class="range-input"/></div>' +
        (showRadius
          ? '<div class="ctrl-row"><label class="ctrl-label">Lengkung Sudut (' + (Number(p.borderRadius) || 0) + 'px)</label>' +
            '<input type="range" min="0" max="80" value="' + (Number(p.borderRadius) || 0) + '" id="prop-shape-radius" class="range-input"/></div>'
          : '') +
        '<div class="action-icon-row" style="margin-top:6px;">' +
        '<button type="button" class="act-btn" id="btn-shape-flip-x">⇄ Flip H</button>' +
        '<button type="button" class="act-btn" id="btn-shape-flip-y">⇅ Flip V</button>' +
        '<button type="button" class="act-btn" id="btn-shape-full-w">↔ Lebar Penuh Vest</button>' +
        '</div>' +
        '</div>';
    } else if (sel.type === 'pocket') {
      var pVars = NS.COMPONENT_CATALOG.pockets.map(function (v) {
        return '<option value="' + v.variant + '"' + (p.variant === v.variant ? ' selected' : '') + '>' + esc(v.label) + '</option>';
      }).join('');
      typeSpecificHtml =
        '<div class="panel-section">' +
        '<h3 class="panel-title">Pengaturan Saku</h3>' +
        '<div class="ctrl-row"><label class="ctrl-label">Model Saku</label>' +
        '<select id="prop-pocket-variant" class="select-input">' + pVars + '</select></div>' +
        renderColorControl('Warna Badan Saku', 'fillColor', p.fillColor || '#EFE6D5', true) +
        renderColorControl('Warna Tutup / Flap', 'flapColor', p.flapColor || '#E3D7C1', true) +
        renderColorControl('Warna Garis / Jahitan', 'strokeColor', p.strokeColor || '#27272A', true) +
        renderColorControl('Warna Aksen / Tab', 'accentColor', p.accentColor || '#71717A', true) +
        '<label class="toggle-row"><input type="checkbox" id="prop-pocket-stitch"' + (p.stitching !== false ? ' checked' : '') + '/> <span>Tampilkan Detail Jahitan</span></label>' +
        '</div>';
    } else if (sel.type === 'patch') {
      var patVars = NS.COMPONENT_CATALOG.patches.map(function (v) {
        return '<option value="' + v.variant + '"' + (p.variant === v.variant ? ' selected' : '') + '>' + esc(v.label) + '</option>';
      }).join('');
      typeSpecificHtml =
        '<div class="panel-section">' +
        '<h3 class="panel-title">Pengaturan Patch / Velcro</h3>' +
        '<div class="ctrl-row"><label class="ctrl-label">Jenis Patch</label>' +
        '<select id="prop-patch-variant" class="select-input">' + patVars + '</select></div>' +
        '<div class="ctrl-row"><label class="ctrl-label">Teks pada Patch (Opsional)</label>' +
        '<input type="text" id="prop-patch-label" class="text-input" value="' + esc(p.label || '') + '" placeholder="Mis: NAMA ANGGOTA"/></div>' +
        renderColorControl('Warna Dasar Patch', 'fillColor', p.fillColor || '#18181B', true) +
        renderColorControl('Warna Border', 'strokeColor', p.strokeColor || '#EFE6D5', true) +
        renderColorControl('Warna Tulisan', 'textColor', p.textColor || '#FFFFFF', true) +
        '</div>';
    } else if (sel.type === 'stripe') {
      var sVars = NS.COMPONENT_CATALOG.stripes.map(function (v) {
        return '<option value="' + v.variant + '"' + (p.variant === v.variant ? ' selected' : '') + '>' + esc(v.label) + '</option>';
      }).join('');
      typeSpecificHtml =
        '<div class="panel-section">' +
        '<h3 class="panel-title">Pengaturan Garis Dekoratif</h3>' +
        '<div class="ctrl-row"><label class="ctrl-label">Jenis Garis</label>' +
        '<select id="prop-stripe-variant" class="select-input">' + sVars + '</select></div>' +
        renderColorControl('Warna Utama', 'color', p.color || '#C7B89E', true) +
        renderColorControl('Warna Kedua / Reflektif', 'secondaryColor', p.secondaryColor || '#FFFFFF', true) +
        renderColorControl('Warna Garis Tepi', 'strokeColor', p.strokeColor || '#27272A', true) +
        '</div>';
    } else if (sel.type === 'text') {
      var fOpts = NS.FONT_OPTIONS.map(function (f) {
        return '<option value="' + esc(f.id) + '"' + (p.fontFamily === f.id ? ' selected' : '') + '>' + esc(f.label) + '</option>';
      }).join('');
      typeSpecificHtml =
        '<div class="panel-section">' +
        '<h3 class="panel-title">Teks & Tipografi</h3>' +
        '<div class="ctrl-row"><label class="ctrl-label">Isi Tulisan (Enter untuk baris baru)</label>' +
        '<textarea id="prop-text-content" class="textarea-input" rows="3">' + esc(p.text || '') + '</textarea></div>' +
        '<div class="ctrl-row"><label class="ctrl-label">Jenis Font</label>' +
        '<select id="prop-text-font" class="select-input">' + fOpts + '</select></div>' +
        '<div class="two-col">' +
        '<div class="ctrl-row"><label class="ctrl-label">Ukuran (' + (p.fontSize || 24) + 'px)</label>' +
        '<input type="number" min="8" max="120" id="prop-text-size" class="num-input" value="' + (p.fontSize || 24) + '"/></div>' +
        '<div class="ctrl-row"><label class="ctrl-label">Ketebalan</label>' +
        '<select id="prop-text-weight" class="select-input">' +
        ['400', '500', '600', '700', '800'].map(function (w) {
          return '<option value="' + w + '"' + (String(p.fontWeight) === w ? ' selected' : '') + '>' + (w === '400' ? 'Regular (400)' : w === '700' ? 'Bold (700)' : w === '800' ? 'Extra Bold (800)' : w) + '</option>';
        }).join('') +
        '</select></div>' +
        '</div>' +
        '<div class="ctrl-row"><label class="ctrl-label">Alignment & Gaya</label>' +
        '<div class="seg-row">' +
        '<button type="button" class="seg-btn' + (p.align === 'left' ? ' active' : '') + '" data-text-align="left">Kiri</button>' +
        '<button type="button" class="seg-btn' + (p.align === 'center' || !p.align ? ' active' : '') + '" data-text-align="center">Tengah</button>' +
        '<button type="button" class="seg-btn' + (p.align === 'right' ? ' active' : '') + '" data-text-align="right">Kanan</button>' +
        '<button type="button" class="seg-btn' + (p.fontStyle === 'italic' ? ' active' : '') + '" id="btn-text-italic"><em>I</em></button>' +
        '</div></div>' +
        '<div class="ctrl-row"><label class="ctrl-label">Spasi Huruf (' + (p.letterSpacing || 0) + ')</label>' +
        '<input type="range" min="-2" max="12" step="0.5" value="' + (p.letterSpacing || 0) + '" id="prop-text-spacing" class="range-input"/></div>' +
        renderColorControl('Warna Tulisan', 'color', p.color || '#18181B', true) +
        '</div>';
    } else if (sel.type === 'image') {
      typeSpecificHtml =
        '<div class="panel-section">' +
        '<h3 class="panel-title">Pengaturan Logo / Gambar</h3>' +
        '<div class="ctrl-row"><label class="ctrl-label">Mode Proporsi</label>' +
        '<div class="seg-row">' +
        '<button type="button" class="seg-btn' + (p.fit !== 'cover' ? ' active' : '') + '" data-img-fit="contain">Utuh (Contain)</button>' +
        '<button type="button" class="seg-btn' + (p.fit === 'cover' ? ' active' : '') + '" data-img-fit="cover">Penuh (Cover)</button>' +
        '</div></div>' +
        '<button type="button" class="btn-outline-full" id="btn-replace-img">Ganti Gambar (PNG/JPG/SVG)</button>' +
        '</div>';
    }

    var styleClip = Store.getCopiedStyle ? Store.getCopiedStyle() : null;
    var styleBannerHtml = styleClip
      ? '<div class="info-banner" style="margin-top:8px;display:flex;align-items:center;justify-content:space-between;gap:6px;">' +
        '<span>🖌️ Gaya tersalin: <strong>' + esc(styleClip.sourceName) + '</strong></span>' +
        '<button type="button" class="mini-btn" id="btn-clear-style-clip" title="Hapus gaya tersalin">✕</button>' +
        '</div>'
      : '';

    body.innerHTML =
      '<div class="panel-section">' +
      '<div class="obj-header-row">' +
      '<input type="text" id="prop-obj-name" class="obj-name-input" value="' + esc(sel.name) + '"/>' +
      '<span class="type-chip">' + esc(sel.type.toUpperCase()) + '</span>' +
      '</div>' +
      '<div class="action-icon-row">' +
      '<button type="button" class="act-btn" id="btn-copy-style" title="Salin Gaya Elemen (Ctrl+Alt+C)">🖌️ Salin Gaya</button>' +
      '<button type="button" class="act-btn' + (styleClip ? ' active' : '') + '" id="btn-paste-style"' + (styleClip ? '' : ' disabled') + ' title="Tempel Gaya ke Elemen Ini (Ctrl+Alt+V)">✨ Tempel Gaya</button>' +
      '<button type="button" class="act-btn" data-layer-act="up" title="Majukan 1 Layer">↑ Maju</button>' +
      '<button type="button" class="act-btn" data-layer-act="down" title="Mundurkan 1 Layer">↓ Mundur</button>' +
      '<button type="button" class="act-btn" id="btn-center-x" title="Ratakan Tengah Horizontal">⇔ Tengah</button>' +
      '<button type="button" class="act-btn" id="btn-dup-obj" title="Duplikat (Ctrl+D)">⧉ Duplikat</button>' +
      '<button type="button" class="act-btn' + (sel.locked ? ' danger-active' : '') + '" id="btn-lock-obj" title="Kunci / Buka">' + (sel.locked ? '🔒 Terkunci' : '🔓 Kunci') + '</button>' +
      '<button type="button" class="act-btn danger" id="btn-del-obj" title="Hapus (Delete)">🗑 Hapus</button>' +
      '</div>' +
      styleBannerHtml +
      '<div class="ctrl-row" style="margin-top:8px;"><label class="ctrl-label">Sisi Penempatan</label>' +
      '<div class="seg-row">' +
      '<button type="button" class="seg-btn' + (sel.side === 'front' ? ' active' : '') + '" data-obj-side="front">Depan</button>' +
      '<button type="button" class="seg-btn' + (sel.side === 'back' ? ' active' : '') + '" data-obj-side="back">Belakang</button>' +
      '</div></div>' +
      '</div>' +
      typeSpecificHtml +
      '<div class="panel-section">' +
      '<h3 class="panel-title">Posisi, Ukuran, Rotasi & Opacity</h3>' +
      '<div class="four-col">' +
      '<div class="ctrl-row"><label class="ctrl-label">X</label><input type="number" id="prop-x" class="num-input" value="' + Math.round(sel.x) + '"/></div>' +
      '<div class="ctrl-row"><label class="ctrl-label">Y</label><input type="number" id="prop-y" class="num-input" value="' + Math.round(sel.y) + '"/></div>' +
      '<div class="ctrl-row"><label class="ctrl-label">W</label><input type="number" min="6" id="prop-w" class="num-input" value="' + Math.round(sel.w) + '"/></div>' +
      '<div class="ctrl-row"><label class="ctrl-label">H</label><input type="number" min="4" id="prop-h" class="num-input" value="' + Math.round(sel.h) + '"/></div>' +
      '</div>' +
      '<div class="ctrl-row"><label class="ctrl-label">Rotasi (' + Math.round(sel.rotation || 0) + '°)</label>' +
      '<input type="range" min="-180" max="180" value="' + Math.round(sel.rotation || 0) + '" id="prop-rot" class="range-input"/>' +
      '<div class="action-icon-row" style="margin-top:5px;">' +
      '<button type="button" class="act-btn" data-quick-rot="-90">-90°</button>' +
      '<button type="button" class="act-btn" data-quick-rot="-15">-15°</button>' +
      '<button type="button" class="act-btn" data-quick-rot="0">0°</button>' +
      '<button type="button" class="act-btn" data-quick-rot="15">+15°</button>' +
      '<button type="button" class="act-btn" data-quick-rot="90">+90°</button>' +
      '</div></div>' +
      (function () {
        var crvMin = sel.type === 'text' ? -180 : (sel.type === 'stripe' || sel.type === 'shape' ? -140 : 0);
        var crvMax = sel.type === 'text' ? 180 : (sel.type === 'stripe' || sel.type === 'shape' ? 140 : (sel.type === 'image' ? 50 : 60));
        var crvVal = p.curve != null ? Number(p.curve) : 0;
        var crvTitle = sel.type === 'text' ? 'Lengkungan Teks (Curve)' : (sel.type === 'stripe' || sel.type === 'shape' ? 'Lengkungan / Arc (Curve)' : (sel.type === 'image' ? 'Sudut / Lingkaran (%)' : 'Lengkungan Sudut (Curve)'));
        return '<div class="ctrl-row"><label class="ctrl-label">' + crvTitle + ' (' + crvVal + ')</label>' +
          '<input type="range" min="' + crvMin + '" max="' + crvMax + '" value="' + crvVal + '" id="prop-obj-curve" class="range-input"/></div>';
      })() +
      '<div class="ctrl-row"><label class="ctrl-label">Transparansi / Opacity (' + Math.round((sel.opacity == null ? 1 : sel.opacity) * 100) + '%)</label>' +
      '<input type="range" min="10" max="100" value="' + Math.round((sel.opacity == null ? 1 : sel.opacity) * 100) + '" id="prop-opacity" class="range-input"/></div>' +
      '<label class="toggle-row"><input type="checkbox" id="prop-clip-vest"' + (sel.clipToVest ? ' checked' : '') + '/> <span>Potong mengikuti bentuk vest (Clip)</span></label>' +
      '</div>';
  }

  function renderLayersTab(body, state, sel) {
    var objs = state.objects || [];
    if (!objs.length) {
      body.innerHTML = '<div class="empty-inspector"><h4>Belum Ada Layer</h4><p>Tambahkan saku, patch, logo, atau teks dari toolbar sebelah kiri.</p></div>';
      return;
    }
    var listHtml = '';
    for (var i = objs.length - 1; i >= 0; i--) {
      var o = objs[i];
      var isSel = sel && sel.id === o.id;
      listHtml +=
        '<div class="layer-row' + (isSel ? ' active' : '') + '" data-layer-select="' + esc(o.id) + '">' +
        '<button type="button" class="layer-icon-btn" data-layer-vis="' + esc(o.id) + '" title="Tampilkan / Sembunyikan">' + (o.visible === false ? '🚫' : '👁') + '</button>' +
        '<div class="layer-info">' +
        '<div class="layer-name">' + esc(o.name) + '</div>' +
        '<div class="layer-meta">' + esc(o.type) + ' • ' + (o.side === 'back' ? 'Belakang' : 'Depan') + '</div>' +
        '</div>' +
        '<button type="button" class="layer-icon-btn' + (o.locked ? ' locked' : '') + '" data-layer-lock="' + esc(o.id) + '" title="Kunci">' + (o.locked ? '🔒' : '🔓') + '</button>' +
        '<button type="button" class="layer-icon-btn" data-layer-up="' + esc(o.id) + '" title="Naikkan Layer">▲</button>' +
        '<button type="button" class="layer-icon-btn" data-layer-down="' + esc(o.id) + '" title="Turunkan Layer">▼</button>' +
        '<button type="button" class="layer-icon-btn danger" data-layer-del="' + esc(o.id) + '" title="Hapus">✕</button>' +
        '</div>';
    }
    body.innerHTML =
      '<div class="panel-section">' +
      '<h3 class="panel-title">Urutan Layer (Atas = Paling Depan)</h3>' +
      '<div class="layer-list">' + listHtml + '</div>' +
      '</div>';
  }

  // ================= SYNC TOP & BOTTOM BARS =================
  function syncStudioChrome() {
    var state = Store.getState();
    var sel = Store.getSelectedObject();

    var projInp = $('#inp-project-name');
    if (projInp && document.activeElement !== projInp) {
      projInp.value = state.projectName || '';
    }

    var btnUndo = $('#btn-undo');
    var btnRedo = $('#btn-redo');
    if (btnUndo) btnUndo.disabled = !Store.canUndo();
    if (btnRedo) btnRedo.disabled = !Store.canRedo();

    $all('[data-view-mode]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-view-mode') === state.viewMode);
    });

    syncMobileRailHighlight();

    var statusTxt = $('#status-selection');
    if (statusTxt) {
      statusTxt.textContent = sel
        ? 'Dipilih: ' + sel.name + ' (' + Math.round(sel.w) + '×' + Math.round(sel.h) + ')'
        : 'Siap edit • Klik elemen di kanvas atau tambah dari panel kiri';
    }

    var zoomLbl = $('#lbl-zoom');
    if (zoomLbl && canvasEngine) {
      zoomLbl.textContent = Math.round(canvasEngine.zoom * 100) + '%';
    }

    var cmpBadge = $('#cmp-count-badge');
    if (cmpBadge) {
      cmpBadge.textContent = String((Store.getCompareList() || []).length);
    }
    var cmpModal = $('#compare-modal');
    if (cmpModal && cmpModal.classList.contains('open')) {
      renderCompareBoard();
    }
  }

  function renderCompareBoard() {
    var stage = $('#compare-board-stage');
    if (!stage) return;
    var items = Store.getCompareList() || [];
    var layout = ($('#cmp-layout') && $('#cmp-layout').value) || 'row';
    var view = ($('#cmp-view') && $('#cmp-view').value) || 'dual';

    if (!items.length) {
      stage.innerHTML =
        '<div class="compare-empty">' +
        '<h4>Kanvas Pembanding Masih Kosong</h4>' +
        '<p>Selesaikan desain pertama di kanvas utama, klik <strong>+ Pembanding</strong>, lalu lanjut buat desain kedua, ketiga, dst. Semua opsi akan tampil berjejer di sini dan bisa diexport sekaligus.</p>' +
        '<button type="button" class="tb-btn primary" data-cmp-empty-add="1">+ Masukkan Desain Saat Ini Sebagai Opsi 1</button>' +
        '</div>';
      return;
    }

    var cardsHtml = items.map(function (item, idx) {
      var previewSvg = NS.Exporter.buildExportSvg(item.snapshot, { view: view, transparent: false })
        .replace(/^<\?xml[^>]+\?>\s*/i, '');
      var palMeta = Store.extractDesignPaletteMeta
        ? Store.extractDesignPaletteMeta(item.snapshot)
        : { name: 'Warna Custom', franchise: '', colors: [] };
      var swatchesHtml = (palMeta.colors || []).map(function (c) {
        var up = String(c).toUpperCase();
        return (
          '<span class="cmp-swatch-pill" data-cmp-copy-hex="' + esc(up) + '" title="Klik untuk salin ' + esc(up) + '">' +
          '<i style="background:' + esc(up) + ';"></i>' + esc(up) +
          '</span>'
        );
      }).join('');
      return (
        '<div class="compare-card" data-cmp-id="' + esc(item.id) + '">' +
        '<div class="compare-card-head">' +
        '<span class="compare-num">' + (idx + 1) + '</span>' +
        '<input type="text" class="compare-name-inp" data-cmp-rename="' + esc(item.id) + '" value="' + esc(item.label) + '"/>' +
        '<button type="button" class="mini-btn" data-cmp-load="' + esc(item.id) + '" title="Muat kembali ke kanvas utama untuk diedit">✎ Edit</button>' +
        '<button type="button" class="mini-btn" data-cmp-move="left" data-cmp-target="' + esc(item.id) + '" title="Geser ke kiri">←</button>' +
        '<button type="button" class="mini-btn" data-cmp-move="right" data-cmp-target="' + esc(item.id) + '" title="Geser ke kanan">→</button>' +
        '<button type="button" class="mini-btn" data-cmp-del="' + esc(item.id) + '" title="Hapus dari Pembanding" style="color:#dc2626;">✕</button>' +
        '</div>' +
        '<div class="compare-card-preview">' + previewSvg + '</div>' +
        '<div class="compare-card-palette">' +
        '<div class="cmp-pal-name">🎨 <strong>' + esc(palMeta.name) + '</strong>' + (palMeta.franchise ? ' <span class="top5-badge" style="background:#e0e7ff;color:#3730a3;">' + esc(palMeta.franchise) + '</span>' : '') + '</div>' +
        '<div class="cmp-pal-swatches">' + swatchesHtml + '</div>' +
        '</div>' +
        '</div>'
      );
    }).join('');

    stage.innerHTML = '<div class="compare-grid layout-' + esc(layout) + '">' + cardsHtml + '</div>';
  }

  function fullRender() {
    if (canvasEngine) canvasEngine.render();
    renderLeftDrawer();
    renderRightPanel();
    syncStudioChrome();
  }

  // ================= EVENT DELEGATION =================
  function bindStaticControls() {
    // Left Icon Rail (Desktop sidebar + Mobile bottom bar)
    $all('.rail-btn[data-left-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextTab = btn.getAttribute('data-left-tab');
        var drawer = $('#left-drawer');
        var rightPanel = $('#right-panel');
        if (isMobileView()) {
          var alreadyOpen = drawer && drawer.classList.contains('mobile-open') && activeLeftTab === nextTab;
          activeLeftTab = nextTab;
          if (rightPanel) rightPanel.classList.remove('mobile-open');
          if (drawer) {
            drawer.classList.remove('collapsed');
            drawer.classList.toggle('mobile-open', !alreadyOpen);
          }
        } else {
          activeLeftTab = nextTab;
          if (drawer) drawer.classList.remove('collapsed');
        }
        renderLeftDrawer();
        syncStudioChrome();
      });
    });

    // Mobile Bottom-Bar Properties/Layers Sheet Toggle
    var mobilePropsBtn = $('#btn-mobile-props');
    if (mobilePropsBtn) {
      mobilePropsBtn.addEventListener('click', function () {
        var drawer = $('#left-drawer');
        var rightPanel = $('#right-panel');
        if (drawer) drawer.classList.remove('mobile-open');
        if (rightPanel) rightPanel.classList.toggle('mobile-open');
        renderRightPanel();
        syncMobileRailHighlight();
      });
    }

    var closeLeftBtn = $('#btn-close-left-sheet');
    if (closeLeftBtn) {
      closeLeftBtn.addEventListener('click', function () {
        var drawer = $('#left-drawer');
        if (drawer) drawer.classList.remove('mobile-open');
        syncMobileRailHighlight();
      });
    }

    var closeRightBtn = $('#btn-close-right-sheet');
    if (closeRightBtn) {
      closeRightBtn.addEventListener('click', function () {
        var rightPanel = $('#right-panel');
        if (rightPanel) rightPanel.classList.remove('mobile-open');
        syncMobileRailHighlight();
      });
    }

    // Tap empty canvas background on mobile to dismiss open bottom sheet
    var canvasStage = $('#canvas-stage');
    if (canvasStage) {
      canvasStage.addEventListener('pointerdown', function (e) {
        if (!isMobileView()) return;
        if (e.target === canvasStage || (e.target && e.target.hasAttribute && e.target.hasAttribute('data-canvas-bg'))) {
          closeMobileSheets();
        }
      });
    }

    // Right Panel Tabs
    $all('.right-tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeRightTab = btn.getAttribute('data-right-tab');
        renderRightPanel();
      });
    });

    // Top Bar
    $('#inp-project-name').addEventListener('change', function (e) {
      Store.setProjectName(e.target.value.trim() || 'Desain Vest KKN');
    });
    $('#btn-undo').addEventListener('click', function () { Store.undo(); });
    $('#btn-redo').addEventListener('click', function () { Store.redo(); });

    $all('[data-view-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Store.setViewMode(btn.getAttribute('data-view-mode'));
        if (canvasEngine) {
          canvasEngine.fitToViewport();
          syncStudioChrome();
        }
      });
    });

    $('#btn-tpl-blank').addEventListener('click', function () {
      Store.loadTemplate('blank');
      showToast('Template Kosong siap dikustomisasi.');
    });
    $('#btn-tpl-sample').addEventListener('click', function () {
      Store.loadTemplate('sample');
      showToast('Contoh desain vest KKN dimuat.');
    });
    $('#btn-tpl-clean').addEventListener('click', function () {
      Store.loadTemplate('empty_clean');
      showToast('Vest direset polos tanpa elemen.');
    });

    // JSON Save & Load
    $('#btn-save-json').addEventListener('click', function () {
      var fname = NS.Exporter.exportProjectFile(Store.getState());
      showToast('Proyek disimpan: ' + fname);
    });
    $('#btn-open-json').addEventListener('click', function () {
      $('#inp-open-json').click();
    });
    $('#inp-open-json').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          Store.importProjectJson(reader.result);
          showToast('Proyek berhasil dibuka!');
        } catch (err) {
          showToast(err.message || 'Gagal membuka proyek JSON.', true);
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // Hidden Image Upload Input (supports PNG, JPG, SVG)
    $('#inp-upload-image').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var dataUrl = reader.result;
        var cleanName = file.name.replace(/\.[^.]+$/, '');
        if (pendingUploadCategory === 'replace_selected') {
          var sel = Store.getSelectedObject();
          if (sel && sel.type === 'image') {
            Store.updateObject(sel.id, { name: cleanName, props: { src: dataUrl } });
            showToast('Gambar berhasil diganti.');
          }
        } else {
          customUploads.unshift({ name: cleanName, src: dataUrl, category: pendingUploadCategory });
          var labelPrefix =
            pendingUploadCategory === 'logo_kkn' ? 'Logo KKN: ' :
            pendingUploadCategory === 'logo_univ' ? 'Logo Univ: ' :
            pendingUploadCategory === 'logo_desa' ? 'Logo Desa: ' : 'Gambar: ';
          Store.addObject({
            name: labelPrefix + cleanName,
            type: 'image',
            side: activeSideForInsert(),
            x: 230,
            y: 120,
            w: 96,
            h: 96,
            clipToVest: false,
            props: { category: pendingUploadCategory, src: dataUrl, fit: 'contain' }
          });
          showToast('Berhasil menambahkan ' + cleanName);
        }
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    });

    // Bottom Canvas Bar
    $('#chk-grid').addEventListener('change', function (e) {
      canvasEngine.setGrid(e.target.checked);
    });
    $('#chk-snap').addEventListener('change', function (e) {
      canvasEngine.setSnap(e.target.checked);
    });
    $('#btn-zoom-out').addEventListener('click', function () {
      canvasEngine.setZoom(canvasEngine.zoom - 0.15);
      syncStudioChrome();
    });
    $('#btn-zoom-in').addEventListener('click', function () {
      canvasEngine.setZoom(canvasEngine.zoom + 0.15);
      syncStudioChrome();
    });
    $('#btn-zoom-fit').addEventListener('click', function () {
      canvasEngine.fitToViewport();
      syncStudioChrome();
    });

    // Export Modal
    var modal = $('#export-modal');
    $('#btn-open-export').addEventListener('click', function () {
      var st = Store.getState();
      var selView = $('#exp-view');
      if (selView) selView.value = st.viewMode || 'dual';
      modal.classList.add('open');
    });
    $('#btn-close-export').addEventListener('click', function () {
      modal.classList.remove('open');
    });
    modal.addEventListener('click', function (e) {
      if (e.target === modal) modal.classList.remove('open');
    });

    $('#btn-do-export-png').addEventListener('click', function () {
      var view = $('#exp-view').value;
      var transparent = $('#exp-bg').value === 'transparent';
      var scale = Number($('#exp-scale').value) || 2;
      NS.Exporter.exportPng(Store.getState(), { view: view, transparent: transparent, scale: scale }, function (err, info) {
        if (err) {
          showToast('Gagal export PNG: ' + err.message, true);
        } else {
          showToast('PNG ' + info.width + '×' + info.height + 'px berhasil diunduh!');
          modal.classList.remove('open');
        }
      });
    });

    $('#btn-do-export-svg').addEventListener('click', function () {
      var view = $('#exp-view').value;
      var transparent = $('#exp-bg').value === 'transparent';
      NS.Exporter.exportSvg(Store.getState(), { view: view, transparent: transparent });
      showToast('File SVG (Editable) berhasil diunduh!');
      modal.classList.remove('open');
    });

    $('#btn-do-export-json').addEventListener('click', function () {
      var fname = NS.Exporter.exportProjectFile(Store.getState());
      showToast('Proyek tersimpan: ' + fname);
    });

    // Compare Board (Kanvas Pembanding)
    var cmpModal = $('#compare-modal');
    $('#btn-add-compare').addEventListener('click', function () {
      var added = Store.addToCompare();
      showToast('Tersimpan ke Pembanding: ' + added.label);
    });
    $('#btn-open-compare').addEventListener('click', function () {
      cmpModal.classList.add('open');
      renderCompareBoard();
    });
    $('#btn-close-compare').addEventListener('click', function () {
      cmpModal.classList.remove('open');
    });
    cmpModal.addEventListener('click', function (e) {
      if (e.target === cmpModal) cmpModal.classList.remove('open');
    });
    $('#cmp-layout').addEventListener('change', renderCompareBoard);
    $('#cmp-view').addEventListener('change', renderCompareBoard);
    $('#btn-cmp-add-now').addEventListener('click', function () {
      var added = Store.addToCompare();
      renderCompareBoard();
      showToast('Ditambahkan: ' + added.label);
    });
    $('#btn-cmp-clear').addEventListener('click', function () {
      Store.clearCompareList();
      renderCompareBoard();
      showToast('Daftar pembanding dikosongkan.');
    });
    $('#btn-cmp-export-png').addEventListener('click', function () {
      var items = Store.getCompareList();
      if (!items.length) {
        showToast('Tambahkan minimal 1 desain ke Pembanding terlebih dahulu.', true);
        return;
      }
      var opts = {
        title: $('#cmp-board-title').value,
        layout: $('#cmp-layout').value,
        view: $('#cmp-view').value,
        transparent: $('#cmp-bg').value === 'transparent',
        scale: 1.6
      };
      NS.Exporter.exportComparePng(items, opts, function (err, info) {
        if (err) showToast('Gagal export PNG pembanding: ' + err.message, true);
        else showToast('Semua ' + items.length + ' desain diunduh (' + info.width + '×' + info.height + 'px)!');
      });
    });
    $('#btn-cmp-export-svg').addEventListener('click', function () {
      var items = Store.getCompareList();
      if (!items.length) {
        showToast('Tambahkan minimal 1 desain ke Pembanding terlebih dahulu.', true);
        return;
      }
      NS.Exporter.exportCompareSvg(items, {
        title: $('#cmp-board-title').value,
        layout: $('#cmp-layout').value,
        view: $('#cmp-view').value,
        transparent: $('#cmp-bg').value === 'transparent'
      });
      showToast('File SVG gabungan (' + items.length + ' desain) berhasil diunduh!');
    });

    var cmpStage = $('#compare-board-stage');
    cmpStage.addEventListener('click', function (e) {
      var copyPill = e.target.closest('[data-cmp-copy-hex]');
      if (copyPill) {
        var hx = copyPill.getAttribute('data-cmp-copy-hex');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(hx).catch(function () {});
        }
        showToast('Kode HEX ' + hx + ' disalin!');
        return;
      }
      if (e.target.closest('[data-cmp-empty-add]')) {
        Store.addToCompare();
        renderCompareBoard();
        return;
      }
      var loadBtn = e.target.closest('[data-cmp-load]');
      if (loadBtn) {
        Store.loadFromCompare(loadBtn.getAttribute('data-cmp-load'));
        cmpModal.classList.remove('open');
        var activeClip = Store.getCopiedStyle ? Store.getCopiedStyle() : null;
        showToast(activeClip
          ? 'Desain dimuat! Gaya "' + activeClip.sourceName + '" siap ditempel (✨ Tempel Gaya).'
          : 'Desain dimuat ke kanvas utama untuk diedit.');
        return;
      }
      var delBtn = e.target.closest('[data-cmp-del]');
      if (delBtn) {
        Store.removeFromCompare(delBtn.getAttribute('data-cmp-del'));
        renderCompareBoard();
        return;
      }
      var mvBtn = e.target.closest('[data-cmp-move]');
      if (mvBtn) {
        Store.moveCompareItem(mvBtn.getAttribute('data-cmp-target'), mvBtn.getAttribute('data-cmp-move'));
        renderCompareBoard();
      }
    });
    cmpStage.addEventListener('change', function (e) {
      if (e.target.hasAttribute('data-cmp-rename')) {
        Store.renameCompareItem(e.target.getAttribute('data-cmp-rename'), e.target.value.trim());
      }
    });

    // Responsive Drawer Toggle for Tablet
    $('#btn-toggle-left-drawer').addEventListener('click', function () {
      $('#left-drawer').classList.toggle('collapsed');
    });
  }

  // Event delegation inside Left Drawer
  function bindDrawerEvents() {
    var drawer = $('#left-drawer-content');

    drawer.addEventListener('input', function (e) {
      var t = e.target;
      if (t.hasAttribute('data-vest-color')) {
        Store.setVestProp(t.getAttribute('data-vest-color'), t.value, false);
      } else if (t.id === 'rng-yoke-front') {
        Store.setVestProp('yokeHeight', Number(t.value), false);
      } else if (t.id === 'rng-yoke-back') {
        Store.setVestProp('backYokeHeight', Number(t.value), false);
      }
    });

    drawer.addEventListener('change', function (e) {
      var t = e.target;
      if (t.hasAttribute('data-vest-color')) {
        Store.setVestProp(t.getAttribute('data-vest-color'), t.value, true);
      } else if (t.id === 'chk-show-collar') {
        Store.setVestProp('showCollar', t.checked);
      } else if (t.id === 'chk-show-closure') {
        Store.setVestProp('showClosure', t.checked);
      } else if (t.id === 'chk-show-binding') {
        Store.setVestProp('showBinding', t.checked);
      } else if (t.id === 'chk-center-binding') {
        Store.setVestProp('centerBinding', t.checked);
      } else if (t.id === 'chk-swap-palette') {
        swapPaletteColors = t.checked;
        renderLeftDrawer();
      } else if (t.id === 'chk-yoke-front') {
        Store.setVestProp('yokeEnabled', t.checked);
      } else if (t.id === 'chk-yoke-back') {
        Store.setVestProp('backYokeEnabled', t.checked);
      } else if (t.id === 'rng-yoke-front' || t.id === 'rng-yoke-back') {
        Store.pushHistory();
      }
    });

    drawer.addEventListener('click', function (e) {
      var tplBtn = e.target.closest('[data-load-tpl]');
      if (tplBtn) {
        var tid = tplBtn.getAttribute('data-load-tpl');
        Store.loadTemplate(tid);
        showToast('Template mockup dimuat!');
        return;
      }

      var silBtn = e.target.closest('[data-silhouette]');
      if (silBtn) {
        Store.setVestProp('silhouette', silBtn.getAttribute('data-silhouette'));
        return;
      }

      var sw = e.target.closest('[data-swatch-val]');
      if (sw && sw.hasAttribute('data-vest-color')) {
        Store.setVestProp(sw.getAttribute('data-vest-color'), sw.getAttribute('data-swatch-val'));
        return;
      }

      var colBtn = e.target.closest('[data-collar]');
      if (colBtn) {
        Store.setVestProp('collarStyle', colBtn.getAttribute('data-collar'));
        return;
      }

      var fabBtn = e.target.closest('[data-fabric]');
      if (fabBtn) {
        Store.setVestProp('fabric', fabBtn.getAttribute('data-fabric'));
        return;
      }

      var clsBtn = e.target.closest('[data-closure]');
      if (clsBtn) {
        Store.setVestProp('closureType', clsBtn.getAttribute('data-closure'));
        return;
      }

      if (e.target.closest('#btn-clear-all-elements')) {
        Store.clearAllObjects();
        showToast('Semua elemen di vest telah dihapus. Klik Undo jika ingin mengembalikan.');
        return;
      }

      // Palette Category Filter & Apply Palette
      var palCatBtn = e.target.closest('[data-pal-cat]');
      if (palCatBtn) {
        activePaletteCategory = palCatBtn.getAttribute('data-pal-cat');
        renderLeftDrawer();
        return;
      }

      var patLayoutBtn = e.target.closest('[data-apply-pattern]');
      if (patLayoutBtn) {
        activePatternId = patLayoutBtn.getAttribute('data-apply-pattern');
        var curPal = (NS.COLOR_PALETTES || []).filter(function (x) { return x.id === activePaletteId; })[0] || (NS.COLOR_PALETTES && NS.COLOR_PALETTES[0]);
        Store.applyPatternLayout(activePatternId, curPal, swapPaletteColors);
        showToast('Pola diterapkan dengan palet "' + (curPal ? curPal.name : '') + '"!');
        return;
      }

      var copyHexEl = e.target.closest('[data-copy-hex]');
      if (copyHexEl) {
        e.stopPropagation();
        var hexVal = copyHexEl.getAttribute('data-copy-hex');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(hexVal).catch(function () {});
        }
        showToast('Kode HEX ' + hexVal + ' disalin!');
        return;
      }

      var palCard = e.target.closest('[data-apply-palette]');
      if (palCard) {
        var pid = palCard.getAttribute('data-apply-palette');
        var foundPal = (NS.COLOR_PALETTES || []).filter(function (x) { return x.id === pid; })[0];
        if (foundPal) {
          activePaletteId = foundPal.id;
          Store.applyColorPalette(foundPal, swapPaletteColors);
          showToast('Palet "' + foundPal.name + '" (60/30/10) diterapkan!');
        }
        return;
      }

      // Add Editable Blank Typography Layout (Custom Bebas)
      var typoLayBtn = e.target.closest('[data-typo-layout]');
      if (typoLayBtn) {
        Store.addEditableTypoLayout(typoLayBtn.getAttribute('data-typo-layout'));
        showToast('Layout tipografi kosongan ditambahkan! Klik tiap teks untuk custom sesukamu.');
        return;
      }

      // Add Typo Preset Artwork (Desa Tanahbaya)
      var typoBtn = e.target.closest('[data-typo-preset]');
      if (typoBtn) {
        var tpid = typoBtn.getAttribute('data-typo-preset');
        var tpObj = (NS.TYPO_PRESETS || []).filter(function (x) { return x.id === tpid; })[0];
        if (tpObj) {
          var targetW = 320;
          var targetH = tpObj.w ? Math.round((tpObj.h / tpObj.w) * targetW) : 140;
          Store.addObject({
            name: tpObj.name,
            type: 'image',
            side: Store.getState().viewMode === 'front' ? 'front' : 'back',
            x: Math.round(280 - targetW / 2),
            y: 165,
            w: targetW,
            h: Math.max(60, Math.min(260, targetH)),
            clipToVest: false,
            props: { category: 'typo_preset', src: tpObj.dataUri, fit: 'contain' }
          });
          showToast('Tipografi "' + tpObj.name + '" ditambahkan ke punggung!');
        }
        return;
      }

      // Add Shape / Pattern
      var shpBtn = e.target.closest('[data-add-shape-idx]');
      if (shpBtn) {
        var gKey = shpBtn.getAttribute('data-add-shape-group');
        var sIdx = Number(shpBtn.getAttribute('data-add-shape-idx'));
        var sList = (NS.SHAPE_CATALOG && NS.SHAPE_CATALOG[gKey]) || [];
        var sItem = sList[sIdx];
        if (sItem) {
          var stVest = Store.getState().vest;
          var defFill = stVest.bindingColor && stVest.bindingColor !== stVest.baseColor ? stVest.bindingColor : '#EFE6D5';
          Store.addObject({
            name: sItem.label,
            type: 'shape',
            side: activeSideForInsert(),
            x: sItem.x,
            y: sItem.y,
            w: sItem.w,
            h: sItem.h,
            clipToVest: true,
            props: {
              variant: sItem.variant,
              fillColor: defFill,
              patternColor: stVest.baseColor || '#5C1622',
              strokeColor: stVest.collarOuterColor || '#18181B',
              strokeWidth: 0,
              borderRadius: sItem.radius || 0,
              flipX: false,
              flipY: false
            }
          });
        }
        return;
      }

      // Add Pocket
      var pktBtn = e.target.closest('[data-add-pocket]');
      if (pktBtn) {
        var pItem = NS.COMPONENT_CATALOG.pockets[Number(pktBtn.getAttribute('data-add-pocket'))];
        Store.addObject({
          name: pItem.label,
          type: 'pocket',
          side: activeSideForInsert(),
          x: Math.round(280 - pItem.w / 2),
          y: 270,
          w: pItem.w,
          h: pItem.h,
          clipToVest: true,
          props: {
            variant: pItem.variant,
            fillColor: '#EFE6D5',
            flapColor: '#E3D7C1',
            strokeColor: '#27272A',
            accentColor: '#71717A',
            stitching: true
          }
        });
        return;
      }

      // Add Patch
      var patBtn = e.target.closest('[data-add-patch]');
      if (patBtn) {
        var pat = NS.COMPONENT_CATALOG.patches[Number(patBtn.getAttribute('data-add-patch'))];
        Store.addObject({
          name: pat.label,
          type: 'patch',
          side: activeSideForInsert(),
          x: Math.round(280 - pat.w / 2),
          y: 165,
          w: pat.w,
          h: pat.h,
          clipToVest: false,
          props: {
            variant: pat.variant,
            fillColor: '#18181B',
            strokeColor: '#EFE6D5',
            textColor: '#FFFFFF',
            label: pat.labelTxt || ''
          }
        });
        return;
      }

      // Add Stripe
      var strBtn = e.target.closest('[data-add-stripe]');
      if (strBtn) {
        var stItem = NS.COMPONENT_CATALOG.stripes[Number(strBtn.getAttribute('data-add-stripe'))];
        Store.addObject({
          name: stItem.label,
          type: 'stripe',
          side: activeSideForInsert(),
          x: Math.round(280 - stItem.w / 2),
          y: 360,
          w: stItem.w,
          h: stItem.h,
          clipToVest: true,
          props: {
            variant: stItem.variant,
            color: '#C7B89E',
            secondaryColor: '#FFFFFF',
            strokeColor: '#27272A'
          }
        });
        return;
      }

      // Upload category button
      var upBtn = e.target.closest('[data-upload-cat]');
      if (upBtn) {
        pendingUploadCategory = upBtn.getAttribute('data-upload-cat');
        $('#inp-upload-image').click();
        return;
      }

      // Preset logo
      var prLogo = e.target.closest('[data-preset-logo]');
      if (prLogo) {
        var id = prLogo.getAttribute('data-preset-logo');
        var found = (NS.LOGO_PRESETS || []).filter(function (x) { return x.id === id; })[0];
        if (found) {
          Store.addObject({
            name: found.name,
            type: 'image',
            side: activeSideForInsert(),
            x: 235,
            y: 120,
            w: 84,
            h: 84,
            clipToVest: false,
            props: { category: 'preset', src: found.dataUri, fit: 'contain' }
          });
        }
        return;
      }

      // Custom upload re-insert
      var cuBtn = e.target.closest('[data-custom-upload]');
      if (cuBtn) {
        var item = customUploads[Number(cuBtn.getAttribute('data-custom-upload'))];
        if (item) {
          Store.addObject({
            name: item.name,
            type: 'image',
            side: activeSideForInsert(),
            x: 235,
            y: 120,
            w: 90,
            h: 90,
            clipToVest: false,
            props: { category: item.category, src: item.src, fit: 'contain' }
          });
        }
        return;
      }

      // Calligraphic Letter Filter Pill (Semua, T, a, n, b, y)
      var cfBtn = e.target.closest('[data-callig-filter]');
      if (cfBtn) {
        activeCalligFilter = cfBtn.getAttribute('data-callig-filter') || 'all';
        renderLeftDrawer();
        return;
      }

      // Calligraphic Letters from User Sketches (T, a, n, b, y)
      var ctBtn = e.target.closest('[data-add-callig-t]');
      if (ctBtn) {
        var ctVar = ctBtn.getAttribute('data-add-callig-t');
        var ctFound = (NS.CALLIGRAPHY_LETTERS || NS.CALLIGRAPHY_T_PRESETS || []).filter(function (x) { return x.variant === ctVar; })[0];
        if (ctFound) {
          var stVest = Store.getState().vest || {};
          var bodyHex = (stVest.bodyColor || '#5C1622').replace('#', '');
          var isLightBody = false;
          if (bodyHex.length === 6) {
            var rC = parseInt(bodyHex.slice(0, 2), 16);
            var gC = parseInt(bodyHex.slice(2, 4), 16);
            var bC = parseInt(bodyHex.slice(4, 6), 16);
            isLightBody = (rC * 299 + gC * 587 + bC * 114) / 1000 > 155;
          }
          Store.addObject({
            name: ctFound.label,
            type: 'shape',
            side: activeSideForInsert(),
            x: Math.round(280 - ctFound.w / 2),
            y: 215,
            w: ctFound.w,
            h: ctFound.h,
            clipToVest: false,
            props: {
              variant: ctFound.variant,
              fillColor: isLightBody ? '#18181B' : '#FFFFFF',
              strokeColor: isLightBody ? '#18181B' : '#FFFFFF',
              strokeWidth: 0,
              borderRadius: 0
            }
          });
          showToast(ctFound.label + ' ditambahkan! Klik untuk ganti warna/ukuran.');
        }
        return;
      }

      // Text Preset
      var txtBtn = e.target.closest('[data-add-text-preset]');
      if (txtBtn) {
        var kind = txtBtn.getAttribute('data-add-text-preset');
        var side = activeSideForInsert();
        var specs = {
          free: { name: 'Teks Bebas', text: 'Teks Kustom', font: 'Plus Jakarta Sans', size: 22, weight: '700', col: '#18181B', w: 220, h: 36, y: 260 },
          kkn: { name: 'Judul KKN', text: 'KKN UMP 2026', font: 'Oswald', size: 28, weight: '700', col: '#18181B', w: 300, h: 42, y: 120 },
          desa: { name: 'Desa Tanahbaya (Swash)', text: 'Desa Tanahbaya', font: 'Berkshire Swash', size: 42, weight: '400', col: '#FFFFFF', w: 340, h: 60, y: 230 },
          tanahbaya_art: { name: 'DESA TANAHBAYA (Art Nouveau)', text: 'DESA TANAHBAYA', font: 'Cinzel Decorative', size: 30, weight: '700', col: '#FFFFFF', w: 360, h: 54, y: 170 },
          tanahbaya_groovy: { name: 'Tanahbaya (Groovy Retro)', text: 'Tanahbaya', font: 'Shrikhand', size: 44, weight: '400', col: '#FFFFFF', w: 340, h: 64, y: 220 },
          univ: { name: 'Nama Universitas', text: 'UNIVERSITAS MUHAMMADIYAH PURWOKERTO', font: 'Plus Jakarta Sans', size: 12, weight: '700', col: '#FFFFFF', w: 340, h: 30, y: 175 },
          tahun: { name: 'Tahun & Lokasi', text: 'DESA TANAHBAYA • 2026', font: 'Oswald', size: 16, weight: '600', col: '#EFE6D5', w: 260, h: 30, y: 310 },
          anggota: { name: 'Nama & Jabatan', text: 'BUDI SANTOSO\nTIM INFORMATIKA', font: 'Plus Jakarta Sans', size: 14, weight: '700', col: '#FFFFFF', w: 180, h: 44, y: 140 }
        };
        var sp = specs[kind] || specs.free;
        Store.addObject({
          name: sp.name,
          type: 'text',
          side: side,
          x: Math.round(280 - sp.w / 2),
          y: sp.y,
          w: sp.w,
          h: sp.h,
          clipToVest: false,
          props: {
            text: sp.text,
            fontFamily: sp.font,
            fontSize: sp.size,
            fontWeight: sp.weight,
            fontStyle: 'normal',
            color: sp.col,
            align: 'center',
            letterSpacing: 0.5
          }
        });
        return;
      }

      // Quick font card
      var fBtn = e.target.closest('[data-add-font]');
      if (fBtn) {
        var fontName = fBtn.getAttribute('data-add-font');
        var sel = Store.getSelectedObject();
        if (sel && sel.type === 'text') {
          Store.updateObject(sel.id, { props: { fontFamily: fontName } });
          showToast('Font diganti ke ' + fontName);
        } else {
          Store.addObject({
            name: 'Teks ' + fontName,
            type: 'text',
            side: activeSideForInsert(),
            x: 130,
            y: 240,
            w: 300,
            h: 52,
            clipToVest: false,
            props: {
              text: 'Desa Tanahbaya',
              fontFamily: fontName,
              fontSize: 34,
              fontWeight: '700',
              fontStyle: 'normal',
              color: '#18181B',
              align: 'center',
              letterSpacing: 0.5
            }
          });
        }
      }
    });
  }

  // Event delegation inside Right Panel
  function bindRightPanelEvents() {
    var body = $('#right-panel-body');

    body.addEventListener('input', function (e) {
      var t = e.target;
      var sel = Store.getSelectedObject();
      if (!sel) return;

      if (t.hasAttribute('data-obj-color')) {
        var key = t.getAttribute('data-obj-color');
        var patch = { props: {} };
        patch.props[key] = t.value;
        Store.updateObject(sel.id, patch, false);
        return;
      }
      if (t.id === 'prop-rot') {
        Store.updateObject(sel.id, { rotation: Number(t.value) }, false);
      } else if (t.id === 'prop-opacity') {
        Store.updateObject(sel.id, { opacity: Number(t.value) / 100 }, false);
      } else if (t.id === 'prop-text-content') {
        Store.updateObject(sel.id, { props: { text: t.value } }, false);
      } else if (t.id === 'prop-text-spacing') {
        Store.updateObject(sel.id, { props: { letterSpacing: Number(t.value) } }, false);
      } else if (t.id === 'prop-patch-label') {
        Store.updateObject(sel.id, { props: { label: t.value } }, false);
      } else if (t.id === 'prop-text-size') {
        Store.updateObject(sel.id, { props: { fontSize: Math.max(6, Number(t.value) || 18) } }, false);
      } else if (t.id === 'prop-shape-stroke-w') {
        Store.updateObject(sel.id, { props: { strokeWidth: Number(t.value) || 0 } }, false);
      } else if (t.id === 'prop-shape-radius') {
        Store.updateObject(sel.id, { props: { borderRadius: Number(t.value) || 0 } }, false);
      } else if (t.id === 'prop-obj-curve') {
        Store.updateObject(sel.id, { props: { curve: Number(t.value) || 0 } }, false);
      }
    });

    body.addEventListener('change', function (e) {
      var t = e.target;
      var sel = Store.getSelectedObject();
      if (!sel) return;

      if (t.hasAttribute('data-obj-color')) {
        Store.pushHistory();
      } else if (t.id === 'prop-obj-name') {
        Store.updateObject(sel.id, { name: t.value.trim() || sel.name });
      } else if (t.id === 'prop-x') {
        Store.updateObject(sel.id, { x: Number(t.value) || 0 });
      } else if (t.id === 'prop-y') {
        Store.updateObject(sel.id, { y: Number(t.value) || 0 });
      } else if (t.id === 'prop-w') {
        Store.updateObject(sel.id, { w: Math.max(6, Number(t.value) || 6) });
      } else if (t.id === 'prop-h') {
        Store.updateObject(sel.id, { h: Math.max(4, Number(t.value) || 4) });
      } else if (t.id === 'prop-rot' || t.id === 'prop-opacity' || t.id === 'prop-text-content' || t.id === 'prop-text-spacing' || t.id === 'prop-patch-label' || t.id === 'prop-shape-stroke-w' || t.id === 'prop-shape-radius' || t.id === 'prop-obj-curve') {
        Store.pushHistory();
      } else if (t.id === 'prop-clip-vest') {
        Store.updateObject(sel.id, { clipToVest: t.checked });
      } else if (t.id === 'prop-shape-variant') {
        Store.updateObject(sel.id, { props: { variant: t.value } });
      } else if (t.id === 'prop-pocket-variant') {
        Store.updateObject(sel.id, { props: { variant: t.value } });
      } else if (t.id === 'prop-pocket-stitch') {
        Store.updateObject(sel.id, { props: { stitching: t.checked } });
      } else if (t.id === 'prop-patch-variant') {
        Store.updateObject(sel.id, { props: { variant: t.value } });
      } else if (t.id === 'prop-stripe-variant') {
        Store.updateObject(sel.id, { props: { variant: t.value } });
      } else if (t.id === 'prop-text-font') {
        Store.updateObject(sel.id, { props: { fontFamily: t.value } });
      } else if (t.id === 'prop-text-size') {
        Store.updateObject(sel.id, { props: { fontSize: Math.max(6, Number(t.value) || 18) } });
      } else if (t.id === 'prop-text-weight') {
        Store.updateObject(sel.id, { props: { fontWeight: t.value } });
      }
    });

    body.addEventListener('click', function (e) {
      // Layer tab actions first (work even without current selection)
      var visBtn = e.target.closest('[data-layer-vis]');
      if (visBtn) {
        var vId = visBtn.getAttribute('data-layer-vis');
        var vo = Store.getState().objects.filter(function (x) { return x.id === vId; })[0];
        if (vo) Store.updateObject(vId, { visible: vo.visible === false ? true : false });
        return;
      }
      var lckBtn = e.target.closest('[data-layer-lock]');
      if (lckBtn) {
        var lId = lckBtn.getAttribute('data-layer-lock');
        var lo = Store.getState().objects.filter(function (x) { return x.id === lId; })[0];
        if (lo) Store.updateObject(lId, { locked: !lo.locked });
        return;
      }
      var upBtn = e.target.closest('[data-layer-up]');
      if (upBtn) {
        Store.moveLayer(upBtn.getAttribute('data-layer-up'), 'up');
        return;
      }
      var dnBtn = e.target.closest('[data-layer-down]');
      if (dnBtn) {
        Store.moveLayer(dnBtn.getAttribute('data-layer-down'), 'down');
        return;
      }
      var dlBtn = e.target.closest('[data-layer-del]');
      if (dlBtn) {
        Store.deleteObject(dlBtn.getAttribute('data-layer-del'));
        return;
      }
      var layRow = e.target.closest('[data-layer-select]');
      if (layRow) {
        Store.selectObject(layRow.getAttribute('data-layer-select'));
        return;
      }

      var sel = Store.getSelectedObject();
      if (!sel) return;

      var tplBtn = e.target.closest('[data-load-tpl]');
      if (tplBtn) {
        var tid = tplBtn.getAttribute('data-load-tpl');
        Store.loadTemplate(tid);
        showToast('Template mockup dimuat!');
        return;
      }

      var silBtn = e.target.closest('[data-silhouette]');
      if (silBtn) {
        Store.setVestProp('silhouette', silBtn.getAttribute('data-silhouette'));
        return;
      }

      var sw = e.target.closest('[data-swatch-val]');
      if (sw && sw.hasAttribute('data-obj-color')) {
        var key = sw.getAttribute('data-obj-color');
        var patch = { props: {} };
        patch.props[key] = sw.getAttribute('data-swatch-val');
        Store.updateObject(sel.id, patch);
        return;
      }

      var lAct = e.target.closest('[data-layer-act]');
      if (lAct) {
        Store.moveLayer(sel.id, lAct.getAttribute('data-layer-act'));
        return;
      }
      if (e.target.closest('#btn-center-x')) {
        Store.updateObject(sel.id, { x: Math.round(280 - sel.w / 2) });
        return;
      }
      if (e.target.closest('#btn-copy-style')) {
        var cp = Store.copyStyle(sel.id);
        if (cp) showToast('Gaya "' + cp.sourceName + '" disalin! Klik elemen lain (termasuk di desain Pembanding) lalu klik ✨ Tempel Gaya.');
        return;
      }
      if (e.target.closest('#btn-paste-style')) {
        var ps = Store.pasteStyle(sel.id);
        if (ps) showToast('Gaya "' + ps.sourceName + '" diterapkan ke "' + ps.targetName + '"!');
        return;
      }
      if (e.target.closest('#btn-clear-style-clip')) {
        Store.clearCopiedStyle();
        showToast('Salinan gaya dibersihkan.');
        return;
      }
      if (e.target.closest('#btn-dup-obj')) {
        Store.duplicateObject(sel.id);
        return;
      }
      if (e.target.closest('#btn-lock-obj')) {
        Store.updateObject(sel.id, { locked: !sel.locked });
        return;
      }
      if (e.target.closest('#btn-del-obj')) {
        Store.deleteObject(sel.id);
        return;
      }

      var sideBtn = e.target.closest('[data-obj-side]');
      if (sideBtn) {
        Store.updateObject(sel.id, { side: sideBtn.getAttribute('data-obj-side') });
        return;
      }

      var alignBtn = e.target.closest('[data-text-align]');
      if (alignBtn) {
        Store.updateObject(sel.id, { props: { align: alignBtn.getAttribute('data-text-align') } });
        return;
      }
      if (e.target.closest('#btn-text-italic')) {
        var cur = sel.props && sel.props.fontStyle === 'italic' ? 'normal' : 'italic';
        Store.updateObject(sel.id, { props: { fontStyle: cur } });
        return;
      }

      var fitBtn = e.target.closest('[data-img-fit]');
      if (fitBtn) {
        Store.updateObject(sel.id, { props: { fit: fitBtn.getAttribute('data-img-fit') } });
        return;
      }
      if (e.target.closest('#btn-shape-flip-x')) {
        Store.updateObject(sel.id, { props: { flipX: !(sel.props && sel.props.flipX) } });
        return;
      }
      if (e.target.closest('#btn-shape-flip-y')) {
        Store.updateObject(sel.id, { props: { flipY: !(sel.props && sel.props.flipY) } });
        return;
      }
      if (e.target.closest('#btn-shape-full-w')) {
        Store.updateObject(sel.id, { x: 50, w: 460 });
        return;
      }
      var qRot = e.target.closest('[data-quick-rot]');
      if (qRot) {
        var delta = Number(qRot.getAttribute('data-quick-rot'));
        var nextRot = delta === 0 ? 0 : ((Number(sel.rotation) || 0) + delta);
        if (nextRot > 180) nextRot -= 360;
        if (nextRot < -180) nextRot += 360;
        Store.updateObject(sel.id, { rotation: nextRot });
        return;
      }
      if (e.target.closest('#btn-replace-img')) {
        pendingUploadCategory = 'replace_selected';
        $('#inp-upload-image').click();
      }
    });
  }

  function bindKeyboardShortcuts() {
    window.addEventListener('keydown', function (e) {
      var tag = document.activeElement && document.activeElement.tagName;
      var isEditingField = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.ctrlKey || e.metaKey) && !isEditingField) {
        if (e.key.toLowerCase() === 'z') {
          e.preventDefault();
          if (e.shiftKey) Store.redo();
          else Store.undo();
          return;
        }
        if (e.key.toLowerCase() === 'y') {
          e.preventDefault();
          Store.redo();
          return;
        }
        if (e.altKey && e.key.toLowerCase() === 'c') {
          e.preventDefault();
          var selCp = Store.getSelectedObject();
          if (selCp) {
            var cpK = Store.copyStyle(selCp.id);
            if (cpK) showToast('Gaya "' + cpK.sourceName + '" disalin (Ctrl+Alt+C)!');
          }
          return;
        }
        if (e.altKey && e.key.toLowerCase() === 'v') {
          e.preventDefault();
          var selPs = Store.getSelectedObject();
          if (selPs) {
            var psK = Store.pasteStyle(selPs.id);
            if (psK) showToast('Gaya "' + psK.sourceName + '" ditempel ke "' + psK.targetName + '"!');
          }
          return;
        }
        if (e.key.toLowerCase() === 'd') {
          e.preventDefault();
          var sel = Store.getSelectedObject();
          if (sel) Store.duplicateObject(sel.id);
          return;
        }
      }

      if (isEditingField) return;
      var selObj = Store.getSelectedObject();
      if (!selObj) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        Store.deleteObject(selObj.id);
        return;
      }

      if (!selObj.locked && (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        e.preventDefault();
        var step = e.shiftKey ? 10 : 2;
        var dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        var dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        Store.updateObject(selObj.id, { x: Math.round(selObj.x + dx), y: Math.round(selObj.y + dy) });
      }
    });
  }

  function isTextEditingControl(el) {
    if (!el) return false;
    var tag = el.tagName;
    if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (tag === 'INPUT') {
      var tp = (el.type || '').toLowerCase();
      return tp !== 'checkbox' && tp !== 'radio' && tp !== 'button';
    }
    return false;
  }

  function bootstrap() {
    canvasEngine = new NS.CanvasEngine($('#canvas-stage'), {
      onTextDblClick: function () {
        activeRightTab = 'props';
        if (isMobileView()) {
          var drawer = $('#left-drawer');
          var rightPanel = $('#right-panel');
          if (drawer) drawer.classList.remove('mobile-open');
          if (rightPanel) rightPanel.classList.add('mobile-open');
          syncMobileRailHighlight();
        }
        renderRightPanel();
        var ta = $('#prop-text-content');
        if (ta) {
          ta.focus();
          ta.select();
        }
      },
      onStyleAction: function (kind, info) {
        if (kind === 'copy') {
          showToast('Gaya "' + info.sourceName + '" disalin! Klik elemen lain (bisa beda desain di Pembanding) lalu tekan ✨.');
        } else if (kind === 'paste') {
          showToast('Gaya "' + info.sourceName + '" diterapkan ke "' + info.targetName + '"!');
        }
      },
      onInteractionEnd: function () {
        renderRightPanel();
        syncStudioChrome();
      }
    });

    bindStaticControls();
    bindDrawerEvents();
    bindRightPanelEvents();
    bindKeyboardShortcuts();

    Store.subscribe(function () {
      if (canvasEngine) canvasEngine.render();
      syncStudioChrome();

      if (canvasEngine && canvasEngine.isInteracting) return;

      var activeEl = document.activeElement;
      var keepRight = isTextEditingControl(activeEl) && $('#right-panel-body').contains(activeEl);
      var keepLeft = isTextEditingControl(activeEl) && $('#left-drawer-content').contains(activeEl);
      if (!keepRight) renderRightPanel();
      if (!keepLeft) renderLeftDrawer();
    });

    fullRender();
    canvasEngine.fitToViewport();
    syncStudioChrome();
    window.addEventListener('resize', function () {
      canvasEngine.fitToViewport();
      syncStudioChrome();
    });
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})();
