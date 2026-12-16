// Interactive SVG Canvas Engine (Select, Drag, 8-Point Resize, Rotate, Grid, Snap Guides, Zoom)
(function () {
  var NS = (window.VestDesignStudio = window.VestDesignStudio || {});

  function degToRad(d) {
    return (d * Math.PI) / 180;
  }

  function CanvasEngine(containerEl, opts) {
    this.container = containerEl;
    this.opts = opts || {};
    this.zoom = 1;
    this.showGrid = false;
    this.snapEnabled = true;
    this.activeGuides = [];
    this.dragState = null;
    this.isInteracting = false;

    this.stageWrap = document.createElement('div');
    this.stageWrap.className = 'canvas-stage-wrap';
    this.container.appendChild(this.stageWrap);

    this.floatingBar = document.createElement('div');
    this.floatingBar.className = 'canvas-floating-bar';
    var viewport = this.container.parentElement || this.container;
    viewport.appendChild(this.floatingBar);

    this.bindEvents();
  }

  CanvasEngine.prototype.getPanelOffset = function (side, viewMode) {
    if (viewMode === 'dual' && side === 'back') return 560;
    return 0;
  };

  CanvasEngine.prototype.getSvg = function () {
    return this.stageWrap.querySelector('svg');
  };

  CanvasEngine.prototype.clientToSvgPoint = function (clientX, clientY) {
    var svg = this.getSvg();
    if (!svg) return { x: 0, y: 0 };
    var ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    var pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    var tr = pt.matrixTransform(ctm.inverse());
    return { x: tr.x, y: tr.y };
  };

  CanvasEngine.prototype.fitToViewport = function () {
    var viewport = (this.container && this.container.parentElement) || this.container;
    if (!viewport) return;
    var state = NS.Store.getState();
    var baseW = state.viewMode === 'dual' ? 840 : 460;
    var baseH = Math.round((660 / (state.viewMode === 'dual' ? 1120 : 560)) * baseW);
    var pad = window.innerWidth <= 768 ? 16 : 56;
    var availW = Math.max(220, viewport.clientWidth - pad);
    var availH = Math.max(200, viewport.clientHeight - pad);
    var fitZoom = Math.min(1.05, availW / baseW, availH / baseH);
    this.zoom = Math.max(0.32, Math.min(2.0, Math.round(fitZoom * 100) / 100));
    this.applyZoomStyle();
  };

  CanvasEngine.prototype.setZoom = function (z) {
    this.zoom = Math.max(0.32, Math.min(2.0, Math.round(z * 100) / 100));
    this.applyZoomStyle();
  };

  CanvasEngine.prototype.applyZoomStyle = function () {
    var svg = this.getSvg();
    if (!svg) return;
    var state = NS.Store.getState();
    var baseW = state.viewMode === 'dual' ? 840 : 460;
    var wPx = Math.round(baseW * this.zoom);
    svg.style.width = wPx + 'px';
    svg.style.height = 'auto';
  };

  CanvasEngine.prototype.setGrid = function (enabled) {
    this.showGrid = !!enabled;
    this.render();
  };

  CanvasEngine.prototype.setSnap = function (enabled) {
    this.snapEnabled = !!enabled;
  };

  CanvasEngine.prototype.renderSideXml = function (state, side, panelX, uid) {
    var vestInfo = NS.renderBaseVest(state.vest, side, uid + '_' + side);
    var objects = state.objects || [];
    var clippedXml = '';
    var freeXml = '';

    for (var i = 0; i < objects.length; i++) {
      var o = objects[i];
      if (o.side !== side || o.visible === false) continue;
      var svgStr = NS.renderObjectSvg(o, false);
      if (o.clipToVest) clippedXml += svgStr;
      else freeXml += svgStr;
    }

    var clipId = 'vest-clip-' + uid + '-' + side;
    var labelText = side === 'front' ? 'TAMPAK DEPAN' : 'TAMPAK BELAKANG';

    return (
      '<g class="vest-panel" data-side="' + side + '" transform="translate(' + panelX + ', 0)">' +
      '<defs>' +
      vestInfo.defsXml +
      '<clipPath id="' + clipId + '"><path d="' + vestInfo.bodyPath + '"/></clipPath>' +
      '</defs>' +
      '<text x="280" y="15" text-anchor="middle" fill="#64748B" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" letter-spacing="1.6" style="pointer-events:none;user-select:none;">' + labelText + '</text>' +
      vestInfo.backdropXml +
      '<g clip-path="url(#' + clipId + ')">' +
      vestInfo.clippedBaseXml +
      clippedXml +
      '</g>' +
      vestInfo.hardwareXml +
      freeXml +
      '</g>'
    );
  };

  CanvasEngine.prototype.renderSelectionXml = function (state, selectedObj) {
    if (!selectedObj) return '';
    if (state.viewMode !== 'dual' && selectedObj.side !== state.viewMode) return '';

    var px = this.getPanelOffset(selectedObj.side, state.viewMode);
    var w = Math.max(6, Number(selectedObj.w));
    var h = Math.max(4, Number(selectedObj.h));
    var rot = Number(selectedObj.rotation) || 0;
    var col = selectedObj.locked ? '#EF4444' : '#2563EB';

    var handlesXml = '';
    if (!selectedObj.locked) {
      // 4 Corner-Outside Rotation Hit Zones (Figma/Canva style)
      var rotCorners = [
        { k: 'rot-nw', x: -13, y: -13, arc: 'M-15,-5 A11,11 0 0,1 -5,-15' },
        { k: 'rot-ne', x: w + 13, y: -13, arc: 'M' + (w + 5) + ',-15 A11,11 0 0,1 ' + (w + 15) + ',-5' },
        { k: 'rot-se', x: w + 13, y: h + 13, arc: 'M' + (w + 15) + ',' + (h + 5) + ' A11,11 0 0,1 ' + (w + 5) + ',' + (h + 15) },
        { k: 'rot-sw', x: -13, y: h + 13, arc: 'M-5,' + (h + 15) + ' A11,11 0 0,1 -15,' + (h + 5) }
      ];
      for (var rci = 0; rci < rotCorners.length; rci++) {
        var rc = rotCorners[rci];
        handlesXml +=
          '<path d="' + rc.arc + '" fill="none" stroke="' + col + '" stroke-width="1.5" opacity="0.5" style="pointer-events:none;"/>' +
          '<circle data-handle="' + rc.k + '" cx="' + rc.x + '" cy="' + rc.y + '" r="10" fill="transparent" class="corner-rot-zone" style="cursor:grab;"/>';
      }

      var corners = [
        { k: 'nw', x: 0, y: 0, cur: 'nwse-resize' },
        { k: 'ne', x: w, y: 0, cur: 'nesw-resize' },
        { k: 'se', x: w, y: h, cur: 'nwse-resize' },
        { k: 'sw', x: 0, y: h, cur: 'nesw-resize' }
      ];
      for (var i = 0; i < corners.length; i++) {
        var c = corners[i];
        handlesXml +=
          '<circle data-handle="' + c.k + '" cx="' + c.x + '" cy="' + c.y + '" r="5.5" fill="#FFFFFF" stroke="' + col + '" stroke-width="2" style="cursor:' + c.cur + ';"/>';
      }

      // Canva-style edge pull pills for free width/height resizing
      var pillW = Math.min(20, Math.max(10, w * 0.45));
      var pillH = Math.min(20, Math.max(8, h * 0.45));
      handlesXml +=
        '<rect data-handle="n" x="' + (w / 2 - pillW / 2) + '" y="-3.5" width="' + pillW + '" height="7" rx="3.5" fill="#FFFFFF" stroke="' + col + '" stroke-width="1.8" style="cursor:ns-resize;"/>' +
        '<rect data-handle="s" x="' + (w / 2 - pillW / 2) + '" y="' + (h - 3.5) + '" width="' + pillW + '" height="7" rx="3.5" fill="#FFFFFF" stroke="' + col + '" stroke-width="1.8" style="cursor:ns-resize;"/>' +
        '<rect data-handle="w" x="-3.5" y="' + (h / 2 - pillH / 2) + '" width="7" height="' + pillH + '" rx="3.5" fill="#FFFFFF" stroke="' + col + '" stroke-width="1.8" style="cursor:ew-resize;"/>' +
        '<rect data-handle="e" x="' + (w - 3.5) + '" y="' + (h / 2 - pillH / 2) + '" width="7" height="' + pillH + '" rx="3.5" fill="#FFFFFF" stroke="' + col + '" stroke-width="1.8" style="cursor:ew-resize;"/>';

      // Top rotation handle
      handlesXml +=
        '<line x1="' + (w / 2) + '" y1="0" x2="' + (w / 2) + '" y2="-24" stroke="' + col + '" stroke-width="1.5"/>' +
        '<circle data-handle="rot" cx="' + (w / 2) + '" cy="-28" r="6.5" fill="#FFFFFF" stroke="' + col + '" stroke-width="2" style="cursor:grab;"/>' +
        '<path d="M' + (w / 2 - 2.6) + ',-28 A2.6,2.6 0 1,1 ' + (w / 2 + 2.4) + ',-26.8" fill="none" stroke="' + col + '" stroke-width="1.2" style="pointer-events:none;"/>';

      // Bottom Direct On-Canvas Curve Drag Handle (Purple Diamond)
      handlesXml +=
        '<line x1="' + (w / 2) + '" y1="' + h + '" x2="' + (w / 2) + '" y2="' + (h + 18) + '" stroke="#9333EA" stroke-width="1.3" stroke-dasharray="2,2" style="pointer-events:none;"/>' +
        '<polygon data-handle="curve" points="' + (w / 2) + ',' + (h + 15) + ' ' + (w / 2 + 7) + ',' + (h + 22) + ' ' + (w / 2) + ',' + (h + 29) + ' ' + (w / 2 - 7) + ',' + (h + 22) + '" fill="#9333EA" stroke="#FFFFFF" stroke-width="1.8" style="cursor:ns-resize;"/>';

      // Live HUD pill while dragging / resizing / rotating / curving
      if (this.isInteracting && this.dragState) {
        var curCrv = selectedObj.props && selectedObj.props.curve != null ? Math.round(selectedObj.props.curve) : 0;
        var hudTxt =
          this.dragState.mode === 'rotate'
            ? Math.round(rot) + '°'
            : this.dragState.mode === 'curve'
              ? 'Curve: ' + curCrv
              : this.dragState.mode === 'move'
                ? 'X:' + Math.round(selectedObj.x) + ' Y:' + Math.round(selectedObj.y)
                : Math.round(w) + ' × ' + Math.round(h);
        handlesXml +=
          '<g transform="translate(' + (w / 2) + ',' + (h + 44) + ')" style="pointer-events:none;">' +
          '<rect x="-42" y="-10" width="84" height="20" rx="5" fill="#18181B" opacity="0.92"/>' +
          '<text x="0" y="3.5" text-anchor="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" font-weight="700">' + hudTxt + '</text>' +
          '</g>';
      }
    } else {
      handlesXml +=
        '<rect x="' + (w - 22) + '" y="-20" width="22" height="16" rx="3" fill="' + col + '"/>' +
        '<text x="' + (w - 11) + '" y="-9" text-anchor="middle" fill="#FFFFFF" font-size="9" font-weight="700">LOCK</text>';
    }

    return (
      '<g class="selection-overlay" transform="translate(' + (px + selectedObj.x) + ',' + selectedObj.y + ')' +
      (rot ? ' rotate(' + rot + ',' + (w / 2) + ',' + (h / 2) + ')' : '') + '">' +
      '<rect x="-1" y="-1" width="' + (w + 2) + '" height="' + (h + 2) + '" fill="none" stroke="' + col + '" stroke-width="1.5" stroke-dasharray="4,2" style="pointer-events:none;"/>' +
      handlesXml +
      '</g>'
    );
  };

  CanvasEngine.prototype.renderGuidesXml = function () {
    if (!this.activeGuides.length) return '';
    var xml = '<g class="snap-guides" style="pointer-events:none;">';
    for (var i = 0; i < this.activeGuides.length; i++) {
      var g = this.activeGuides[i];
      if (g.type === 'v') {
        xml += '<line x1="' + g.pos + '" y1="26" x2="' + g.pos + '" y2="640" stroke="#EC4899" stroke-width="1.1" stroke-dasharray="4,3"/>';
      } else {
        xml += '<line x1="' + g.x1 + '" y1="' + g.pos + '" x2="' + g.x2 + '" y2="' + g.pos + '" stroke="#EC4899" stroke-width="1.1" stroke-dasharray="4,3"/>';
      }
    }
    xml += '</g>';
    return xml;
  };

  CanvasEngine.prototype.renderGridXml = function (vbW) {
    if (!this.showGrid) return '';
    return (
      '<defs>' +
      '<pattern id="studio-grid-pat" width="20" height="20" patternUnits="userSpaceOnUse">' +
      '<path d="M 20 0 L 0 0 0 20" fill="none" stroke="#94A3B8" stroke-width="0.6" opacity="0.35"/>' +
      '</pattern>' +
      '</defs>' +
      '<rect x="0" y="0" width="' + vbW + '" height="660" fill="url(#studio-grid-pat)" style="pointer-events:none;"/>' +
      '<line x1="280" y1="26" x2="280" y2="640" stroke="#3B82F6" stroke-width="0.8" stroke-dasharray="5,5" opacity="0.4" style="pointer-events:none;"/>' +
      (vbW > 600 ? '<line x1="840" y1="26" x2="840" y2="640" stroke="#3B82F6" stroke-width="0.8" stroke-dasharray="5,5" opacity="0.4" style="pointer-events:none;"/>' : '')
    );
  };

  CanvasEngine.prototype.render = function () {
    var state = NS.Store.getState();
    var selectedObj = NS.Store.getSelectedObject();
    var mode = state.viewMode || 'dual';
    var vbW = mode === 'dual' ? 1120 : 560;
    var uid = 'st';

    var bodyXml = '';
    if (mode === 'dual') {
      bodyXml += this.renderSideXml(state, 'front', 0, uid);
      bodyXml += '<line x1="560" y1="30" x2="560" y2="630" stroke="#CBD5E1" stroke-width="1" stroke-dasharray="4,4"/>';
      bodyXml += this.renderSideXml(state, 'back', 560, uid);
    } else {
      bodyXml += this.renderSideXml(state, mode, 0, uid);
    }

    var svgHtml =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + vbW + ' 660" class="studio-svg">' +
      '<rect x="0" y="0" width="' + vbW + '" height="660" fill="#FFFFFF" data-canvas-bg="1"/>' +
      this.renderGridXml(vbW) +
      bodyXml +
      this.renderGuidesXml() +
      this.renderSelectionXml(state, selectedObj) +
      '</svg>';

    this.stageWrap.innerHTML = svgHtml;
    this.applyZoomStyle();
    this.updateFloatingBar();
  };

  CanvasEngine.prototype.updateFloatingBar = function () {
    var bar = this.floatingBar;
    if (!bar) return;
    var state = NS.Store.getState();
    var sel = NS.Store.getSelectedObject();

    if (!sel || this.isInteracting || (state.viewMode !== 'dual' && sel.side !== state.viewMode)) {
      bar.classList.remove('visible');
      this.curvePopoverOpen = false;
      return;
    }

    // Do not wipe DOM if user is actively dragging a slider or color input inside the floating bar
    if (document.activeElement && bar.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') {
      return;
    }

    var p = sel.props || {};
    var colorHtml = '';
    if (sel.type === 'shape') {
      colorHtml =
        '<input type="color" class="fb-color" data-fb-color="fillColor" value="' + (p.fillColor || '#EFE6D5') + '" title="Ubah Warna Isi"/>' +
        '<input type="color" class="fb-color" data-fb-color="strokeColor" value="' + (p.strokeColor || '#18181B') + '" title="Ubah Warna Border"/>';
    } else if (sel.type === 'pocket') {
      colorHtml =
        '<input type="color" class="fb-color" data-fb-color="fillColor" value="' + (p.fillColor || '#EFE6D5') + '" title="Warna Saku"/>' +
        '<input type="color" class="fb-color" data-fb-color="flapColor" value="' + (p.flapColor || '#E3D7C1') + '" title="Warna Tutup/Flap"/>';
    } else if (sel.type === 'patch') {
      colorHtml =
        '<input type="color" class="fb-color" data-fb-color="fillColor" value="' + (p.fillColor || '#18181B') + '" title="Warna Patch"/>' +
        '<input type="color" class="fb-color" data-fb-color="textColor" value="' + (p.textColor || '#FFFFFF') + '" title="Warna Teks Patch"/>';
    } else if (sel.type === 'stripe') {
      colorHtml =
        '<input type="color" class="fb-color" data-fb-color="color" value="' + (p.color || '#C7B89E') + '" title="Warna Garis"/>' +
        '<input type="color" class="fb-color" data-fb-color="secondaryColor" value="' + (p.secondaryColor || '#FFFFFF') + '" title="Warna Kedua"/>';
    } else if (sel.type === 'text') {
      colorHtml =
        '<input type="color" class="fb-color" data-fb-color="color" value="' + (p.color || '#18181B') + '" title="Warna Teks"/>' +
        '<button type="button" class="fb-btn" data-fb-act="edit-text" title="Edit Teks">✎</button>';
    }

    var crvMin = sel.type === 'text' ? -180 : (sel.type === 'stripe' || sel.type === 'shape' ? -140 : 0);
    var crvMax = sel.type === 'text' ? 180 : (sel.type === 'stripe' || sel.type === 'shape' ? 140 : (sel.type === 'image' ? 50 : 60));
    var crvVal = sel.props && sel.props.curve != null ? Number(sel.props.curve) : 0;

    var curvePopHtml = this.curvePopoverOpen
      ? '<div class="fb-curve-pop">' +
        '<span>Curve (' + crvVal + ')</span>' +
        '<input type="range" class="fb-curve-slider" min="' + crvMin + '" max="' + crvMax + '" value="' + crvVal + '" data-fb-curve="1"/>' +
        '</div>'
      : '';

    var hasClip = !!(NS.Store.getCopiedStyle && NS.Store.getCopiedStyle());
    var clipInfo = hasClip ? NS.Store.getCopiedStyle() : null;

    bar.innerHTML =
      '<div class="fb-row">' +
      colorHtml +
      (colorHtml ? '<span class="fb-sep"></span>' : '') +
      '<button type="button" class="fb-btn" data-fb-act="rot-l" title="Putar -15°">⟲</button>' +
      '<button type="button" class="fb-btn" data-fb-act="rot-r" title="Putar +15°">⟳</button>' +
      '<button type="button" class="fb-btn' + (this.curvePopoverOpen || crvVal !== 0 ? ' active' : '') + '" data-fb-act="toggle-curve" title="Lengkungkan / Curve">⌒</button>' +
      '<span class="fb-sep"></span>' +
      '<button type="button" class="fb-btn" data-fb-act="copy-style" title="Salin Gaya Elemen (Ctrl+Alt+C)">🖌️</button>' +
      (hasClip
        ? '<button type="button" class="fb-btn active" data-fb-act="paste-style" title="Tempel Gaya dari: ' + String(clipInfo.sourceName || 'Elemen').replace(/"/g, '&quot;') + ' (Ctrl+Alt+V)">✨</button>'
        : '') +
      '<button type="button" class="fb-btn" data-fb-act="dup" title="Duplikat (Ctrl+D)">⧉</button>' +
      '<button type="button" class="fb-btn' + (sel.clipToVest ? ' active' : '') + '" data-fb-act="clip" title="Potong ikut siluet vest (Clip)">✂</button>' +
      '<button type="button" class="fb-btn" data-fb-act="up" title="Majukan Layer">↑</button>' +
      '<button type="button" class="fb-btn" data-fb-act="down" title="Mundurkan Layer">↓</button>' +
      '<button type="button" class="fb-btn' + (sel.locked ? ' active-lock' : '') + '" data-fb-act="lock" title="Kunci / Buka">' + (sel.locked ? '🔒' : '🔓') + '</button>' +
      '<button type="button" class="fb-btn danger" data-fb-act="del" title="Hapus Elemen (Del)">🗑</button>' +
      '</div>' +
      curvePopHtml;

    bar.classList.add('visible');

    var svg = this.getSvg();
    var viewport = this.container.parentElement || this.container;
    if (!svg || !viewport) return;

    var svgRect = svg.getBoundingClientRect();
    var vpRect = viewport.getBoundingClientRect();
    var vbW = state.viewMode === 'dual' ? 1120 : 560;
    var scaleX = svgRect.width / vbW;
    var scaleY = svgRect.height / 660;
    var px = this.getPanelOffset(sel.side, state.viewMode);

    var centerVpX = (svgRect.left - vpRect.left + viewport.scrollLeft) + (px + sel.x + sel.w / 2) * scaleX;
    var topVpY = (svgRect.top - vpRect.top + viewport.scrollTop) + sel.y * scaleY;
    var botVpY = (svgRect.top - vpRect.top + viewport.scrollTop) + (sel.y + sel.h) * scaleY;

    var barW = bar.offsetWidth || 320;
    var barH = bar.offsetHeight || 38;
    var left = Math.max(8, Math.min(viewport.clientWidth - barW - 8 + viewport.scrollLeft, centerVpX - barW / 2));
    var top = topVpY - barH - 12;
    if (top < 8) top = Math.min(viewport.clientHeight + viewport.scrollTop - barH - 8, botVpY + 14);

    bar.style.left = Math.round(left) + 'px';
    bar.style.top = Math.round(top) + 'px';
  };

  CanvasEngine.prototype.computeSnap = function (obj, rawX, rawY, viewMode) {
    if (!this.snapEnabled) {
      this.activeGuides = [];
      return { x: rawX, y: rawY };
    }
    var panelX = this.getPanelOffset(obj.side, viewMode);
    var threshold = 5;
    var xTargets = [280];
    var yTargets = [200, 320];

    var objects = NS.Store.getState().objects;
    for (var i = 0; i < objects.length; i++) {
      var o = objects[i];
      if (o.id === obj.id || o.side !== obj.side || o.visible === false) continue;
      xTargets.push(o.x, o.x + o.w / 2, o.x + o.w);
      yTargets.push(o.y, o.y + o.h / 2, o.y + o.h);
    }

    var bestDx = null;
    var bestGuideX = null;
    var objXPoints = [rawX, rawX + obj.w / 2, rawX + obj.w];
    for (var t = 0; t < xTargets.length; t++) {
      for (var p = 0; p < objXPoints.length; p++) {
        var diffX = xTargets[t] - objXPoints[p];
        if (Math.abs(diffX) <= threshold && (bestDx === null || Math.abs(diffX) < Math.abs(bestDx))) {
          bestDx = diffX;
          bestGuideX = xTargets[t];
        }
      }
    }

    var bestDy = null;
    var bestGuideY = null;
    var objYPoints = [rawY, rawY + obj.h / 2, rawY + obj.h];
    for (var yt = 0; yt < yTargets.length; yt++) {
      for (var yp = 0; yp < objYPoints.length; yp++) {
        var diffY = yTargets[yt] - objYPoints[yp];
        if (Math.abs(diffY) <= threshold && (bestDy === null || Math.abs(diffY) < Math.abs(bestDy))) {
          bestDy = diffY;
          bestGuideY = yTargets[yt];
        }
      }
    }

    this.activeGuides = [];
    if (bestGuideX !== null) this.activeGuides.push({ type: 'v', pos: panelX + bestGuideX });
    if (bestGuideY !== null) this.activeGuides.push({ type: 'h', pos: bestGuideY, x1: panelX + 30, x2: panelX + 530 });

    return {
      x: Math.round((rawX + (bestDx || 0)) * 10) / 10,
      y: Math.round((rawY + (bestDy || 0)) * 10) / 10
    };
  };

  CanvasEngine.prototype.bindEvents = function () {
    var self = this;

    this.floatingBar.addEventListener('input', function (e) {
      var sel = NS.Store.getSelectedObject();
      if (!sel) return;
      var t = e.target;
      if (t.hasAttribute('data-fb-color')) {
        var patch = { props: {} };
        patch.props[t.getAttribute('data-fb-color')] = t.value;
        NS.Store.updateObject(sel.id, patch, false);
      } else if (t.hasAttribute('data-fb-curve')) {
        var val = Number(t.value) || 0;
        var lbl = self.floatingBar.querySelector('.fb-curve-pop span');
        if (lbl) lbl.textContent = 'Curve (' + val + ')';
        NS.Store.updateObject(sel.id, { props: { curve: val } }, false);
      }
    });

    this.floatingBar.addEventListener('change', function (e) {
      if (e.target.hasAttribute('data-fb-color') || e.target.hasAttribute('data-fb-curve')) {
        NS.Store.pushHistory();
      }
    });

    this.floatingBar.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-fb-act]') : null;
      if (!btn) return;
      var sel = NS.Store.getSelectedObject();
      if (!sel) return;
      var act = btn.getAttribute('data-fb-act');
      if (act === 'dup') NS.Store.duplicateObject(sel.id);
      else if (act === 'copy-style') {
        var copied = NS.Store.copyStyle(sel.id);
        if (copied && typeof self.opts.onStyleAction === 'function') {
          self.opts.onStyleAction('copy', copied);
        }
      } else if (act === 'paste-style') {
        var pasted = NS.Store.pasteStyle(sel.id);
        if (pasted && typeof self.opts.onStyleAction === 'function') {
          self.opts.onStyleAction('paste', pasted);
        }
      } else if (act === 'clip') NS.Store.updateObject(sel.id, { clipToVest: !sel.clipToVest });
      else if (act === 'up') NS.Store.moveLayer(sel.id, 'up');
      else if (act === 'down') NS.Store.moveLayer(sel.id, 'down');
      else if (act === 'lock') NS.Store.updateObject(sel.id, { locked: !sel.locked });
      else if (act === 'del') NS.Store.deleteObject(sel.id);
      else if (act === 'rot-l') NS.Store.updateObject(sel.id, { rotation: ((Number(sel.rotation) || 0) - 15) });
      else if (act === 'rot-r') NS.Store.updateObject(sel.id, { rotation: ((Number(sel.rotation) || 0) + 15) });
      else if (act === 'toggle-curve') {
        self.curvePopoverOpen = !self.curvePopoverOpen;
        self.updateFloatingBar();
      } else if (act === 'edit-text' && typeof self.opts.onTextDblClick === 'function') {
        self.opts.onTextDblClick(sel);
      }
    });

    this.stageWrap.addEventListener('pointerdown', function (e) {
      var handleEl = e.target.closest ? e.target.closest('[data-handle]') : null;
      var objEl = e.target.closest ? e.target.closest('[data-obj-id]') : null;
      var state = NS.Store.getState();

      if (handleEl) {
        var sel = NS.Store.getSelectedObject();
        if (!sel || sel.locked) return;
        e.preventDefault();
        var hKey = handleEl.getAttribute('data-handle');
        var svgPt = self.clientToSvgPoint(e.clientX, e.clientY);
        var panelX = self.getPanelOffset(sel.side, state.viewMode);
        var modeName = hKey === 'curve' ? 'curve' : (hKey.indexOf('rot') === 0 ? 'rotate' : 'resize');
        var cxStart = panelX + sel.x + sel.w / 2;
        var cyStart = sel.y + sel.h / 2;
        var startAng = (Math.atan2(svgPt.y - cyStart, svgPt.x - cxStart) * 180) / Math.PI;
        self.isInteracting = true;
        self.dragState = {
          mode: modeName,
          handle: hKey,
          objId: sel.id,
          objType: sel.type,
          startPt: svgPt,
          startAngle: startAng,
          panelX: panelX,
          orig: {
            x: sel.x,
            y: sel.y,
            w: sel.w,
            h: sel.h,
            rotation: sel.rotation || 0,
            curve: sel.props && sel.props.curve != null ? Number(sel.props.curve) : 0,
            fontSize: sel.props && sel.props.fontSize ? Number(sel.props.fontSize) : 24
          },
          moved: false
        };
        return;
      }

      if (objEl) {
        var objId = objEl.getAttribute('data-obj-id');
        NS.Store.selectObject(objId);
        var clickedObj = NS.Store.getSelectedObject();
        if (!clickedObj || clickedObj.locked) return;
        e.preventDefault();
        var pt = self.clientToSvgPoint(e.clientX, e.clientY);
        self.isInteracting = true;
        self.dragState = {
          mode: 'move',
          objId: clickedObj.id,
          objType: clickedObj.type,
          startPt: pt,
          orig: { x: clickedObj.x, y: clickedObj.y, w: clickedObj.w, h: clickedObj.h, rotation: clickedObj.rotation || 0 },
          moved: false
        };
        return;
      }

      // Clicked background -> deselect
      NS.Store.selectObject(null);
    });

    this.stageWrap.addEventListener('dblclick', function (e) {
      var objEl = e.target.closest ? e.target.closest('[data-obj-id]') : null;
      if (!objEl) return;
      var objId = objEl.getAttribute('data-obj-id');
      NS.Store.selectObject(objId);
      var obj = NS.Store.getSelectedObject();
      if (obj && obj.type === 'text' && typeof self.opts.onTextDblClick === 'function') {
        self.opts.onTextDblClick(obj);
      }
    });

    window.addEventListener('pointermove', function (e) {
      if (!self.dragState) return;
      var ds = self.dragState;
      var state = NS.Store.getState();
      var curPt = self.clientToSvgPoint(e.clientX, e.clientY);
      var dx = curPt.x - ds.startPt.x;
      var dy = curPt.y - ds.startPt.y;
      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) ds.moved = true;

      if (ds.mode === 'move') {
        var targetObj = null;
        for (var i = 0; i < state.objects.length; i++) {
          if (state.objects[i].id === ds.objId) {
            targetObj = state.objects[i];
            break;
          }
        }
        if (!targetObj) return;
        var snapped = self.computeSnap(targetObj, ds.orig.x + dx, ds.orig.y + dy, state.viewMode);
        NS.Store.updateObject(ds.objId, { x: snapped.x, y: snapped.y }, false);
      } else if (ds.mode === 'rotate') {
        var cx = ds.panelX + ds.orig.x + ds.orig.w / 2;
        var cy = ds.orig.y + ds.orig.h / 2;
        var curAng = (Math.atan2(curPt.y - cy, curPt.x - cx) * 180) / Math.PI;
        var deg = ds.orig.rotation + (curAng - ds.startAngle);
        if (e.shiftKey) deg = Math.round(deg / 15) * 15;
        deg = ((deg % 360) + 360) % 360;
        if (deg > 180) deg -= 360;
        NS.Store.updateObject(ds.objId, { rotation: Math.round(deg) }, false);
      } else if (ds.mode === 'curve') {
        var aCrv = degToRad(-(ds.orig.rotation || 0));
        var ldyCrv = dx * Math.sin(aCrv) + dy * Math.cos(aCrv);
        var minC = ds.objType === 'text' ? -180 : (ds.objType === 'stripe' || ds.objType === 'shape' ? -140 : 0);
        var maxC = ds.objType === 'text' ? 180 : (ds.objType === 'stripe' || ds.objType === 'shape' ? 140 : (ds.objType === 'image' ? 50 : 60));
        var deltaC = (ds.objType === 'pocket' || ds.objType === 'patch' || ds.objType === 'image') ? (ldyCrv * 0.5) : (-ldyCrv * 1.15);
        var nextCrv = Math.max(minC, Math.min(maxC, Math.round(ds.orig.curve + deltaC)));
        NS.Store.updateObject(ds.objId, { props: { curve: nextCrv } }, false);
      } else if (ds.mode === 'resize') {
        // Project delta onto object's local unrotated axes
        var a = degToRad(-(ds.orig.rotation || 0));
        var ldx = dx * Math.cos(a) - dy * Math.sin(a);
        var ldy = dx * Math.sin(a) + dy * Math.cos(a);

        var nx = ds.orig.x;
        var ny = ds.orig.y;
        var nw = ds.orig.w;
        var nh = ds.orig.h;
        var h = ds.handle;

        if (h.indexOf('e') !== -1) nw = Math.max(6, ds.orig.w + ldx);
        if (h.indexOf('s') !== -1) nh = Math.max(4, ds.orig.h + ldy);
        if (h.indexOf('w') !== -1) {
          nw = Math.max(6, ds.orig.w - ldx);
          nx = ds.orig.x + (ds.orig.w - nw);
        }
        if (h.indexOf('n') !== -1) {
          nh = Math.max(4, ds.orig.h - ldy);
          ny = ds.orig.y + (ds.orig.h - nh);
        }

        if (e.shiftKey && ds.orig.h > 0) {
          var ratio = ds.orig.w / ds.orig.h;
          if (h === 'se' || h === 'nw' || h === 'ne' || h === 'sw') {
            nh = Math.max(4, nw / ratio);
            if (h.indexOf('n') !== -1) ny = ds.orig.y + (ds.orig.h - nh);
          }
        }

        var patchObj = {
          x: Math.round(nx * 10) / 10,
          y: Math.round(ny * 10) / 10,
          w: Math.round(nw * 10) / 10,
          h: Math.round(nh * 10) / 10
        };

        // Corner drag on text proportionally scales font size
        if (ds.objType === 'text' && (h === 'se' || h === 'nw' || h === 'ne' || h === 'sw') && ds.orig.h > 0) {
          var scaleRatio = nh / ds.orig.h;
          patchObj.props = {
            fontSize: Math.max(8, Math.min(120, Math.round(ds.orig.fontSize * scaleRatio)))
          };
        }

        NS.Store.updateObject(ds.objId, patchObj, false);
      }
    });

    window.addEventListener('pointerup', function () {
      if (!self.dragState) return;
      var moved = self.dragState.moved;
      self.activeGuides = [];
      self.dragState = null;
      self.isInteracting = false;
      if (moved) {
        NS.Store.pushHistory();
      }
      self.render();
      if (typeof self.opts.onInteractionEnd === 'function') {
        self.opts.onInteractionEnd();
      }
    });
  };

  NS.CanvasEngine = CanvasEngine;
})();
