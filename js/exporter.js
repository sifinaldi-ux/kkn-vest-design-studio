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

  NS.Exporter = {
    buildExportSvg: buildExportSvg,
    exportSvg: exportSvg,
    exportPng: exportPng,
    exportProjectFile: exportProjectFile
  };
})();
