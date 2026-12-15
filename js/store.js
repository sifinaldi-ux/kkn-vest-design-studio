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
    { id: 'Playfair Display', label: 'Playfair Display (Elegan)', stack: "'Playfair Display', serif", category: 'Serif' },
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
    { id: 'stand_up', label: 'Stand-Up Collar' },
    { id: 'shanghai', label: 'Kerah Shanghai' },
    { id: 'crew_neck', label: 'Crew / O-Neck' },
    { id: 'folded', label: 'Folded Shirt Collar' }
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
    } else {
      state = createSampleTemplate();
    }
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

  init();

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
    applyColorPalette: applyColorPalette,
    clearAllObjects: clearAllObjects,
    exportProjectJson: exportProjectJson,
    importProjectJson: importProjectJson,
    subscribe: subscribe,
    makeId: makeId
  };
})();
