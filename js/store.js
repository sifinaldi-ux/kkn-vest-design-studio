// State Store, History (Undo/Redo), Templates & Persistence for KKN Vest Design Studio
(function () {
  var NS = (window.VestDesignStudio = window.VestDesignStudio || {});

  var STORAGE_KEY = 'kkn_vest_design_studio_v1';
  var MAX_HISTORY = 50;

  var FONT_OPTIONS = [
    { id: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans (Modern)', stack: "'Plus Jakarta Sans', sans-serif", category: 'Sans' },
    { id: 'Bricolage Grotesque', label: 'Bricolage Grotesque (Tegas)', stack: "'Bricolage Grotesque', sans-serif", category: 'Sans' },
    { id: 'Oswald', label: 'Oswald (Varsity/Outdoor)', stack: "'Oswald', sans-serif", category: 'Display' },
    { id: 'Space Grotesk', label: 'Space Grotesk (Tech)', stack: "'Space Grotesk', sans-serif", category: 'Sans' },
    { id: 'Cinzel', label: 'Cinzel (Klasik Resmi)', stack: "'Cinzel', serif", category: 'Serif' },
    { id: 'Cinzel Decorative', label: 'Cinzel Decorative (Ref Kanvas Paramu)', stack: "'Cinzel Decorative', serif", category: 'Display' },
    { id: 'Cormorant Garamond', label: 'Cormorant Garamond (Ref Jepara)', stack: "'Cormorant Garamond', serif", category: 'Serif' },
    { id: 'Playfair Display', label: 'Playfair Display (Elegan)', stack: "'Playfair Display', serif", category: 'Serif' },
    { id: 'Berkshire Swash', label: 'Berkshire Swash (Ref Karanggede)', stack: "'Berkshire Swash', serif", category: 'Script' },
    { id: 'Shrikhand', label: 'Shrikhand (Groovy Retro Ref Tlogorejo)', stack: "'Shrikhand', cursive", category: 'Display' },
    { id: 'Lobster', label: 'Lobster (Retro Script)', stack: "'Lobster', cursive", category: 'Script' },
    { id: 'Oleo Script', label: 'Oleo Script (Latin Bulat)', stack: "'Oleo Script', cursive", category: 'Script' },
    { id: 'Courgette', label: 'Courgette (Latin Halus)', stack: "'Courgette', cursive", category: 'Script' },
    { id: 'Pacifico', label: 'Pacifico (Brush Retro)', stack: "'Pacifico', cursive", category: 'Script' },
    { id: 'Cookie', label: 'Cookie (Kaligrafi Bersih)', stack: "'Cookie', cursive", category: 'Script' },
    { id: 'Merienda', label: 'Merienda (Tebal Bersahabat)', stack: "'Merienda', cursive", category: 'Script' }
  ];

  var FABRIC_OPTIONS = [
    { id: 'drill', label: 'American / Nagata Drill', desc: 'Serat diagonal halus, standar rompi KKN' },
    { id: 'canvas', label: 'Kanvas Marsoto', desc: 'Tekstur anyaman tegas, kokoh & kasual' },
    { id: 'ripstop', label: 'Ripstop Kotak (Outdoor)', desc: 'Kotak tahan sobek gaya tactical lapangan' },
    { id: 'taslan', label: 'Taslan / Parasut Matte', desc: 'Permukaan halus semi-tahan air' }
  ];

  var COLLAR_OPTIONS = [
    { id: 'v_neck', label: 'V-Neck Klasik' },
    { id: 'stand_up_full', label: 'Stand-Up Full-Zip (Ref)' },
    { id: 'folded_full', label: 'Folded Kemeja Penuh (Ref)' },
    { id: 'high_neck', label: 'High-Neck Funnel' },
    { id: 'stand_up', label: 'Stand-Up V-Open' },
    { id: 'shanghai', label: 'Kerah Shanghai' },
    { id: 'crew_neck', label: 'Crew / O-Neck' },
    { id: 'folded', label: 'Folded V-Lapel' }
  ];

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function makeId(prefix) {
    return (prefix || 'obj') + '_' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  }

  function defaultVestConfig(overrides) {
    return Object.assign(
      {
        baseColor: '#EFECE6',
        yokeColor: '#EFECE6',
        yokeEnabled: false,
        yokeHeight: 165,
        backYokeEnabled: false,
        backYokeColor: '#EFECE6',
        backYokeHeight: 175,
        collarOuterColor: '#27272A',
        collarInnerColor: '#D4D0C8',
        bindingColor: '#27272A',
        zipperColor: '#18181B',
        zipperTeethColor: '#D4D4D8',
        zipperPullColor: '#52525B',
        fabric: 'drill',
        collarStyle: 'v_neck',
        closureType: 'zipper', // 'zipper' | 'placket'
        silhouette: 'j_curve', // 'j_curve' | 'straight'
        centerBinding: false,
        showCollar: true,
        showClosure: true,
        showBinding: true
      },
      overrides || {}
    );
  }

  var SILHOUETTE_OPTIONS = [
    { id: 'j_curve', label: 'Melengkung (J-Curve)' },
    { id: 'straight', label: 'Lurus Tegas (Tactical)' }
  ];

  var TEMPLATE_OPTIONS = [
    { id: 'sample', label: 'Tanahbaya Maroon-Cream (Contoh)', desc: '4 saku, yoke cream, teks latin Tanahbaya' },
    { id: 'darmawidya_maroon', label: 'Mockup 1: Darmawidya Maroon', desc: 'List cream keliling zipper + 4 saku klasik' },
    { id: 'darmawidya_cream', label: 'Mockup 2: Full Cream Minimalis', desc: 'Monokrom cream sand bersih + pita aksen' },
    { id: 'candi_tactical', label: 'Mockup 3: Hitam-Cream Tactical', desc: 'Siluet lurus, reflektif silver, zip dada + 2 cargo' },
    { id: 'cargo_twotone_cream', label: 'Mockup 4: Cream-Maroon Cargo Two-Tone', desc: 'Kerah stand-up, pundak maroon, zip dada, 2 cargo + 4 gesper' },
    { id: 'blank', label: 'Template Kosong (4 Saku Netral)', desc: 'Base polos dengan 4 saku siap edit' },
    { id: 'empty_clean', label: 'Vest Polos Tanpa Elemen', desc: 'Mulai benar-benar dari 0 elemen' }
  ];

  function createBlankTemplate() {
    // Clean neutral mockup without logos/texts/badges, with 4 separate customizable starter pockets
    return {
      projectName: 'Desain Vest KKN (Kosong)',
      viewMode: 'dual', // 'front' | 'back' | 'dual'
      vest: defaultVestConfig({
        baseColor: '#F2EFE9',
        yokeColor: '#F2EFE9',
        yokeEnabled: false,
        backYokeEnabled: false,
        collarOuterColor: '#3F3F46',
        collarInnerColor: '#DEDAD2',
        bindingColor: '#3F3F46',
        zipperColor: '#18181B',
        fabric: 'drill',
        collarStyle: 'v_neck',
        closureType: 'zipper'
      }),
      objects: [
        {
          id: makeId('pkt'),
          name: 'Saku Dada Kanan',
          type: 'pocket',
          side: 'front',
          x: 120,
          y: 238,
          w: 118,
          h: 118,
          rotation: 0,
          opacity: 1,
          locked: false,
          visible: true,
          clipToVest: true,
          props: {
            variant: 'flap_box',
            fillColor: '#E5E0D5',
            flapColor: '#DDD7CA',
            strokeColor: '#3F3F46',
            accentColor: '#71717A',
            stitching: true
          }
        },
        {
          id: makeId('pkt'),
          name: 'Saku Dada Kiri',
          type: 'pocket',
          side: 'front',
          x: 322,
          y: 238,
          w: 118,
          h: 118,
          rotation: 0,
          opacity: 1,
          locked: false,
          visible: true,
          clipToVest: true,
          props: {
            variant: 'flap_box',
            fillColor: '#E5E0D5',
            flapColor: '#DDD7CA',
            strokeColor: '#3F3F46',
            accentColor: '#71717A',
            stitching: true
          }
        },
        {
          id: makeId('pkt'),
          name: 'Saku Bawah Kanan',
          type: 'pocket',
          side: 'front',
          x: 112,
          y: 422,
          w: 132,
          h: 152,
          rotation: 0,
          opacity: 1,
          locked: false,
          visible: true,
          clipToVest: true,
          props: {
            variant: 'cargo_3d',
            fillColor: '#E5E0D5',
            flapColor: '#DDD7CA',
            strokeColor: '#3F3F46',
            accentColor: '#71717A',
            stitching: true
          }
        },
        {
          id: makeId('pkt'),
          name: 'Saku Bawah Kiri',
          type: 'pocket',
          side: 'front',
          x: 316,
          y: 422,
          w: 132,
          h: 152,
          rotation: 0,
          opacity: 1,
          locked: false,
          visible: true,
          clipToVest: true,
          props: {
            variant: 'cargo_3d',
            fillColor: '#E5E0D5',
            flapColor: '#DDD7CA',
            strokeColor: '#3F3F46',
            accentColor: '#71717A',
            stitching: true
          }
        }
      ]
    };
  }

  function findPresetUri(id) {
    var presets = NS.LOGO_PRESETS || [];
    for (var i = 0; i < presets.length; i++) {
      if (presets[i].id === id) return presets[i].dataUri;
    }
    return presets.length ? presets[0].dataUri : '';
  }

  function createSampleTemplate() {
    var kknLogo = findPresetUri('tema2_icon');
    var umpLogo = findPresetUri('ump_biru');
    return {
      projectName: 'Vest KKN Tanahbaya — Maroon Cream',
      viewMode: 'dual',
      vest: defaultVestConfig({
        baseColor: '#5C1622',
        yokeColor: '#EFE6D5',
        yokeEnabled: false,
        backYokeEnabled: false,
        collarOuterColor: '#450F18',
        collarInnerColor: '#D9CBB5',
        bindingColor: '#EFE6D5',
        zipperColor: '#18181B',
        zipperPullColor: '#D4AF37',
        fabric: 'drill',
        collarStyle: 'v_neck',
        closureType: 'zipper',
        showCollar: true,
        showClosure: true,
        showBinding: true
      }),
      objects: [
        // Editable pull-to-resize Yoke Panels (clipped to vest silhouette, fully deletable!)
        {
          id: makeId('shp'),
          name: 'Panel Atas Depan (Yoke)',
          type: 'shape',
          side: 'front',
          x: 50,
          y: 36,
          w: 460,
          h: 170,
          rotation: 0,
          opacity: 1,
          locked: false,
          visible: true,
          clipToVest: true,
          props: {
            variant: 'rect',
            fillColor: '#EFE6D5',
            strokeColor: '#3A0E16',
            strokeWidth: 0,
            borderRadius: 0,
            flipX: false,
            flipY: false
          }
        },
        {
          id: makeId('shp'),
          name: 'Panel Atas Punggung (Yoke)',
          type: 'shape',
          side: 'back',
          x: 50,
          y: 36,
          w: 460,
          h: 160,
          rotation: 0,
          opacity: 1,
          locked: false,
          visible: true,
          clipToVest: true,
          props: {
            variant: 'rect',
            fillColor: '#EFE6D5',
            strokeColor: '#3A0E16',
            strokeWidth: 0,
            borderRadius: 0,
            flipX: false,
            flipY: false
          }
        },
        // Decorative bands (under pockets)
        {
          id: makeId('str'),
          name: 'Garis Pembatas Dada Depan',
          type: 'stripe',
          side: 'front',
          x: 68,
          y: 198,
          w: 424,
          h: 16,
          rotation: 0,
          opacity: 1,
          locked: false,
          visible: true,
          clipToVest: true,
          props: {
            variant: 'band',
            color: '#C7B89E',
            secondaryColor: '#EFE6D5',
            strokeColor: '#3A0E16'
          }
        },
        {
          id: makeId('str'),
          name: 'List Reflektif Pinggang',
          type: 'stripe',
          side: 'front',
          x: 68,
          y: 382,
          w: 424,
          h: 14,
          rotation: 0,
          opacity: 0.95,
          locked: false,
          visible: true,
          clipToVest: true,
          props: {
            variant: 'reflective',
            color: '#D6D3D1',
            secondaryColor: '#F4F4F5',
            strokeColor: '#52525B'
          }
        },
        {
          id: makeId('str'),
          name: 'Garis Batas Punggung',
          type: 'stripe',
          side: 'back',
          x: 68,
          y: 188,
          w: 424,
          h: 14,
          rotation: 0,
          opacity: 1,
          locked: false,
          visible: true,
          clipToVest: true,
          props: {
            variant: 'band',
            color: '#C7B89E',
            secondaryColor: '#EFE6D5',
            strokeColor: '#3A0E16'
          }
        },
        // Shoulder tabs
        {
          id: makeId('pat'),
          name: 'Tab Bahu Kanan',
          type: 'patch',
          side: 'front',
          x: 132,
          y: 66,
          w: 18,
          h: 36,
          rotation: 0,
          opacity: 1,
          locked: false,
          visible: true,
          clipToVest: false,
          props: {
            variant: 'shoulder_loop',
            fillColor: '#5C1622',
            strokeColor: '#3A0E16',
            textColor: '#EFE6D5',
            label: ''
          }
        },
        {
          id: makeId('pat'),
          name: 'Tab Bahu Kiri',
          type: 'patch',
          side: 'front',
          x: 410,
          y: 66,
          w: 18,
          h: 36,
          rotation: 0,
          opacity: 1,
          locked: false,
          visible: true,
          clipToVest: false,
          props: {
            variant: 'shoulder_loop',
            fillColor: '#5C1622',
            strokeColor: '#3A0E16',
            textColor: '#EFE6D5',
            label: ''
          }
        },
        // 4 Pockets
        {
          id: makeId('pkt'),
          name: 'Saku Dada Kanan',
          type: 'pocket',
          side: 'front',
          x: 120,
          y: 238,
          w: 118,
          h: 118,
          rotation: 0,
          opacity: 1,
          locked: false,
          visible: true,
          clipToVest: true,
          props: {
            variant: 'flap_box',
            fillColor: '#EFE6D5',
            flapColor: '#E3D7C1',
            strokeColor: '#3A0E16',
            accentColor: '#9C8B72',
            stitching: true
          }
        },
        {
          id: makeId('pkt'),
          name: 'Saku Dada Kiri',
          type: 'pocket',
          side: 'front',
          x: 322,
          y: 238,
          w: 118,
          h: 118,
          rotation: 0,
          opacity: 1,
          locked: false,
          visible: true,
          clipToVest: true,
          props: {
            variant: 'flap_box',
            fillColor: '#EFE6D5',
            flapColor: '#E3D7C1',
            strokeColor: '#3A0E16',
            accentColor: '#9C8B72',
            stitching: true
          }
        },
        {
          id: makeId('pkt'),
          name: 'Saku Bawah Kanan',
          type: 'pocket',
          side: 'front',
          x: 112,
          y: 422,
          w: 132,
          h: 150,
          rotation: 0,
          opacity: 1,
          locked: false,
          visible: true,
          clipToVest: true,
          props: {
            variant: 'cargo_3d',
            fillColor: '#EFE6D5',
            flapColor: '#E3D7C1',
            strokeColor: '#3A0E16',
            accentColor: '#9C8B72',
            stitching: true
          }
        },
        {
          id: makeId('pkt'),
          name: 'Saku Bawah Kiri',
          type: 'pocket',
          side: 'front',
          x: 316,
          y: 422,
          w: 132,
          h: 150,
          rotation: 0,
          opacity: 1,
          locked: false,
          visible: true,
          clipToVest: true,
          props: {
            variant: 'cargo_3d',
            fillColor: '#EFE6D5',
            flapColor: '#E3D7C1',
            strokeColor: '#3A0E16',
            accentColor: '#9C8B72',
            stitching: true
          }
        },
        // Snap strap at center zipper
        {
          id: makeId('pat'),
          name: 'Kancing Strap Tengah',
          type: 'patch',
          side: 'front',
          x: 245,
          y: 294,
          w: 66,
          h: 32,
          rotation: 0,
          opacity: 1,
          locked: false,
          visible: true,
          clipToVest: false,
          props: {
            variant: 'snap_strap',
            fillColor: '#EFE6D5',
            strokeColor: '#3A0E16',
            textColor: '#18181B',
            label: ''
          }
        },
        // Velcro Nametag
        {
          id: makeId('pat'),
          name: 'Velcro Nametag Dada',
          type: 'patch',
          side: 'front',
          x: 124,
          y: 150,
          w: 108,
          h: 30,
          rotation: 0,
          opacity: 1,
          locked: false,
          visible: true,
          clipToVest: false,
          props: {
            variant: 'velcro_rect',
            fillColor: '#27272A',
            strokeColor: '#EFE6D5',
            textColor: '#FFFFFF',
            label: 'TIM IT • KKN'
          }
        },
        // Front Chest Logo
        {
          id: makeId('img'),
          name: 'Logo KKN (Dada Kiri)',
          type: 'image',
          side: 'front',
          x: 356,
          y: 122,
          w: 64,
          h: 64,
          rotation: 0,
          opacity: 1,
          locked: false,
          visible: true,
          clipToVest: false,
          props: {
            category: 'logo_kkn',
            src: kknLogo,
            fit: 'contain'
          }
        },
        // Back texts & logo
        {
          id: makeId('img'),
          name: 'Logo Universitas (Belakang)',
          type: 'image',
          side: 'back',
          x: 248,
          y: 64,
          w: 64,
          h: 64,
          rotation: 0,
          opacity: 1,
          locked: false,
          visible: true,
          clipToVest: false,
          props: {
            category: 'logo_univ',
            src: umpLogo,
            fit: 'contain'
          }
        },
        {
          id: makeId('txt'),
          name: 'Judul KKN Punggung',
          type: 'text',
          side: 'back',
          x: 120,
          y: 132,
          w: 320,
          h: 38,
          rotation: 0,
          opacity: 1,
          locked: false,
          visible: true,
          clipToVest: false,
          props: {
            text: 'KKN UMP 2026',
            fontFamily: 'Oswald',
            fontSize: 28,
            fontWeight: '700',
            fontStyle: 'normal',
            color: '#450F18',
            align: 'center',
            letterSpacing: 2.5
          }
        },
        {
          id: makeId('txt'),
          name: 'Nama Desa (Latin)',
          type: 'text',
          side: 'back',
          x: 110,
          y: 235,
          w: 340,
          h: 58,
          rotation: 0,
          opacity: 1,
          locked: false,
          visible: true,
          clipToVest: false,
          props: {
            text: 'Desa Tanahbaya',
            fontFamily: 'Oleo Script',
            fontSize: 42,
            fontWeight: '400',
            fontStyle: 'normal',
            color: '#EFE6D5',
            align: 'center',
            letterSpacing: 0.5
          }
        },
        {
          id: makeId('txt'),
          name: 'Kecamatan & Kabupaten',
          type: 'text',
          side: 'back',
          x: 130,
          y: 298,
          w: 300,
          h: 28,
          rotation: 0,
          opacity: 0.92,
          locked: false,
          visible: true,
          clipToVest: false,
          props: {
            text: 'RANDUDONGKAL • PEMALANG',
            fontFamily: 'Plus Jakarta Sans',
            fontSize: 13,
            fontWeight: '700',
            fontStyle: 'normal',
            color: '#E3D7C1',
            align: 'center',
            letterSpacing: 2
          }
        }
      ]
    };
  }

  var state = createSampleTemplate();
  var selectedId = null;
  var history = [];
  var historyIndex = -1;
  var listeners = [];

  function notify() {
    saveToLocal();
    for (var i = 0; i < listeners.length; i++) {
      try {
        listeners[i](state, selectedId);
      } catch (e) {
        console.error('Store listener error:', e);
      }
    }
  }

  function pushHistory() {
    var snap = JSON.stringify(state);
    if (historyIndex >= 0 && history[historyIndex] === snap) return;
    history = history.slice(0, historyIndex + 1);
    history.push(snap);
    if (history.length > MAX_HISTORY) {
      history.shift();
    }
    historyIndex = history.length - 1;
  }

  function saveToLocal() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore quota exceeded silently
    }
  }

  function loadFromLocal() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      var parsed = JSON.parse(raw);
      if (parsed && parsed.vest && Array.isArray(parsed.objects)) {
        state = parsed;
        selectedId = null;
        history = [JSON.stringify(state)];
        historyIndex = 0;
        return true;
      }
    } catch (e) {
      console.warn('Could not load saved project from localStorage:', e);
    }
    return false;
  }

  function init() {
    if (!loadFromLocal()) {
      state = createSampleTemplate();
      history = [JSON.stringify(state)];
      historyIndex = 0;
    }
  }

  function getState() {
    return state;
  }

  function getSelectedId() {
    return selectedId;
  }

  function getSelectedObject() {
    if (!selectedId) return null;
    for (var i = 0; i < state.objects.length; i++) {
      if (state.objects[i].id === selectedId) return state.objects[i];
    }
    return null;
  }

  function selectObject(id) {
    selectedId = id || null;
    notify();
  }

  function setProjectName(name) {
    state.projectName = name || 'Desain Vest KKN';
    pushHistory();
    notify();
  }

  function setViewMode(mode) {
    if (mode !== 'front' && mode !== 'back' && mode !== 'dual') return;
    state.viewMode = mode;
    // Clear selection if selected object isn't visible on chosen single side
    var sel = getSelectedObject();
    if (sel && mode !== 'dual' && sel.side !== mode) {
      selectedId = null;
    }
    notify();
  }

  function setVestProp(key, value, recordHistory) {
    state.vest[key] = value;
    if (recordHistory !== false) pushHistory();
    notify();
  }

  function addObject(spec) {
    var obj = Object.assign(
      {
        id: makeId(spec.type ? spec.type.slice(0, 3) : 'obj'),
        name: spec.name || 'Elemen Baru',
        type: spec.type || 'patch',
        side: spec.side || (state.viewMode === 'back' ? 'back' : 'front'),
        x: 220,
        y: 260,
        w: 120,
        h: 120,
        rotation: 0,
        opacity: 1,
        locked: false,
        visible: true,
        clipToVest: false,
        props: {}
      },
      deepClone(spec)
    );
    obj.id = makeId(obj.type ? obj.type.slice(0, 3) : 'obj');
    state.objects.push(obj);
    selectedId = obj.id;
    pushHistory();
    notify();
    return obj;
  }

  function updateObject(id, patch, recordHistory) {
    for (var i = 0; i < state.objects.length; i++) {
      var o = state.objects[i];
      if (o.id === id) {
        if (patch.props) {
          o.props = Object.assign({}, o.props, patch.props);
        }
        var keys = Object.keys(patch);
        for (var k = 0; k < keys.length; k++) {
          var key = keys[k];
          if (key !== 'props') o[key] = patch[key];
        }
        if (recordHistory !== false) pushHistory();
        notify();
        return o;
      }
    }
    return null;
  }

  function deleteObject(id) {
    var targetId = id || selectedId;
    if (!targetId) return false;
    var next = state.objects.filter(function (o) {
      return o.id !== targetId;
    });
    if (next.length === state.objects.length) return false;
    state.objects = next;
    if (selectedId === targetId) selectedId = null;
    pushHistory();
    notify();
    return true;
  }

  function duplicateObject(id) {
    var targetId = id || selectedId;
    for (var i = 0; i < state.objects.length; i++) {
      if (state.objects[i].id === targetId) {
        var copy = deepClone(state.objects[i]);
        copy.id = makeId(copy.type.slice(0, 3));
        copy.name = copy.name + ' (Copy)';
        copy.x = Math.min(480, Math.round(copy.x + 18));
        copy.y = Math.min(580, Math.round(copy.y + 18));
        copy.locked = false;
        state.objects.splice(i + 1, 0, copy);
        selectedId = copy.id;
        pushHistory();
        notify();
        return copy;
      }
    }
    return null;
  }

  function moveLayer(id, dir) {
    var targetId = id || selectedId;
    var idx = -1;
    for (var i = 0; i < state.objects.length; i++) {
      if (state.objects[i].id === targetId) {
        idx = i;
        break;
      }
    }
    if (idx === -1) return;
    var item = state.objects[idx];
    if (dir === 'up' && idx < state.objects.length - 1) {
      state.objects.splice(idx, 1);
      state.objects.splice(idx + 1, 0, item);
    } else if (dir === 'down' && idx > 0) {
      state.objects.splice(idx, 1);
      state.objects.splice(idx - 1, 0, item);
    } else if (dir === 'top' && idx < state.objects.length - 1) {
      state.objects.splice(idx, 1);
      state.objects.push(item);
    } else if (dir === 'bottom' && idx > 0) {
      state.objects.splice(idx, 1);
      state.objects.unshift(item);
    } else {
      return;
    }
    pushHistory();
    notify();
  }

  function canUndo() {
    return historyIndex > 0;
  }

  function canRedo() {
    return historyIndex < history.length - 1;
  }

  function undo() {
    if (!canUndo()) return false;
    historyIndex--;
    state = JSON.parse(history[historyIndex]);
    if (selectedId && !getSelectedObject()) selectedId = null;
    notify();
    return true;
  }

  function redo() {
    if (!canRedo()) return false;
    historyIndex++;
    state = JSON.parse(history[historyIndex]);
    if (selectedId && !getSelectedObject()) selectedId = null;
    notify();
    return true;
  }

  function isLightHex(hex) {
    var h = String(hex || '#FFFFFF').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.substr(0, 2), 16) || 0;
    var g = parseInt(h.substr(2, 2), 16) || 0;
    var b = parseInt(h.substr(4, 2), 16) || 0;
    return 0.299 * r + 0.587 * g + 0.114 * b > 152;
  }

  function applyColorPalette(palette, swapPrimarySecondary) {
    if (!palette) return;
    var baseCol = swapPrimarySecondary ? palette.secondary : palette.base;
    var secCol = swapPrimarySecondary ? palette.base : palette.secondary;
    var pktCol = swapPrimarySecondary ? palette.base : (palette.pocket || secCol);
    var accentCol = palette.accent || secCol;
    var trimCol = palette.trim || '#18181B';

    state.vest.baseColor = baseCol;
    state.vest.yokeColor = secCol;
    state.vest.backYokeColor = secCol;
    state.vest.collarOuterColor = trimCol;
    state.vest.collarInnerColor = secCol;
    state.vest.bindingColor = secCol;
    state.vest.zipperPullColor = accentCol;

    var objs = state.objects || [];
    for (var i = 0; i < objs.length; i++) {
      var o = objs[i];
      if (!o.props) o.props = {};
      if (o.type === 'shape') {
        o.props.fillColor = secCol;
        o.props.strokeColor = trimCol;
      } else if (o.type === 'pocket') {
        o.props.fillColor = pktCol;
        o.props.flapColor = NS.shadeColor ? NS.shadeColor(pktCol, -7) : pktCol;
        o.props.strokeColor = trimCol;
        o.props.accentColor = accentCol;
      } else if (o.type === 'stripe') {
        if (o.props.variant === 'reflective') {
          o.props.color = accentCol;
          o.props.secondaryColor = '#FFFFFF';
        } else {
          o.props.color = accentCol;
          o.props.secondaryColor = secCol;
        }
        o.props.strokeColor = trimCol;
      }
    }

    // Recompute high-contrast text color against shape behind it or vest base
    for (var j = 0; j < objs.length; j++) {
      var tx = objs[j];
      if (tx.type !== 'text') continue;
      var cx = tx.x + tx.w / 2;
      var cy = tx.y + tx.h / 2;
      var bgCol = baseCol;
      for (var k = 0; k < objs.length; k++) {
        var shp = objs[k];
        if (shp.type === 'shape' && shp.side === tx.side && shp.visible !== false) {
          if (cx >= shp.x && cx <= shp.x + shp.w && cy >= shp.y && cy <= shp.y + shp.h) {
            bgCol = shp.props.fillColor || secCol;
          }
        }
      }
      tx.props.color = isLightHex(bgCol) ? (palette.textOnLight || '#18181B') : (palette.textOnDark || '#FFFFFF');
    }

    state.paletteInfo = {
      id: palette.id || '',
      name: palette.name || 'Palette',
      franchise: palette.franchise || '',
      colors: [baseCol, secCol, accentCol]
    };

    pushHistory();
    notify();
  }

  function clearAllObjects() {
    if (!state.objects.length) return;
    state.objects = [];
    selectedId = null;
    pushHistory();
    notify();
  }

  function createDarmawidyaTemplate(isCreamMonochrome) {
    var kknLogo = findPresetUri('tema2_icon');
    var baseCol = isCreamMonochrome ? '#EAE2D0' : '#6D232E';
    var yokeCol = '#EAE2D0';
    var bandCol = '#B8AD96';
    var borderCol = '#4A4236';
    var titleCol = isCreamMonochrome ? '#3E2723' : '#18181B';
    return {
      projectName: isCreamMonochrome ? 'Mockup 2: Full Cream Minimalis' : 'Mockup 1: Darmawidya Maroon',
      viewMode: 'dual',
      vest: defaultVestConfig({
        baseColor: baseCol,
        yokeEnabled: false,
        backYokeEnabled: false,
        collarOuterColor: '#EAE2D0',
        collarInnerColor: '#B5AC99',
        bindingColor: '#EAE2D0',
        zipperColor: '#18181B',
        zipperTeethColor: '#D4D4D8',
        zipperPullColor: '#52525B',
        fabric: 'drill',
        collarStyle: 'v_neck',
        closureType: 'zipper',
        silhouette: 'j_curve',
        centerBinding: true,
        showCollar: true,
        showClosure: true,
        showBinding: true
      }),
      objects: [
        {
          id: makeId('shp'), name: 'Panel Atas Depan (Yoke)', type: 'shape', side: 'front',
          x: 50, y: 36, w: 460, h: 170, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true,
          props: { variant: 'rect', fillColor: yokeCol, strokeColor: borderCol, strokeWidth: 0, borderRadius: 0 }
        },
        {
          id: makeId('shp'), name: 'Panel Atas Punggung (Yoke)', type: 'shape', side: 'back',
          x: 50, y: 36, w: 460, h: 158, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true,
          props: { variant: 'rect', fillColor: yokeCol, strokeColor: borderCol, strokeWidth: 0, borderRadius: 0 }
        },
        {
          id: makeId('str'), name: 'Pita Pembatas Dada', type: 'stripe', side: 'front',
          x: 68, y: 198, w: 424, h: 14, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true,
          props: { variant: 'band', color: bandCol, secondaryColor: yokeCol, strokeColor: borderCol }
        },
        {
          id: makeId('str'), name: 'Pita Pinggang Depan', type: 'stripe', side: 'front',
          x: 68, y: 374, w: 424, h: 14, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true,
          props: { variant: 'band', color: bandCol, secondaryColor: yokeCol, strokeColor: borderCol }
        },
        {
          id: makeId('pat'), name: 'Tab Bahu Kanan', type: 'patch', side: 'front',
          x: 132, y: 66, w: 18, h: 36, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false,
          props: { variant: 'shoulder_loop', fillColor: bandCol, strokeColor: borderCol, textColor: '#18181B', label: '' }
        },
        {
          id: makeId('pat'), name: 'Tab Bahu Kiri', type: 'patch', side: 'front',
          x: 410, y: 66, w: 18, h: 36, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false,
          props: { variant: 'shoulder_loop', fillColor: bandCol, strokeColor: borderCol, textColor: '#18181B', label: '' }
        },
        {
          id: makeId('pkt'), name: 'Saku Dada Kanan', type: 'pocket', side: 'front',
          x: 120, y: 234, w: 116, h: 112, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true,
          props: { variant: 'flap_box', fillColor: yokeCol, flapColor: '#E2D8C3', strokeColor: borderCol, accentColor: bandCol, stitching: true }
        },
        {
          id: makeId('pkt'), name: 'Saku Dada Kiri', type: 'pocket', side: 'front',
          x: 324, y: 234, w: 116, h: 112, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true,
          props: { variant: 'flap_box', fillColor: yokeCol, flapColor: '#E2D8C3', strokeColor: borderCol, accentColor: bandCol, stitching: true }
        },
        {
          id: makeId('pkt'), name: 'Saku Bawah Kanan', type: 'pocket', side: 'front',
          x: 110, y: 416, w: 132, h: 152, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true,
          props: { variant: 'cargo_3d', fillColor: yokeCol, flapColor: '#E2D8C3', strokeColor: borderCol, accentColor: bandCol, stitching: true }
        },
        {
          id: makeId('pkt'), name: 'Saku Bawah Kiri', type: 'pocket', side: 'front',
          x: 318, y: 416, w: 132, h: 152, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true,
          props: { variant: 'cargo_3d', fillColor: yokeCol, flapColor: '#E2D8C3', strokeColor: borderCol, accentColor: bandCol, stitching: true }
        },
        {
          id: makeId('pat'), name: 'Strap Kancing Tengah', type: 'patch', side: 'front',
          x: 245, y: 290, w: 66, h: 32, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false,
          props: { variant: 'snap_strap', fillColor: yokeCol, strokeColor: borderCol, textColor: '#18181B', label: '' }
        },
        {
          id: makeId('pat'), name: 'Nametag Dada Kanan', type: 'patch', side: 'front',
          x: 126, y: 150, w: 104, h: 28, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false,
          props: { variant: 'velcro_rect', fillColor: yokeCol, strokeColor: borderCol, textColor: titleCol, label: 'MUFID' }
        },
        {
          id: makeId('img'), name: 'Logo KKN (Dada Kiri)', type: 'image', side: 'front',
          x: 356, y: 118, w: 62, h: 62, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false,
          props: { category: 'logo_kkn', src: kknLogo, fit: 'contain' }
        },
        {
          id: makeId('txt'), name: 'Judul Punggung', type: 'text', side: 'back',
          x: 110, y: 100, w: 340, h: 42, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false,
          props: { text: 'KKN-U 2026', fontFamily: 'Cinzel', fontSize: 30, fontWeight: '700', fontStyle: 'normal', color: titleCol, align: 'center', letterSpacing: 1 }
        },
        {
          id: makeId('txt'), name: 'Subjudul Punggung', type: 'text', side: 'back',
          x: 110, y: 146, w: 340, h: 28, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false,
          props: { text: 'Desa Tanahbaya • Randudongkal', fontFamily: 'Plus Jakarta Sans', fontSize: 13, fontWeight: '700', fontStyle: 'normal', color: titleCol, align: 'center', letterSpacing: 0.5 }
        }
      ]
    };
  }

  function createCandiTacticalTemplate() {
    var kknLogo = findPresetUri('tema2_icon');
    return {
      projectName: 'Mockup 3: Hitam-Cream Tactical',
      viewMode: 'dual',
      vest: defaultVestConfig({
        baseColor: '#E5DEC9',
        yokeEnabled: false,
        backYokeEnabled: false,
        collarOuterColor: '#1E1E22',
        collarInnerColor: '#D8D0BA',
        bindingColor: '#1E1E22',
        zipperColor: '#111113',
        zipperPullColor: '#27272A',
        fabric: 'drill',
        collarStyle: 'v_neck',
        closureType: 'zipper',
        silhouette: 'straight',
        centerBinding: false,
        showCollar: true,
        showClosure: true,
        showBinding: true
      }),
      objects: [
        {
          id: makeId('shp'), name: 'Panel Atas Hitam Depan', type: 'shape', side: 'front',
          x: 50, y: 36, w: 460, h: 232, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true,
          props: { variant: 'rect', fillColor: '#232328', strokeColor: '#111113', strokeWidth: 0, borderRadius: 0 }
        },
        {
          id: makeId('shp'), name: 'Panel Atas Hitam Punggung', type: 'shape', side: 'back',
          x: 50, y: 36, w: 460, h: 220, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true,
          props: { variant: 'rect', fillColor: '#232328', strokeColor: '#111113', strokeWidth: 0, borderRadius: 0 }
        },
        {
          id: makeId('str'), name: 'List Reflektif Silver Depan', type: 'stripe', side: 'front',
          x: 68, y: 266, w: 424, h: 18, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true,
          props: { variant: 'reflective', color: '#D4D4D8', secondaryColor: '#FFFFFF', strokeColor: '#71717A' }
        },
        {
          id: makeId('str'), name: 'List Reflektif Silver Punggung', type: 'stripe', side: 'back',
          x: 68, y: 254, w: 424, h: 18, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true,
          props: { variant: 'reflective', color: '#D4D4D8', secondaryColor: '#FFFFFF', strokeColor: '#71717A' }
        },
        {
          id: makeId('pkt'), name: 'Saku Resleting Dada Kanan', type: 'pocket', side: 'front',
          x: 112, y: 356, w: 140, h: 32, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true,
          props: { variant: 'zip_horiz', fillColor: '#E5DEC9', flapColor: '#D6CEB8', strokeColor: '#1E1E22', accentColor: '#1E1E22', stitching: true }
        },
        {
          id: makeId('pkt'), name: 'Saku Resleting Dada Kiri', type: 'pocket', side: 'front',
          x: 308, y: 356, w: 140, h: 32, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true,
          props: { variant: 'zip_horiz', fillColor: '#E5DEC9', flapColor: '#D6CEB8', strokeColor: '#1E1E22', accentColor: '#1E1E22', stitching: true }
        },
        {
          id: makeId('pkt'), name: 'Saku Cargo Slit Kanan', type: 'pocket', side: 'front',
          x: 112, y: 408, w: 140, h: 158, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true,
          props: { variant: 'ref_slit_tab', fillColor: '#E5DEC9', flapColor: '#DDD5BE', strokeColor: '#1E1E22', accentColor: '#1E1E22', stitching: true }
        },
        {
          id: makeId('pkt'), name: 'Saku Cargo Slit Kiri', type: 'pocket', side: 'front',
          x: 308, y: 408, w: 140, h: 158, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true,
          props: { variant: 'ref_slit_tab', fillColor: '#E5DEC9', flapColor: '#DDD5BE', strokeColor: '#1E1E22', accentColor: '#1E1E22', stitching: true }
        },
        {
          id: makeId('pat'), name: 'Strap Kancing Tengah', type: 'patch', side: 'front',
          x: 245, y: 294, w: 66, h: 32, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false,
          props: { variant: 'snap_strap', fillColor: '#E5DEC9', strokeColor: '#1E1E22', textColor: '#18181B', label: '' }
        },
        {
          id: makeId('pat'), name: 'Nametag Nama & Divisi', type: 'patch', side: 'front',
          x: 120, y: 175, w: 108, h: 36, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false,
          props: { variant: 'velcro_rect', fillColor: '#232328', strokeColor: '#FFFFFF', textColor: '#FFFFFF', label: 'NAMA / DIVISI' }
        },
        {
          id: makeId('img'), name: 'Logo KKN (Dada Kiri)', type: 'image', side: 'front',
          x: 348, y: 155, w: 72, h: 72, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false,
          props: { category: 'logo_kkn', src: kknLogo, fit: 'contain' }
        },
        {
          id: makeId('txt'), name: 'Judul Punggung Besar', type: 'text', side: 'back',
          x: 100, y: 128, w: 360, h: 52, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false,
          props: { text: 'KKN TANAHBAYA', fontFamily: 'Cinzel', fontSize: 34, fontWeight: '700', fontStyle: 'normal', color: '#FFFFFF', align: 'center', letterSpacing: 1.5 }
        },
        {
          id: makeId('txt'), name: 'Subjudul Punggung', type: 'text', side: 'back',
          x: 110, y: 186, w: 340, h: 28, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false,
          props: { text: 'TIM PENGABDIAN DESA TAHUN 2026', fontFamily: 'Plus Jakarta Sans', fontSize: 12, fontWeight: '700', fontStyle: 'normal', color: '#E4E4E7', align: 'center', letterSpacing: 1.2 }
        },
        {
          id: makeId('txt'), name: 'Label Supported By', type: 'text', side: 'back',
          x: 180, y: 292, w: 200, h: 24, rotation: 0, opacity: 0.85, locked: false, visible: true, clipToVest: false,
          props: { text: 'supported by', fontFamily: 'Plus Jakarta Sans', fontSize: 11, fontWeight: '700', fontStyle: 'normal', color: '#27272A', align: 'center', letterSpacing: 0.4 }
        }
      ]
    };
  }

  function createCargoTwoToneTemplate() {
    var kknLogo = findPresetUri('tema2_icon');
    var cream = '#E8DEC8';
    var maroon = '#6B1D2A';
    var dark = '#3D1018';
    return {
      projectName: 'Mockup 4: Cream-Maroon Cargo Two-Tone',
      viewMode: 'dual',
      vest: defaultVestConfig({
        baseColor: cream,
        yokeEnabled: false,
        backYokeEnabled: false,
        collarOuterColor: cream,
        collarInnerColor: '#D9CEB6',
        bindingColor: maroon,
        zipperColor: '#DCD2BC',
        zipperTeethColor: '#B5AA94',
        zipperPullColor: maroon,
        fabric: 'drill',
        collarStyle: 'stand_up_full',
        closureType: 'zipper',
        silhouette: 'straight',
        centerBinding: false,
        showCollar: true,
        showClosure: true,
        showBinding: false
      }),
      objects: [
        { id: makeId('shp'), name: 'Panel Pundak Kanan', type: 'shape', side: 'front', x: 52, y: 36, w: 158, h: 122, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'shoulder_cap', fillColor: maroon, strokeColor: dark, strokeWidth: 0, borderRadius: 0, flipX: false, flipY: false } },
        { id: makeId('shp'), name: 'Panel Pundak Kiri', type: 'shape', side: 'front', x: 350, y: 36, w: 158, h: 122, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'shoulder_cap', fillColor: maroon, strokeColor: dark, strokeWidth: 0, borderRadius: 0, flipX: true, flipY: false } },
        { id: makeId('shp'), name: 'Yoke Punggung Maroon', type: 'shape', side: 'back', x: 50, y: 36, w: 460, h: 164, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'rect', fillColor: maroon, strokeColor: dark, strokeWidth: 0, borderRadius: 0 } },
        { id: makeId('pat'), name: 'Storm Flap Punggung', type: 'patch', side: 'back', x: 86, y: 198, w: 388, h: 30, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'back_vent_flap', fillColor: cream, strokeColor: '#A89B82', textColor: maroon, label: '' } },
        { id: makeId('pkt'), name: 'Saku Zip Dada Kanan', type: 'pocket', side: 'front', x: 118, y: 224, w: 122, h: 32, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'zip_horiz', fillColor: cream, flapColor: '#DFD4BC', strokeColor: '#8F836C', accentColor: '#8F836C', stitching: true } },
        { id: makeId('pkt'), name: 'Saku Zip Dada Kiri', type: 'pocket', side: 'front', x: 320, y: 224, w: 122, h: 32, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'zip_horiz', fillColor: cream, flapColor: '#DFD4BC', strokeColor: '#8F836C', accentColor: '#8F836C', stitching: true } },
        { id: makeId('str'), name: 'List Maroon Kanan', type: 'stripe', side: 'front', x: 66, y: 356, w: 176, h: 18, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'band', color: maroon, secondaryColor: cream, strokeColor: dark } },
        { id: makeId('str'), name: 'List Maroon Kiri', type: 'stripe', side: 'front', x: 318, y: 356, w: 176, h: 18, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'band', color: maroon, secondaryColor: cream, strokeColor: dark } },
        { id: makeId('pkt'), name: 'Cargo Two-Tone Kanan', type: 'pocket', side: 'front', x: 112, y: 404, w: 134, h: 154, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'cargo_twotone_snap', fillColor: cream, flapColor: maroon, strokeColor: dark, accentColor: '#71717A', stitching: true } },
        { id: makeId('pkt'), name: 'Cargo Two-Tone Kiri', type: 'pocket', side: 'front', x: 314, y: 404, w: 134, h: 154, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'cargo_twotone_snap', fillColor: cream, flapColor: maroon, strokeColor: dark, accentColor: '#71717A', stitching: true } },
        { id: makeId('pat'), name: 'Gesper Kanan Atas', type: 'patch', side: 'front', x: 62, y: 454, w: 34, h: 18, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { variant: 'side_buckle', fillColor: maroon, strokeColor: '#18181B', textColor: '#FFF', label: '' } },
        { id: makeId('pat'), name: 'Gesper Kanan Bawah', type: 'patch', side: 'front', x: 62, y: 506, w: 34, h: 18, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { variant: 'side_buckle', fillColor: maroon, strokeColor: '#18181B', textColor: '#FFF', label: '' } },
        { id: makeId('pat'), name: 'Gesper Kiri Atas', type: 'patch', side: 'front', x: 464, y: 454, w: 34, h: 18, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { variant: 'side_buckle', fillColor: maroon, strokeColor: '#18181B', textColor: '#FFF', label: '' } },
        { id: makeId('pat'), name: 'Gesper Kiri Bawah', type: 'patch', side: 'front', x: 464, y: 506, w: 34, h: 18, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { variant: 'side_buckle', fillColor: maroon, strokeColor: '#18181B', textColor: '#FFF', label: '' } },
        { id: makeId('img'), name: 'Logo Dada Kiri', type: 'image', side: 'front', x: 356, y: 120, w: 56, h: 56, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { category: 'logo_kkn', src: kknLogo, fit: 'contain' } },
        { id: makeId('pat'), name: 'D-Ring Dada', type: 'patch', side: 'front', x: 372, y: 178, w: 24, h: 28, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { variant: 'd_ring', fillColor: '#18181B', strokeColor: '#18181B', textColor: '#FFF', label: '' } },
        { id: makeId('txt'), name: 'Judul KKN Punggung', type: 'text', side: 'back', x: 110, y: 118, w: 340, h: 48, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { text: 'KKN UMP', fontFamily: 'Oswald', fontSize: 40, fontWeight: '700', fontStyle: 'normal', color: cream, align: 'center', letterSpacing: 3 } },
        { id: makeId('txt'), name: 'Desa Tanahbaya Punggung', type: 'text', side: 'back', x: 110, y: 244, w: 340, h: 38, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { text: 'DESA TANAHBAYA', fontFamily: 'Plus Jakarta Sans', fontSize: 22, fontWeight: '800', fontStyle: 'normal', color: maroon, align: 'center', letterSpacing: 2 } }
      ]
    };
  }

  function addEditableTypoLayout(layoutId, side) {
    var targetSide = side || (state.viewMode === 'front' ? 'front' : 'back');
    var bgLight = isLightHex(state.vest.baseColor);
    var col = bgLight ? '#18181B' : '#F8F5EE';
    var items = [];

    if (layoutId === 'layout_groovy') {
      items = [
        { name: 'Label Atas (Edit)', type: 'text', side: targetSide, x: 250, y: 154, w: 150, h: 24, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { text: 'KKN DESA', fontFamily: 'Plus Jakarta Sans', fontSize: 12, fontWeight: '800', fontStyle: 'normal', color: col, align: 'right', letterSpacing: 2 } },
        { name: 'Teks Utama Groovy (Edit)', type: 'text', side: targetSide, x: 96, y: 174, w: 368, h: 68, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { text: 'Nama Desa', fontFamily: 'Shrikhand', fontSize: 50, fontWeight: '400', fontStyle: 'normal', color: col, align: 'center', letterSpacing: 0.5 } },
        { name: 'Tahun (Edit)', type: 'text', side: targetSide, x: 114, y: 234, w: 90, h: 26, rotation: 0, opacity: 0.9, locked: false, visible: true, clipToVest: false, props: { text: '2026', fontFamily: 'Georgia', fontSize: 16, fontWeight: '700', fontStyle: 'italic', color: col, align: 'left', letterSpacing: 1 } },
        { name: 'Subjudul Kampus (Edit)', type: 'text', side: targetSide, x: 100, y: 262, w: 360, h: 26, rotation: 0, opacity: 0.9, locked: false, visible: true, clipToVest: false, props: { text: 'NAMA UNIVERSITAS KAMU', fontFamily: 'Plus Jakarta Sans', fontSize: 12, fontWeight: '700', fontStyle: 'normal', color: col, align: 'center', letterSpacing: 2.2 } }
      ];
    } else if (layoutId === 'layout_editorial') {
      items = [
        { name: 'Baris 1 Editorial (Edit)', type: 'text', side: targetSide, x: 110, y: 150, w: 180, h: 46, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { text: 'Desa', fontFamily: 'Cormorant Garamond', fontSize: 42, fontWeight: '700', fontStyle: 'italic', color: col, align: 'left', letterSpacing: 1 } },
        { name: 'Garis Ornamen Lengkung', type: 'stripe', side: targetSide, x: 250, y: 174, w: 170, h: 6, rotation: 0, opacity: 0.85, locked: false, visible: true, clipToVest: false, props: { variant: 'band', color: col, secondaryColor: col, strokeColor: col, curve: 18 } },
        { name: 'Baris 2 Utama (Edit)', type: 'text', side: targetSide, x: 96, y: 196, w: 368, h: 58, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { text: 'Nama Desa', fontFamily: 'Cinzel', fontSize: 44, fontWeight: '700', fontStyle: 'normal', color: col, align: 'center', letterSpacing: 2 } },
        { name: 'Subjudul Lokasi (Edit)', type: 'text', side: targetSide, x: 100, y: 260, w: 360, h: 26, rotation: 0, opacity: 0.9, locked: false, visible: true, clipToVest: false, props: { text: 'KKN • KECAMATAN • 2026', fontFamily: 'Plus Jakarta Sans', fontSize: 12, fontWeight: '700', fontStyle: 'normal', color: col, align: 'center', letterSpacing: 2.5 } }
      ];
    } else if (layoutId === 'layout_episode') {
      items = [
        { name: 'Episode (Edit)', type: 'text', side: targetSide, x: 140, y: 148, w: 280, h: 36, rotation: -5, opacity: 1, locked: false, visible: true, clipToVest: false, props: { text: 'Episode', fontFamily: 'Cormorant Garamond', fontSize: 30, fontWeight: '700', fontStyle: 'italic', color: col, align: 'center', letterSpacing: 1 } },
        { name: 'Nama Desa Swash (Edit)', type: 'text', side: targetSide, x: 90, y: 180, w: 380, h: 64, rotation: -5, opacity: 1, locked: false, visible: true, clipToVest: false, props: { text: 'Nama Desa', fontFamily: 'Berkshire Swash', fontSize: 50, fontWeight: '400', fontStyle: 'normal', color: col, align: 'center', letterSpacing: 0 } },
        { name: 'Periode KKN (Edit)', type: 'text', side: targetSide, x: 120, y: 250, w: 320, h: 24, rotation: -5, opacity: 0.9, locked: false, visible: true, clipToVest: false, props: { text: 'KKN PERIODE 2026', fontFamily: 'Plus Jakarta Sans', fontSize: 12, fontWeight: '700', fontStyle: 'normal', color: col, align: 'center', letterSpacing: 2 } }
      ];
    } else {
      // layout_artnouveau
      items = [
        { name: 'Baris Atas (Edit)', type: 'text', side: targetSide, x: 120, y: 146, w: 320, h: 42, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { text: 'DESA', fontFamily: 'Cinzel Decorative', fontSize: 32, fontWeight: '700', fontStyle: 'normal', color: col, align: 'center', letterSpacing: 8 } },
        { name: 'Baris Utama (Edit)', type: 'text', side: targetSide, x: 86, y: 188, w: 388, h: 54, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { text: 'NAMA DESA', fontFamily: 'Cinzel Decorative', fontSize: 40, fontWeight: '700', fontStyle: 'normal', color: col, align: 'center', letterSpacing: 3 } },
        { name: 'Garis Bawah Lengkung', type: 'stripe', side: targetSide, x: 130, y: 248, w: 300, h: 4, rotation: 0, opacity: 0.85, locked: false, visible: true, clipToVest: false, props: { variant: 'band', color: col, secondaryColor: col, strokeColor: col, curve: -12 } },
        { name: 'Subjudul Bawah (Edit)', type: 'text', side: targetSide, x: 110, y: 262, w: 340, h: 24, rotation: 0, opacity: 0.9, locked: false, visible: true, clipToVest: false, props: { text: 'KKN • PERIODE 2026', fontFamily: 'Plus Jakarta Sans', fontSize: 12, fontWeight: '700', fontStyle: 'normal', color: col, align: 'center', letterSpacing: 3 } }
      ];
    }

    var lastId = null;
    for (var i = 0; i < items.length; i++) {
      var obj = items[i];
      obj.id = makeId(obj.type === 'stripe' ? 'str' : 'txt');
      state.objects.push(obj);
      lastId = obj.id;
    }
    selectedId = lastId;
    pushHistory();
    notify();
  }

  function loadTemplate(kind) {
    if (kind === 'blank') {
      state = createBlankTemplate();
    } else if (kind === 'empty_clean') {
      state = createBlankTemplate();
      state.objects = [];
      state.projectName = 'Vest Polos Tanpa Elemen';
    } else if (kind === 'darmawidya_maroon') {
      state = createDarmawidyaTemplate(false);
    } else if (kind === 'darmawidya_cream') {
      state = createDarmawidyaTemplate(true);
    } else if (kind === 'candi_tactical') {
      state = createCandiTacticalTemplate();
    } else if (kind === 'cargo_twotone_cream') {
      state = createCargoTwoToneTemplate();
    } else {
      state = createSampleTemplate();
    }
    selectedId = null;
    pushHistory();
    notify();
  }

  function findTypoUri(id) {
    var list = NS.TYPO_PRESETS || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i].dataUri;
    }
    return '';
  }

  function applyPatternLayout(patternId, palette, swapPrimarySecondary) {
    var pal = palette || (NS.COLOR_PALETTES && NS.COLOR_PALETTES[0]) || {
      name: 'Ivy League', base: '#713B48', secondary: '#E9E0CC', accent: '#3D634D', trim: '#47222B', pocket: '#E9E0CC', textOnDark: '#F5EFE2', textOnLight: '#47222B'
    };
    var c60 = swapPrimarySecondary ? pal.secondary : pal.base;
    var c30 = swapPrimarySecondary ? pal.base : pal.secondary;
    var c10 = pal.accent || c30;
    var trim = pal.trim || '#18181B';
    var txtOn60 = isLightHex(c60) ? (pal.textOnLight || '#18181B') : (pal.textOnDark || '#FFFFFF');
    var txtOn30 = isLightHex(c30) ? (pal.textOnLight || '#18181B') : (pal.textOnDark || '#FFFFFF');
    var kknLogo = findPresetUri('tema2_icon');
    var umpLogo = findPresetUri('ump_biru');
    var objs = [];
    var vestOverrides = {
      baseColor: c60,
      collarOuterColor: trim,
      collarInnerColor: c30,
      bindingColor: c30,
      zipperColor: '#18181B',
      zipperPullColor: c10,
      fabric: 'drill',
      collarStyle: 'v_neck',
      closureType: 'zipper',
      silhouette: 'j_curve',
      centerBinding: false,
      showCollar: true,
      showClosure: true,
      showBinding: true
    };

    if (patternId === 'pola_strawberry_matcha') {
      vestOverrides.collarStyle = 'v_neck';
      vestOverrides.silhouette = 'straight';
      vestOverrides.bindingColor = c30;
      objs = [
        { id: makeId('shp'), name: 'Yoke Atas Depan', type: 'shape', side: 'front', x: 50, y: 36, w: 460, h: 175, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'rect', fillColor: c30, strokeColor: trim, strokeWidth: 0, borderRadius: 0 } },
        { id: makeId('shp'), name: 'Yoke Atas Punggung', type: 'shape', side: 'back', x: 50, y: 36, w: 460, h: 165, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'rect', fillColor: c30, strokeColor: trim, strokeWidth: 0, borderRadius: 0 } },
        { id: makeId('pkt'), name: 'Saku Dada Kanan', type: 'pocket', side: 'front', x: 118, y: 224, w: 120, h: 118, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'flap_box', fillColor: c60, flapColor: c10, strokeColor: trim, accentColor: c30, stitching: true } },
        { id: makeId('pkt'), name: 'Saku Dada Kiri', type: 'pocket', side: 'front', x: 322, y: 224, w: 120, h: 118, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'flap_box', fillColor: c60, flapColor: c10, strokeColor: trim, accentColor: c30, stitching: true } },
        { id: makeId('pat'), name: 'D-Ring Kanan', type: 'patch', side: 'front', x: 165, y: 356, w: 26, h: 32, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { variant: 'd_ring', fillColor: c30, strokeColor: trim, textColor: '#FFFFFF', label: '' } },
        { id: makeId('pat'), name: 'D-Ring Kiri', type: 'patch', side: 'front', x: 369, y: 356, w: 26, h: 32, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { variant: 'd_ring', fillColor: c30, strokeColor: trim, textColor: '#FFFFFF', label: '' } },
        { id: makeId('pkt'), name: 'Saku Cargo Bawah Kanan', type: 'pocket', side: 'front', x: 110, y: 404, w: 134, h: 156, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'cargo_twotone_snap', fillColor: c60, flapColor: c10, strokeColor: trim, accentColor: c30, stitching: true } },
        { id: makeId('pkt'), name: 'Saku Cargo Bawah Kiri', type: 'pocket', side: 'front', x: 316, y: 404, w: 134, h: 156, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'cargo_twotone_snap', fillColor: c60, flapColor: c10, strokeColor: trim, accentColor: c30, stitching: true } },
        { id: makeId('pat'), name: 'Nametag Dada', type: 'patch', side: 'front', x: 332, y: 166, w: 96, h: 24, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { variant: 'velcro_rect', fillColor: '#FFFFFF', strokeColor: trim, textColor: trim, label: 'NAMA' } },
        { id: makeId('img'), name: 'Logo KKN Dada', type: 'image', side: 'front', x: 350, y: 98, w: 60, h: 60, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { category: 'logo_kkn', src: kknLogo, fit: 'contain' } },
        { id: makeId('txt'), name: 'Episode Tanahbaya', type: 'text', side: 'back', x: 100, y: 94, w: 360, h: 62, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { text: 'Desa Tanahbaya', fontFamily: 'Berkshire Swash', fontSize: 42, fontWeight: '400', fontStyle: 'normal', color: txtOn30, align: 'center', letterSpacing: 0.5 } },
        { id: makeId('txt'), name: 'Subjudul KKN', type: 'text', side: 'back', x: 110, y: 222, w: 340, h: 30, rotation: 0, opacity: 0.9, locked: false, visible: true, clipToVest: false, props: { text: 'KKN UMP • PERIODE 2026', fontFamily: 'Plus Jakarta Sans', fontSize: 13, fontWeight: '700', fontStyle: 'normal', color: txtOn60, align: 'center', letterSpacing: 2 } }
      ];
    } else if (patternId === 'pola_yoke_lengkung') {
      vestOverrides.collarStyle = 'stand_up_full';
      vestOverrides.silhouette = 'straight';
      vestOverrides.collarOuterColor = c30;
      vestOverrides.bindingColor = trim;
      objs = [
        { id: makeId('shp'), name: 'Yoke Lengkung Depan', type: 'shape', side: 'front', x: 50, y: 36, w: 460, h: 175, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'rect', fillColor: c30, strokeColor: trim, strokeWidth: 0, borderRadius: 0, curve: -48 } },
        { id: makeId('shp'), name: 'Yoke Lengkung Punggung', type: 'shape', side: 'back', x: 50, y: 36, w: 460, h: 195, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'rect', fillColor: c30, strokeColor: trim, strokeWidth: 0, borderRadius: 0, curve: -58 } },
        { id: makeId('pkt'), name: 'Saku Dada Zip Kanan', type: 'pocket', side: 'front', x: 118, y: 245, w: 120, h: 42, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'zip_horiz', fillColor: c60, flapColor: c10, strokeColor: trim, accentColor: trim, stitching: true } },
        { id: makeId('pkt'), name: 'Saku Dada Zip Kiri', type: 'pocket', side: 'front', x: 322, y: 245, w: 120, h: 42, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'zip_horiz', fillColor: c60, flapColor: c10, strokeColor: trim, accentColor: trim, stitching: true } },
        { id: makeId('pkt'), name: 'Saku Miring Kanan', type: 'pocket', side: 'front', x: 114, y: 430, w: 34, h: 124, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'slanted_welt_trim', fillColor: c60, flapColor: c30, strokeColor: trim, accentColor: c10, stitching: true } },
        { id: makeId('pkt'), name: 'Saku Miring Kiri', type: 'pocket', side: 'front', x: 412, y: 430, w: 34, h: 124, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'slanted_welt_trim', fillColor: c60, flapColor: c30, strokeColor: trim, accentColor: c10, stitching: true } },
        { id: makeId('img'), name: 'Logo KKN Dada', type: 'image', side: 'front', x: 356, y: 126, w: 62, h: 62, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { category: 'logo_kkn', src: kknLogo, fit: 'contain' } },
        { id: makeId('txt'), name: 'Label Episode', type: 'text', side: 'back', x: 140, y: 86, w: 280, h: 32, rotation: -6, opacity: 1, locked: false, visible: true, clipToVest: false, props: { text: 'Episode', fontFamily: 'Cormorant Garamond', fontSize: 28, fontWeight: '700', fontStyle: 'italic', color: txtOn30, align: 'center', letterSpacing: 1 } },
        { id: makeId('txt'), name: 'Tanahbaya Swash', type: 'text', side: 'back', x: 90, y: 116, w: 380, h: 58, rotation: -6, opacity: 1, locked: false, visible: true, clipToVest: false, props: { text: 'Tanahbaya', fontFamily: 'Berkshire Swash', fontSize: 48, fontWeight: '400', fontStyle: 'normal', color: txtOn30, align: 'center', letterSpacing: 0 } },
        { id: makeId('txt'), name: 'Periode KKN', type: 'text', side: 'back', x: 120, y: 178, w: 320, h: 24, rotation: -6, opacity: 0.9, locked: false, visible: true, clipToVest: false, props: { text: 'KKN UMP PERIODE 2026', fontFamily: 'Plus Jakarta Sans', fontSize: 11, fontWeight: '700', fontStyle: 'normal', color: txtOn30, align: 'center', letterSpacing: 1.5 } }
      ];
    } else if (patternId === 'pola_cargo_twotone') {
      vestOverrides.collarStyle = 'stand_up_full';
      vestOverrides.silhouette = 'straight';
      vestOverrides.collarOuterColor = c60;
      vestOverrides.collarInnerColor = c60;
      vestOverrides.bindingColor = c30;
      objs = [
        { id: makeId('shp'), name: 'Panel Pundak Kanan', type: 'shape', side: 'front', x: 52, y: 36, w: 158, h: 122, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'shoulder_cap', fillColor: c30, strokeColor: trim, strokeWidth: 0, borderRadius: 0, flipX: false, flipY: false } },
        { id: makeId('shp'), name: 'Panel Pundak Kiri', type: 'shape', side: 'front', x: 350, y: 36, w: 158, h: 122, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'shoulder_cap', fillColor: c30, strokeColor: trim, strokeWidth: 0, borderRadius: 0, flipX: true, flipY: false } },
        { id: makeId('shp'), name: 'Yoke Punggung Two-Tone', type: 'shape', side: 'back', x: 50, y: 36, w: 460, h: 162, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'rect', fillColor: c30, strokeColor: trim, strokeWidth: 0, borderRadius: 0 } },
        { id: makeId('pat'), name: 'Storm Flap Punggung', type: 'patch', side: 'back', x: 86, y: 196, w: 388, h: 30, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'back_vent_flap', fillColor: c60, strokeColor: trim, textColor: trim, label: '' } },
        { id: makeId('pkt'), name: 'Zip Dada Kanan', type: 'pocket', side: 'front', x: 118, y: 224, w: 122, h: 32, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'zip_horiz', fillColor: c60, flapColor: c60, strokeColor: trim, accentColor: trim, stitching: true } },
        { id: makeId('pkt'), name: 'Zip Dada Kiri', type: 'pocket', side: 'front', x: 320, y: 224, w: 122, h: 32, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'zip_horiz', fillColor: c60, flapColor: c60, strokeColor: trim, accentColor: trim, stitching: true } },
        { id: makeId('str'), name: 'List Aksen Kanan', type: 'stripe', side: 'front', x: 66, y: 356, w: 176, h: 18, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'band', color: c30, secondaryColor: c10, strokeColor: trim } },
        { id: makeId('str'), name: 'List Aksen Kiri', type: 'stripe', side: 'front', x: 318, y: 356, w: 176, h: 18, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'band', color: c30, secondaryColor: c10, strokeColor: trim } },
        { id: makeId('pkt'), name: 'Cargo Two-Tone Kanan', type: 'pocket', side: 'front', x: 112, y: 404, w: 134, h: 154, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'cargo_twotone_snap', fillColor: c60, flapColor: c30, strokeColor: trim, accentColor: c10, stitching: true } },
        { id: makeId('pkt'), name: 'Cargo Two-Tone Kiri', type: 'pocket', side: 'front', x: 314, y: 404, w: 134, h: 154, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'cargo_twotone_snap', fillColor: c60, flapColor: c30, strokeColor: trim, accentColor: c10, stitching: true } },
        { id: makeId('pat'), name: 'Gesper Kanan Atas', type: 'patch', side: 'front', x: 62, y: 454, w: 34, h: 18, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { variant: 'side_buckle', fillColor: c30, strokeColor: trim, textColor: '#FFF', label: '' } },
        { id: makeId('pat'), name: 'Gesper Kanan Bawah', type: 'patch', side: 'front', x: 62, y: 506, w: 34, h: 18, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { variant: 'side_buckle', fillColor: c30, strokeColor: trim, textColor: '#FFF', label: '' } },
        { id: makeId('pat'), name: 'Gesper Kiri Atas', type: 'patch', side: 'front', x: 464, y: 454, w: 34, h: 18, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { variant: 'side_buckle', fillColor: c30, strokeColor: trim, textColor: '#FFF', label: '' } },
        { id: makeId('pat'), name: 'Gesper Kiri Bawah', type: 'patch', side: 'front', x: 464, y: 506, w: 34, h: 18, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { variant: 'side_buckle', fillColor: c30, strokeColor: trim, textColor: '#FFF', label: '' } },
        { id: makeId('img'), name: 'Logo Dada Kiri', type: 'image', side: 'front', x: 356, y: 122, w: 54, h: 54, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { category: 'logo_kkn', src: kknLogo, fit: 'contain' } },
        { id: makeId('pat'), name: 'D-Ring Dada', type: 'patch', side: 'front', x: 371, y: 178, w: 24, h: 28, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { variant: 'd_ring', fillColor: '#18181B', strokeColor: '#27272A', textColor: '#FFF', label: '' } },
        { id: makeId('txt'), name: 'Judul KKN Punggung', type: 'text', side: 'back', x: 110, y: 118, w: 340, h: 48, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { text: 'KKN UMP', fontFamily: 'Oswald', fontSize: 38, fontWeight: '700', fontStyle: 'normal', color: txtOn30, align: 'center', letterSpacing: 3 } },
        { id: makeId('txt'), name: 'Nama Desa Tanahbaya', type: 'text', side: 'back', x: 110, y: 242, w: 340, h: 38, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { text: 'DESA TANAHBAYA', fontFamily: 'Plus Jakarta Sans', fontSize: 22, fontWeight: '800', fontStyle: 'normal', color: txtOn60, align: 'center', letterSpacing: 2 } }
      ];
    } else if (patternId === 'pola_diagonal_sporty') {
      vestOverrides.collarStyle = 'high_neck';
      vestOverrides.silhouette = 'straight';
      vestOverrides.collarOuterColor = c30;
      vestOverrides.bindingColor = c10;
      objs = [
        { id: makeId('shp'), name: 'Panel Diagonal Depan', type: 'shape', side: 'front', x: 50, y: 36, w: 460, h: 220, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'diag_left', fillColor: c30, strokeColor: trim, strokeWidth: 0, borderRadius: 0 } },
        { id: makeId('shp'), name: 'Panel Diagonal Punggung', type: 'shape', side: 'back', x: 50, y: 36, w: 460, h: 215, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'diag_right', fillColor: c30, strokeColor: trim, strokeWidth: 0, borderRadius: 0 } },
        { id: makeId('str'), name: 'List Aksen Sporty', type: 'stripe', side: 'front', x: 68, y: 368, w: 424, h: 14, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'double_line', color: c10, secondaryColor: c30, strokeColor: trim } },
        { id: makeId('pkt'), name: 'Saku Zip Vertikal Kanan', type: 'pocket', side: 'front', x: 118, y: 218, w: 110, h: 120, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'zip_vert', fillColor: c30, flapColor: c10, strokeColor: trim, accentColor: c10, stitching: true } },
        { id: makeId('pkt'), name: 'Saku Zip Vertikal Kiri', type: 'pocket', side: 'front', x: 332, y: 218, w: 110, h: 120, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'zip_vert', fillColor: c30, flapColor: c10, strokeColor: trim, accentColor: c10, stitching: true } },
        { id: makeId('pkt'), name: 'Saku Cargo Sporty Kanan', type: 'pocket', side: 'front', x: 112, y: 416, w: 132, h: 148, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'ref_slit_tab', fillColor: c30, flapColor: c10, strokeColor: trim, accentColor: c10, stitching: true } },
        { id: makeId('pkt'), name: 'Saku Cargo Sporty Kiri', type: 'pocket', side: 'front', x: 316, y: 416, w: 132, h: 148, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'ref_slit_tab', fillColor: c30, flapColor: c10, strokeColor: trim, accentColor: c10, stitching: true } },
        { id: makeId('txt'), name: 'DESA TANAHBAYA', type: 'text', side: 'back', x: 96, y: 114, w: 368, h: 52, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { text: 'TANAHBAYA', fontFamily: 'Cinzel Decorative', fontSize: 36, fontWeight: '700', fontStyle: 'normal', color: txtOn30, align: 'center', letterSpacing: 2 } },
        { id: makeId('txt'), name: 'Subjudul Sporty', type: 'text', side: 'back', x: 110, y: 270, w: 340, h: 28, rotation: 0, opacity: 0.9, locked: false, visible: true, clipToVest: false, props: { text: 'KKN UMP • PERIODE 2026', fontFamily: 'Space Grotesk', fontSize: 13, fontWeight: '700', fontStyle: 'normal', color: txtOn60, align: 'center', letterSpacing: 2 } }
      ];
    } else if (patternId === 'pola_minimalis_typo') {
      vestOverrides.collarStyle = 'folded_full';
      vestOverrides.silhouette = 'straight';
      vestOverrides.collarOuterColor = c60;
      vestOverrides.bindingColor = c60;
      var typoId = isLightHex(c60) ? 'tanahbaya_groovy_dark' : 'tanahbaya_groovy_light';
      var typoUri = findTypoUri(typoId);
      objs = [
        { id: makeId('pkt'), name: 'Saku Miring Kanan', type: 'pocket', side: 'front', x: 112, y: 428, w: 34, h: 124, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'slanted_welt_trim', fillColor: c60, flapColor: c30, strokeColor: trim, accentColor: c10, stitching: true } },
        { id: makeId('pkt'), name: 'Saku Miring Kiri', type: 'pocket', side: 'front', x: 414, y: 428, w: 34, h: 124, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'slanted_welt_trim', fillColor: c60, flapColor: c30, strokeColor: trim, accentColor: c10, stitching: true } },
        { id: makeId('img'), name: 'Logo KKN Dada', type: 'image', side: 'front', x: 356, y: 146, w: 62, h: 62, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { category: 'logo_kkn', src: kknLogo, fit: 'contain' } },
        { id: makeId('img'), name: 'Logo UMP Punggung', type: 'image', side: 'back', x: 212, y: 84, w: 58, h: 58, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { category: 'logo_univ', src: umpLogo, fit: 'contain' } },
        { id: makeId('img'), name: 'Logo KKN Punggung', type: 'image', side: 'back', x: 290, y: 84, w: 58, h: 58, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { category: 'logo_kkn', src: kknLogo, fit: 'contain' } },
        typoUri
          ? { id: makeId('img'), name: 'Tipografi Tanahbaya', type: 'image', side: 'back', x: 110, y: 158, w: 340, h: 190, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { category: 'typo_preset', src: typoUri, fit: 'contain' } }
          : { id: makeId('txt'), name: 'Tipografi Tanahbaya', type: 'text', side: 'back', x: 100, y: 184, w: 360, h: 64, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { text: 'Tanahbaya', fontFamily: 'Shrikhand', fontSize: 48, fontWeight: '400', fontStyle: 'normal', color: txtOn60, align: 'center', letterSpacing: 1 } }
      ];
    } else {
      // Default pola_yoke_klasik (60/30/10)
      vestOverrides.collarStyle = 'v_neck';
      vestOverrides.silhouette = 'j_curve';
      objs = [
        { id: makeId('shp'), name: 'Panel Atas Depan (Yoke)', type: 'shape', side: 'front', x: 50, y: 36, w: 460, h: 170, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'rect', fillColor: c30, strokeColor: trim, strokeWidth: 0, borderRadius: 0 } },
        { id: makeId('shp'), name: 'Panel Atas Punggung (Yoke)', type: 'shape', side: 'back', x: 50, y: 36, w: 460, h: 162, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'rect', fillColor: c30, strokeColor: trim, strokeWidth: 0, borderRadius: 0 } },
        { id: makeId('str'), name: 'Garis Pembatas Dada', type: 'stripe', side: 'front', x: 68, y: 198, w: 424, h: 14, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'band', color: c10, secondaryColor: c30, strokeColor: trim } },
        { id: makeId('str'), name: 'Garis Pembatas Punggung', type: 'stripe', side: 'back', x: 68, y: 192, w: 424, h: 14, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'band', color: c10, secondaryColor: c30, strokeColor: trim } },
        { id: makeId('pkt'), name: 'Saku Dada Kanan', type: 'pocket', side: 'front', x: 120, y: 238, w: 118, h: 118, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'flap_box', fillColor: c30, flapColor: NS.shadeColor ? NS.shadeColor(c30, -6) : c30, strokeColor: trim, accentColor: c10, stitching: true } },
        { id: makeId('pkt'), name: 'Saku Dada Kiri', type: 'pocket', side: 'front', x: 322, y: 238, w: 118, h: 118, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'flap_box', fillColor: c30, flapColor: NS.shadeColor ? NS.shadeColor(c30, -6) : c30, strokeColor: trim, accentColor: c10, stitching: true } },
        { id: makeId('pkt'), name: 'Saku Bawah Kanan', type: 'pocket', side: 'front', x: 112, y: 420, w: 132, h: 150, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'cargo_3d', fillColor: c30, flapColor: NS.shadeColor ? NS.shadeColor(c30, -6) : c30, strokeColor: trim, accentColor: c10, stitching: true } },
        { id: makeId('pkt'), name: 'Saku Bawah Kiri', type: 'pocket', side: 'front', x: 316, y: 420, w: 132, h: 150, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: true, props: { variant: 'cargo_3d', fillColor: c30, flapColor: NS.shadeColor ? NS.shadeColor(c30, -6) : c30, strokeColor: trim, accentColor: c10, stitching: true } },
        { id: makeId('pat'), name: 'Strap Kancing Tengah', type: 'patch', side: 'front', x: 245, y: 294, w: 66, h: 32, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { variant: 'snap_strap', fillColor: c30, strokeColor: trim, textColor: trim, label: '' } },
        { id: makeId('img'), name: 'Logo KKN Dada', type: 'image', side: 'front', x: 356, y: 118, w: 62, h: 62, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { category: 'logo_kkn', src: kknLogo, fit: 'contain' } },
        { id: makeId('img'), name: 'Logo UMP Punggung', type: 'image', side: 'back', x: 248, y: 62, w: 60, h: 60, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { category: 'logo_univ', src: umpLogo, fit: 'contain' } },
        { id: makeId('txt'), name: 'Judul KKN Punggung', type: 'text', side: 'back', x: 120, y: 130, w: 320, h: 38, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { text: 'KKN UMP 2026', fontFamily: 'Oswald', fontSize: 28, fontWeight: '700', fontStyle: 'normal', color: txtOn30, align: 'center', letterSpacing: 2.5 } },
        { id: makeId('txt'), name: 'Desa Tanahbaya', type: 'text', side: 'back', x: 100, y: 235, w: 360, h: 60, rotation: 0, opacity: 1, locked: false, visible: true, clipToVest: false, props: { text: 'Desa Tanahbaya', fontFamily: 'Berkshire Swash', fontSize: 44, fontWeight: '400', fontStyle: 'normal', color: txtOn60, align: 'center', letterSpacing: 0.5 } }
      ];
    }

    state.projectName = pal.name + ' — ' + patternId.replace('pola_', '').replace(/_/g, ' ');
    state.paletteInfo = {
      id: pal.id || '',
      name: pal.name || 'Palette',
      franchise: pal.franchise || '',
      colors: [c60, c30, c10]
    };
    state.vest = defaultVestConfig(vestOverrides);
    state.objects = objs;
    selectedId = null;
    pushHistory();
    notify();
  }

  function exportProjectJson() {
    return JSON.stringify(
      {
        app: 'KKN Vest Design Studio',
        version: 1,
        exportedAt: new Date().toISOString(),
        project: state
      },
      null,
      2
    );
  }

  function importProjectJson(jsonStr) {
    var parsed = JSON.parse(jsonStr);
    var proj = parsed && parsed.project ? parsed.project : parsed;
    if (!proj || !proj.vest || !Array.isArray(proj.objects)) {
      throw new Error('Format file proyek .json tidak valid.');
    }
    state = proj;
    selectedId = null;
    pushHistory();
    notify();
  }

  function subscribe(fn) {
    listeners.push(fn);
    return function () {
      listeners = listeners.filter(function (f) {
        return f !== fn;
      });
    };
  }

  var COMPARE_STORAGE_KEY = 'kkn_vest_design_studio_compare_v1';
  var compareList = [];

  function loadCompareFromLocal() {
    try {
      var raw = localStorage.getItem(COMPARE_STORAGE_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) compareList = parsed;
    } catch (e) {
      compareList = [];
    }
  }

  function saveCompareToLocal() {
    try {
      localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(compareList));
    } catch (e) {
      // Ignore quota exceeded
    }
  }

  function getCompareList() {
    return compareList;
  }

  function extractDesignPaletteMeta(snapshot) {
    if (!snapshot) return { name: 'Warna Custom', franchise: '', colors: ['#EFECE6'] };
    if (snapshot.paletteInfo && snapshot.paletteInfo.name && Array.isArray(snapshot.paletteInfo.colors) && snapshot.paletteInfo.colors.length) {
      return {
        name: snapshot.paletteInfo.name,
        franchise: snapshot.paletteInfo.franchise || '',
        colors: snapshot.paletteInfo.colors.slice(0, 4)
      };
    }
    var seen = {};
    var cols = [];
    function pushCol(c) {
      if (!c) return;
      var up = String(c).toUpperCase();
      if (!seen[up]) {
        seen[up] = true;
        cols.push(up);
      }
    }
    if (snapshot.vest) {
      pushCol(snapshot.vest.baseColor);
      pushCol(snapshot.vest.bindingColor);
      pushCol(snapshot.vest.collarOuterColor);
    }
    var objs = snapshot.objects || [];
    for (var i = 0; i < objs.length && cols.length < 4; i++) {
      var o = objs[i];
      if (!o || o.visible === false || !o.props) continue;
      if (o.type === 'shape') pushCol(o.props.fillColor);
      else if (o.type === 'pocket') {
        pushCol(o.props.fillColor);
        pushCol(o.props.flapColor);
      } else if (o.type === 'stripe') pushCol(o.props.color);
    }
    return {
      name: 'Warna Custom',
      franchise: '',
      colors: cols.slice(0, 3)
    };
  }

  function addToCompare(customLabel) {
    var num = compareList.length + 1;
    var palMeta = extractDesignPaletteMeta(state);
    var autoTitle = palMeta && palMeta.name && palMeta.name !== 'Warna Custom'
      ? palMeta.name
      : (state.projectName || 'Desain Vest').trim();
    var item = {
      id: makeId('cmp'),
      label: customLabel || ('Opsi ' + num + ' — ' + autoTitle),
      savedAt: new Date().toISOString(),
      snapshot: deepClone(state)
    };
    compareList.push(item);
    saveCompareToLocal();
    notify();
    return item;
  }

  function removeFromCompare(id) {
    compareList = compareList.filter(function (x) {
      return x.id !== id;
    });
    saveCompareToLocal();
    notify();
  }

  function renameCompareItem(id, newLabel) {
    for (var i = 0; i < compareList.length; i++) {
      if (compareList[i].id === id) {
        compareList[i].label = newLabel || compareList[i].label;
        saveCompareToLocal();
        notify();
        return;
      }
    }
  }

  function moveCompareItem(id, dir) {
    var idx = -1;
    for (var i = 0; i < compareList.length; i++) {
      if (compareList[i].id === id) {
        idx = i;
        break;
      }
    }
    if (idx === -1) return;
    var item = compareList[idx];
    if (dir === 'left' && idx > 0) {
      compareList.splice(idx, 1);
      compareList.splice(idx - 1, 0, item);
    } else if (dir === 'right' && idx < compareList.length - 1) {
      compareList.splice(idx, 1);
      compareList.splice(idx + 1, 0, item);
    } else {
      return;
    }
    saveCompareToLocal();
    notify();
  }

  function loadFromCompare(id) {
    for (var i = 0; i < compareList.length; i++) {
      if (compareList[i].id === id && compareList[i].snapshot) {
        state = deepClone(compareList[i].snapshot);
        selectedId = null;
        pushHistory();
        notify();
        return true;
      }
    }
    return false;
  }

  function clearCompareList() {
    compareList = [];
    saveCompareToLocal();
    notify();
  }

  // ================= COPY / PASTE STYLE (SALIN GAYA LINTAS ELEMEN & PEMBANDING) =================
  var STYLE_CLIP_KEY = 'kkn_vest_style_clip_v1';
  var copiedStyle = null;

  function loadStyleClipFromLocal() {
    try {
      var raw = localStorage.getItem(STYLE_CLIP_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (parsed && parsed.sourceType) copiedStyle = parsed;
    } catch (e) {
      // Ignore invalid style clip
    }
  }

  function saveStyleClipToLocal() {
    try {
      if (copiedStyle) localStorage.setItem(STYLE_CLIP_KEY, JSON.stringify(copiedStyle));
      else localStorage.removeItem(STYLE_CLIP_KEY);
    } catch (e) {
      // Ignore storage errors
    }
  }

  function extractPrimaryColor(obj) {
    var p = (obj && obj.props) || {};
    if (obj.type === 'text' || obj.type === 'stripe') return p.color || '#18181B';
    if (obj.type === 'shape' || obj.type === 'pocket' || obj.type === 'patch') return p.fillColor || '#EFE6D5';
    return null;
  }

  function extractSecondaryColor(obj) {
    var p = (obj && obj.props) || {};
    if (obj.type === 'pocket') return p.flapColor || p.accentColor || null;
    if (obj.type === 'stripe') return p.secondaryColor || null;
    if (obj.type === 'patch') return p.textColor || null;
    if (obj.type === 'shape') return p.patternColor || p.strokeColor || null;
    return null;
  }

  function copyStyle(id) {
    var obj = id ? null : getSelectedObject();
    if (id) {
      for (var i = 0; i < state.objects.length; i++) {
        if (state.objects[i].id === id) {
          obj = state.objects[i];
          break;
        }
      }
    }
    if (!obj) return null;
    var p = deepClone(obj.props || {});
    // Strip content/identity keys so pasting style never overwrites text content, image src, or shape variant
    delete p.text;
    delete p.label;
    delete p.src;
    delete p.category;
    var keptVariant = (obj.type === 'pocket' || obj.type === 'patch' || obj.type === 'stripe') ? p.variant : undefined;
    delete p.variant;

    copiedStyle = {
      sourceType: obj.type,
      sourceName: obj.name || obj.type,
      sourceVariant: keptVariant,
      primaryColor: extractPrimaryColor(obj),
      secondaryColor: extractSecondaryColor(obj),
      strokeColor: p.strokeColor || null,
      opacity: obj.opacity == null ? 1 : Number(obj.opacity),
      clipToVest: !!obj.clipToVest,
      props: p
    };
    saveStyleClipToLocal();
    notify();
    return deepClone(copiedStyle);
  }

  function pasteStyle(id) {
    if (!copiedStyle) return null;
    var target = id ? null : getSelectedObject();
    if (id) {
      for (var i = 0; i < state.objects.length; i++) {
        if (state.objects[i].id === id) {
          target = state.objects[i];
          break;
        }
      }
    }
    if (!target) return null;

    var patch = {
      opacity: copiedStyle.opacity == null ? 1 : Number(copiedStyle.opacity),
      props: {}
    };
    var sp = copiedStyle.props || {};

    if (target.type === copiedStyle.sourceType) {
      // Exact same element type: copy all visual style props cleanly
      var keys = Object.keys(sp);
      for (var k = 0; k < keys.length; k++) {
        patch.props[keys[k]] = deepClone(sp[keys[k]]);
      }
    } else {
      // Smart cross-type style transfer (works across ALL elements: text <-> shape/huruf <-> pocket <-> patch <-> stripe <-> image)
      if (copiedStyle.primaryColor) {
        if (target.type === 'text' || target.type === 'stripe') {
          patch.props.color = copiedStyle.primaryColor;
        } else if (target.type === 'shape' || target.type === 'pocket' || target.type === 'patch') {
          patch.props.fillColor = copiedStyle.primaryColor;
        }
      }
      if (copiedStyle.secondaryColor) {
        if (target.type === 'pocket') patch.props.flapColor = copiedStyle.secondaryColor;
        else if (target.type === 'stripe') patch.props.secondaryColor = copiedStyle.secondaryColor;
        else if (target.type === 'patch') patch.props.textColor = copiedStyle.secondaryColor;
        else if (target.type === 'shape') patch.props.patternColor = copiedStyle.secondaryColor;
      }
      if (copiedStyle.strokeColor) {
        if (target.type === 'shape' || target.type === 'pocket' || target.type === 'patch' || target.type === 'stripe') {
          patch.props.strokeColor = copiedStyle.strokeColor;
        }
      }
      if (sp.curve != null) {
        var cVal = Number(sp.curve) || 0;
        if (target.type === 'image') cVal = Math.max(0, Math.min(50, Math.abs(cVal)));
        else if (target.type === 'pocket' || target.type === 'patch') cVal = Math.max(0, Math.min(60, Math.abs(cVal)));
        patch.props.curve = cVal;
      }
    }

    updateObject(target.id, patch, true);
    return { targetName: target.name || target.type, sourceName: copiedStyle.sourceName };
  }

  function getCopiedStyle() {
    return copiedStyle ? deepClone(copiedStyle) : null;
  }

  function clearCopiedStyle() {
    copiedStyle = null;
    saveStyleClipToLocal();
    notify();
  }

  init();
  loadCompareFromLocal();
  loadStyleClipFromLocal();

  NS.FONT_OPTIONS = FONT_OPTIONS;
  NS.FABRIC_OPTIONS = FABRIC_OPTIONS;
  NS.COLLAR_OPTIONS = COLLAR_OPTIONS;
  NS.SILHOUETTE_OPTIONS = SILHOUETTE_OPTIONS;
  NS.TEMPLATE_OPTIONS = TEMPLATE_OPTIONS;
  NS.Store = {
    getState: getState,
    getSelectedId: getSelectedId,
    getSelectedObject: getSelectedObject,
    selectObject: selectObject,
    setProjectName: setProjectName,
    setViewMode: setViewMode,
    setVestProp: setVestProp,
    addObject: addObject,
    updateObject: updateObject,
    deleteObject: deleteObject,
    duplicateObject: duplicateObject,
    moveLayer: moveLayer,
    pushHistory: pushHistory,
    canUndo: canUndo,
    canRedo: canRedo,
    undo: undo,
    redo: redo,
    loadTemplate: loadTemplate,
    addEditableTypoLayout: addEditableTypoLayout,
    applyColorPalette: applyColorPalette,
    applyPatternLayout: applyPatternLayout,
    clearAllObjects: clearAllObjects,
    getCompareList: getCompareList,
    extractDesignPaletteMeta: extractDesignPaletteMeta,
    addToCompare: addToCompare,
    removeFromCompare: removeFromCompare,
    renameCompareItem: renameCompareItem,
    moveCompareItem: moveCompareItem,
    loadFromCompare: loadFromCompare,
    clearCompareList: clearCompareList,
    copyStyle: copyStyle,
    pasteStyle: pasteStyle,
    getCopiedStyle: getCopiedStyle,
    clearCopiedStyle: clearCopiedStyle,
    exportProjectJson: exportProjectJson,
    importProjectJson: importProjectJson,
    subscribe: subscribe,
    makeId: makeId
  };
})();
