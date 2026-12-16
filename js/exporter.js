// High-Resolution PNG (with Transparent Option) & Editable SVG Exporter
(function () {
  var NS = (window.VestDesignStudio = window.VestDesignStudio || {});

  function renderCleanSideSvg(state, side, panelX, uid) {
    var vestInfo = NS.renderBaseVest(state.vest, side, uid + '_' + side);
    var objects = state.objects || [];
    var clippedXml = '';
    var freeXml = '';

    for (var i = 0; i < objects.length; i++) {
      var o = objects[i];
      if (o.side !== side || o.visible === false) continue;
      var svgStr = NS.renderObjectSvg(o, true);
      if (o.clipToVest) clippedXml += svgStr;
      else freeXml += svgStr;
    }

    var clipId = 'exp-clip-' + uid + '-' + side;
    var labelText = side === 'front' ? 'TAMPAK DEPAN' : 'TAMPAK BELAKANG';

    return (
      '<g id="vest-' + side + '" transform="translate(' + panelX + ', 0)">' +
      '<defs>' +
      vestInfo.defsXml +
      '<clipPath id="' + clipId + '"><path d="' + vestInfo.bodyPath + '"/></clipPath>' +
      '</defs>' +
      '<text x="280" y="15" text-anchor="middle" fill="#64748B" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" letter-spacing="1.6">' + labelText + '</text>' +
      '<g id="vest-backdrop-' + side + '">' +
      vestInfo.backdropXml +
      '</g>' +
      '<g id="vest-base-' + side + '" clip-path="url(#' + clipId + ')">' +
      vestInfo.clippedBaseXml +
      clippedXml +
      '</g>' +
      '<g id="vest-hardware-' + side + '">' +
      vestInfo.hardwareXml +
      '</g>' +
      '<g id="vest-free-elements-' + side + '">' +
      freeXml +
      '</g>' +
      '</g>'
    );
  }

  function buildExportSvg(state, opts) {
    var o = opts || {};
    var view = o.view || state.viewMode || 'dual';
    var transparent = !!o.transparent;
    var vbW = view === 'dual' ? 1120 : 560;
    var vbH = 660;
    var uid = 'ex' + Date.now().toString(36).slice(-4);

    var bgRect = transparent ? '' : '<rect x="0" y="0" width="' + vbW + '" height="' + vbH + '" fill="#FFFFFF"/>';
    var panels = '';
    if (view === 'dual') {
      panels += renderCleanSideSvg(state, 'front', 0, uid);
      panels += renderCleanSideSvg(state, 'back', 560, uid);
    } else {
      panels += renderCleanSideSvg(state, view, 0, uid);
    }

    return (
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ' + vbW + ' ' + vbH + '" width="' + vbW + '" height="' + vbH + '">\n' +
      bgRect + '\n' +
      panels + '\n' +
      '</svg>'
    );
  }

  function triggerDownload(url, filename) {
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
    }, 150);
  }

  function sanitizeFilename(name) {
    return String(name || 'vest-kkn-design')
      .toLowerCase()
      .replace(/[^a-z0-9\-_]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'vest-kkn-design';
  }

  function exportSvg(state, opts) {
    var view = (opts && opts.view) || state.viewMode || 'dual';
    var svgStr = buildExportSvg(state, opts);
    var blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var fname = sanitizeFilename(state.projectName) + '-' + view + '.svg';
    triggerDownload(url, fname);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1500);
    return svgStr;
  }

  function exportPng(state, opts, callback) {
    var o = opts || {};
    var view = o.view || state.viewMode || 'dual';
    var scale = Number(o.scale) || 2;
    var transparent = !!o.transparent;
    var vbW = view === 'dual' ? 1120 : 560;
    var vbH = 660;
    var targetW = Math.round(vbW * scale);
    var targetH = Math.round(vbH * scale);

    // Strip XML declaration for data URI Image loading
    var svgBody = buildExportSvg(state, o).replace(/^<\?xml[^>]+\?>\s*/i, '');
    var dataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgBody);

    var img = new Image();
    img.onload = function () {
      try {
        var canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        var ctx = canvas.getContext('2d');
        if (!transparent) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, targetW, targetH);
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        var pngUrl = canvas.toDataURL('image/png');
        var fname = sanitizeFilename(state.projectName) + '-' + view + (transparent ? '-transparan' : '') + '.png';
        triggerDownload(pngUrl, fname);
        if (callback) callback(null, { width: targetW, height: targetH, filename: fname });
      } catch (err) {
        if (callback) callback(err);
      }
    };
    img.onerror = function (err) {
      if (callback) callback(err || new Error('Gagal merender SVG ke PNG.'));
    };
    img.src = dataUrl;
  }

  function exportProjectFile(state) {
    var jsonStr = NS.Store.exportProjectJson();
    var blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var fname = sanitizeFilename(state.projectName) + '.kknvest.json';
    triggerDownload(url, fname);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1500);
    return fname;
  }

  function escXml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildCompareBoardSvg(items, opts) {
    var list = Array.isArray(items) ? items : [];
    if (!list.length) return '';
    var o = opts || {};
    var view = o.view || 'dual';
    var layout = o.layout || 'row'; // 'row' | 'grid2' | 'grid3' | 'col'
    var transparent = !!o.transparent;
    var title = String(o.title || '').trim();

    var innerW = view === 'dual' ? 1120 : 560;
    var cardPadX = 20;
    var cardHeadH = 62;
    var cardFootH = 54;
    var cardW = innerW + cardPadX * 2;
    var cardH = 660 + cardHeadH + cardFootH + 14;

    var cols = list.length;
    if (layout === 'grid2') cols = Math.min(2, list.length);
    else if (layout === 'grid3') cols = Math.min(3, list.length);
    else if (layout === 'col') cols = 1;

    var rows = Math.ceil(list.length / cols);
    var pad = 42;
    var gap = 36;
    var bannerH = title ? 92 : 16;

    var totalW = pad * 2 + cols * cardW + (cols - 1) * gap;
    var totalH = bannerH + pad + rows * cardH + (rows - 1) * gap;
    var stamp = Date.now().toString(36).slice(-4);

    var bgXml = transparent
      ? ''
      : '<rect x="0" y="0" width="' + totalW + '" height="' + totalH + '" fill="#F8FAFC"/>';

    var bannerXml = '';
    if (title) {
      var pillW = Math.min(totalW - 80, Math.max(360, title.length * 16 + 76));
      bannerXml =
        '<g id="board-title">' +
        '<rect x="' + Math.round((totalW - pillW) / 2) + '" y="24" width="' + pillW + '" height="48" rx="24" fill="#18181B"/>' +
        '<text x="' + Math.round(totalW / 2) + '" y="55" text-anchor="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif" font-size="21" font-weight="800" letter-spacing="1.4">' + escXml(title.toUpperCase()) + '</text>' +
        '</g>';
    }

    var cardsXml = '';
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      var colIdx = i % cols;
      var rowIdx = Math.floor(i / cols);
      var cx = pad + colIdx * (cardW + gap);
      var cy = bannerH + rowIdx * (cardH + gap);
      var uid = 'cmp' + i + '_' + stamp;

      var panels = '';
      if (view === 'dual') {
        panels += renderCleanSideSvg(item.snapshot, 'front', 0, uid);
        panels += '<line x1="560" y1="30" x2="560" y2="630" stroke="#E2E8F0" stroke-width="1" stroke-dasharray="4,4"/>';
        panels += renderCleanSideSvg(item.snapshot, 'back', 560, uid);
      } else {
        panels += renderCleanSideSvg(item.snapshot, view, 0, uid);
      }

      var cardFrame = transparent
        ? ''
        : '<rect x="0" y="0" width="' + cardW + '" height="' + cardH + '" rx="18" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>';

      var badgeXml =
        '<circle cx="42" cy="34" r="18" fill="#5C1622"/>' +
        '<text x="42" y="40" text-anchor="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif" font-size="16" font-weight="800">' + (i + 1) + '</text>' +
        '<text x="72" y="40" fill="#18181B" font-family="Plus Jakarta Sans, sans-serif" font-size="18" font-weight="800">' + escXml(item.label || ('Opsi ' + (i + 1))) + '</text>';

      var palMeta = NS.Store && NS.Store.extractDesignPaletteMeta
        ? NS.Store.extractDesignPaletteMeta(item.snapshot)
        : { name: 'Warna Custom', franchise: '', colors: [] };
      var palTitle = palMeta.name + (palMeta.franchise ? ' (' + palMeta.franchise + ')' : '');
      var footY = cardHeadH + 662;
      var swatchXml = '';
      var sx = cardW - 24;
      var colsArr = (palMeta.colors || []).slice(0, 4);
      // Draw swatches + HEX right-aligned on footer bar
      for (var ci = colsArr.length - 1; ci >= 0; ci--) {
        var hexC = String(colsArr[ci]).toUpperCase();
        sx -= 86;
        swatchXml +=
          '<rect x="' + sx + '" y="' + (footY + 14) + '" width="18" height="18" rx="4" fill="' + escXml(hexC) + '" stroke="#94A3B8" stroke-width="1"/>' +
          '<text x="' + (sx + 24) + '" y="' + (footY + 28) + '" fill="#334155" font-family="Consolas, monospace" font-size="13" font-weight="700">' + escXml(hexC) + '</text>';
        sx -= 12;
      }

      var footerXml =
        '<line x1="16" y1="' + footY + '" x2="' + (cardW - 16) + '" y2="' + footY + '" stroke="#E2E8F0" stroke-width="1.2"/>' +
        '<text x="26" y="' + (footY + 28) + '" fill="#475569" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="800">PALETTE: ' + escXml(palTitle.toUpperCase()) + '</text>' +
        swatchXml;

      cardsXml +=
        '<g id="compare-card-' + (i + 1) + '" transform="translate(' + cx + ',' + cy + ')">' +
        cardFrame +
        badgeXml +
        '<g transform="translate(' + cardPadX + ',' + cardHeadH + ')">' +
        panels +
        '</g>' +
        footerXml +
        '</g>\n';
    }

    return {
      width: totalW,
      height: totalH,
      svg:
        '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ' + totalW + ' ' + totalH + '" width="' + totalW + '" height="' + totalH + '">\n' +
        bgXml + '\n' +
        bannerXml + '\n' +
        cardsXml +
        '</svg>'
    };
  }

  function exportCompareSvg(items, opts) {
    var built = buildCompareBoardSvg(items, opts);
    if (!built || !built.svg) return null;
    var blob = new Blob([built.svg], { type: 'image/svg+xml;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var fname = sanitizeFilename((opts && opts.title) || 'perbandingan-vest-kkn') + '-' + items.length + '-desain.svg';
    triggerDownload(url, fname);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1500);
    return built;
  }

  function exportComparePng(items, opts, callback) {
    var o = opts || {};
    var built = buildCompareBoardSvg(items, o);
    if (!built || !built.svg) {
      if (callback) callback(new Error('Belum ada desain di papan pembanding.'));
      return;
    }
    var transparent = !!o.transparent;
    var maxDim = 5600;
    var desiredScale = Number(o.scale) || 1.6;
    var safeScale = Math.min(desiredScale, maxDim / Math.max(built.width, built.height));
    var targetW = Math.max(400, Math.round(built.width * safeScale));
    var targetH = Math.max(300, Math.round(built.height * safeScale));

    var svgBody = built.svg.replace(/^<\?xml[^>]+\?>\s*/i, '');
    var dataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgBody);

    var img = new Image();
    img.onload = function () {
      try {
        var canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        var ctx = canvas.getContext('2d');
        if (!transparent) {
          ctx.fillStyle = '#F8FAFC';
          ctx.fillRect(0, 0, targetW, targetH);
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        var pngUrl = canvas.toDataURL('image/png');
        var fname = sanitizeFilename(o.title || 'perbandingan-vest-kkn') + '-' + items.length + '-desain' + (transparent ? '-transparan' : '') + '.png';
        triggerDownload(pngUrl, fname);
        if (callback) callback(null, { width: targetW, height: targetH, filename: fname });
      } catch (err) {
        if (callback) callback(err);
      }
    };
    img.onerror = function (err) {
      if (callback) callback(err || new Error('Gagal merender papan pembanding ke PNG.'));
    };
    img.src = dataUrl;
  }

  NS.Exporter = {
    buildExportSvg: buildExportSvg,
    exportSvg: exportSvg,
    exportPng: exportPng,
    buildCompareBoardSvg: buildCompareBoardSvg,
    exportCompareSvg: exportCompareSvg,
    exportComparePng: exportComparePng,
    exportProjectFile: exportProjectFile
  };
})();
