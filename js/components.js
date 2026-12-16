// Individual Editable Object Renderers & Component Catalog
(function () {
  var NS = (window.VestDesignStudio = window.VestDesignStudio || {});

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function shade(hex, pct) {
    return NS.shadeColor ? NS.shadeColor(hex, pct) : hex;
  }

  function renderPocket(obj) {
    var w = Math.max(24, obj.w);
    var h = Math.max(24, obj.h);
    var p = obj.props || {};
    var v = p.variant || 'flap_box';
    var fill = p.fillColor || '#EFE6D5';
    var flap = p.flapColor || shade(fill, -8);
    var stroke = p.strokeColor || '#27272A';
    var accent = p.accentColor || shade(fill, -24);
    var stitch = p.stitching !== false;
    var crv = p.curve != null ? Math.min(Math.max(0, Number(p.curve)), w / 2, h / 2) : 5;

    var stitchAttr = stitch
      ? ' stroke="' + stroke + '" stroke-width="0.8" stroke-dasharray="3,2.2" opacity="0.55"'
      : '';

    if (v === 'zip_horiz') {
      return (
        '<rect x="0" y="' + (h * 0.25) + '" width="' + w + '" height="' + (h * 0.75) + '" rx="' + Math.min(crv, h * 0.35) + '" fill="' + fill + '" fill-opacity="0.35" stroke="' + stroke + '" stroke-width="1.2"/>' +
        '<rect x="0" y="0" width="' + w + '" height="' + Math.min(18, h * 0.36) + '" rx="' + Math.min(crv, 8) + '" fill="' + flap + '" stroke="' + stroke + '" stroke-width="1.3"/>' +
        '<line x1="6" y1="' + Math.min(9, h * 0.18) + '" x2="' + (w - 6) + '" y2="' + Math.min(9, h * 0.18) + '" stroke="' + stroke + '" stroke-width="2.4" stroke-linecap="round"/>' +
        '<rect x="' + (w - 20) + '" y="' + (Math.min(9, h * 0.18) - 4) + '" width="9" height="8" rx="2" fill="' + accent + '" stroke="' + stroke + '" stroke-width="1"/>' +
        (stitch ? '<line x1="4" y1="' + (h - 5) + '" x2="' + (w - 4) + '" y2="' + (h - 5) + '" fill="none"' + stitchAttr + '/>' : '')
      );
    }

    if (v === 'zip_vert') {
      return (
        '<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="' + crv + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.3"/>' +
        '<line x1="' + (w * 0.22) + '" y1="8" x2="' + (w * 0.22) + '" y2="' + (h - 8) + '" stroke="' + stroke + '" stroke-width="3.2" stroke-linecap="round"/>' +
        '<rect x="' + (w * 0.22 - 4) + '" y="16" width="8" height="11" rx="2" fill="' + accent + '" stroke="' + stroke + '" stroke-width="1"/>' +
        (stitch ? '<rect x="4" y="4" width="' + (w - 8) + '" height="' + (h - 8) + '" rx="3" fill="none"' + stitchAttr + '/>' : '')
      );
    }

    if (v === 'slanted_welt') {
      return (
        '<polygon points="0,12 ' + w + ',0 ' + w + ',' + h + ' 0,' + h + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.3"/>' +
        '<polygon points="0,12 ' + w + ',0 ' + w + ',12 0,24" fill="' + flap + '" stroke="' + stroke + '" stroke-width="1.2"/>' +
        (stitch ? '<line x1="6" y1="' + (h - 6) + '" x2="' + (w - 6) + '" y2="' + (h - 6) + '" fill="none"' + stitchAttr + '/>' : '')
      );
    }

    if (v === 'cargo_2in1') {
      var flapH = Math.round(h * 0.3);
      return (
        '<rect x="2" y="4" width="' + (w - 4) + '" height="' + (h - 4) + '" rx="' + crv + '" fill="#000000" opacity="0.14"/>' +
        '<rect x="0" y="0" width="' + w + '" height="' + (h - 3) + '" rx="' + crv + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.4"/>' +
        '<rect x="' + (w * 0.45) + '" y="' + (flapH + 4) + '" width="' + (w * 0.1) + '" height="' + (h - flapH - 12) + '" fill="' + shade(fill, -18) + '"/>' +
        '<rect x="0" y="0" width="' + w + '" height="' + flapH + '" rx="' + Math.min(crv, flapH / 2) + '" fill="' + flap + '" stroke="' + stroke + '" stroke-width="1.4"/>' +
        '<rect x="' + (w / 2 - 7) + '" y="' + (flapH - 10) + '" width="14" height="18" rx="3" fill="' + accent + '" stroke="' + stroke + '" stroke-width="1"/>' +
        '<rect x="8" y="' + (h * 0.56) + '" width="' + (w - 16) + '" height="' + (h * 0.36) + '" rx="3" fill="' + flap + '" stroke="' + stroke + '" stroke-width="1.1"/>' +
        '<line x1="14" y1="' + (h * 0.61) + '" x2="' + (w - 14) + '" y2="' + (h * 0.61) + '" stroke="' + stroke + '" stroke-width="2.2"/>'
      );
    }

    if (v === 'ref_slit_tab') {
      return (
        '<rect x="2" y="4" width="' + (w - 4) + '" height="' + (h - 4) + '" rx="' + crv + '" fill="#000000" opacity="0.14"/>' +
        '<rect x="0" y="0" width="' + w + '" height="' + (h - 3) + '" rx="' + crv + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.4"/>' +
        '<rect x="' + (w * 0.455) + '" y="' + (h * 0.34) + '" width="' + (w * 0.09) + '" height="' + (h * 0.58) + '" rx="2" fill="#FFFFFF" opacity="0.85" stroke="' + stroke + '" stroke-width="0.9"/>' +
        '<path d="M0,' + Math.min(crv, 10) + ' Q0,0 ' + Math.min(crv, 10) + ',0 L' + (w - Math.min(crv, 10)) + ',0 Q' + w + ',0 ' + w + ',' + Math.min(crv, 10) + ' L' + w + ',' + (h * 0.3) + ' L0,' + (h * 0.3) + ' Z" fill="' + flap + '" stroke="' + stroke + '" stroke-width="1.4"/>' +
        '<rect x="' + (w * 0.34) + '" y="7" width="' + (w * 0.32) + '" height="' + Math.max(12, h * 0.14) + '" rx="2" fill="none" stroke="' + stroke + '" stroke-width="0.9" opacity="0.7"/>' +
        '<line x1="' + (w * 0.34) + '" y1="7" x2="' + (w * 0.66) + '" y2="' + (7 + Math.max(12, h * 0.14)) + '" stroke="' + stroke + '" stroke-width="0.8" opacity="0.55"/>' +
        '<line x1="' + (w * 0.66) + '" y1="7" x2="' + (w * 0.34) + '" y2="' + (7 + Math.max(12, h * 0.14)) + '" stroke="' + stroke + '" stroke-width="0.8" opacity="0.55"/>'
      );
    }

    if (v === 'cargo_twotone_snap') {
      var flH = Math.round(h * 0.34);
      return (
        '<rect x="2" y="4" width="' + (w - 4) + '" height="' + (h - 4) + '" rx="' + crv + '" fill="#000000" opacity="0.14"/>' +
        '<rect x="0" y="0" width="' + w + '" height="' + (h - 3) + '" rx="' + crv + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.4"/>' +
        // Dual pleated cargo bellows like Vest_Creame_2_Cargo_TwoTone
        '<rect x="' + (w * 0.24) + '" y="' + flH + '" width="' + (w * 0.1) + '" height="' + (h - flH - 8) + '" fill="' + shade(fill, -16) + '"/>' +
        '<rect x="' + (w * 0.66) + '" y="' + flH + '" width="' + (w * 0.1) + '" height="' + (h - flH - 8) + '" fill="' + shade(fill, -16) + '"/>' +
        // Contrast pointed flap + center metal snap button
        '<path d="M0,' + Math.min(crv, 6) + ' Q0,0 ' + Math.min(crv, 6) + ',0 L' + (w - Math.min(crv, 6)) + ',0 Q' + w + ',0 ' + w + ',' + Math.min(crv, 6) + ' L' + w + ',' + (flH - 6) + ' L' + (w / 2) + ',' + (flH + 9) + ' L0,' + (flH - 6) + ' Z" fill="' + flap + '" stroke="' + stroke + '" stroke-width="1.4"/>' +
        '<circle cx="' + (w / 2) + '" cy="' + (flH - 3) + '" r="6" fill="' + accent + '" stroke="' + stroke + '" stroke-width="1.2"/>' +
        '<circle cx="' + (w / 2) + '" cy="' + (flH - 3) + '" r="2.2" fill="#FFFFFF" opacity="0.45"/>' +
        (stitch ? '<rect x="4" y="4" width="' + (w - 8) + '" height="' + (h - 11) + '" rx="' + Math.max(1, crv - 2) + '" fill="none"' + stitchAttr + '/>' : '')
      );
    }

    if (v === 'slanted_welt_trim') {
      return (
        '<polygon points="0,0 ' + (w * 0.42) + ',0 ' + w + ',' + h + ' ' + (w * 0.58) + ',' + h + '" fill="' + flap + '" stroke="' + stroke + '" stroke-width="1.4"/>' +
        '<line x1="' + (w * 0.2) + '" y1="4" x2="' + (w * 0.78) + '" y2="' + (h - 4) + '" stroke="' + stroke + '" stroke-width="0.9" stroke-dasharray="3,2" opacity="0.65"/>'
      );
    }

    if (v === 'cargo_3d') {
      var fH = Math.round(h * 0.32);
      return (
        '<rect x="2" y="4" width="' + (w - 4) + '" height="' + (h - 4) + '" rx="' + crv + '" fill="#000000" opacity="0.14"/>' +
        '<rect x="0" y="0" width="' + w + '" height="' + (h - 3) + '" rx="' + crv + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.4"/>' +
        '<rect x="' + (w * 0.45) + '" y="' + fH + '" width="' + (w * 0.1) + '" height="' + (h - fH - 8) + '" fill="' + shade(fill, -20) + '"/>' +
        '<path d="M0,' + Math.min(crv, 10) + ' Q0,0 ' + Math.min(crv, 10) + ',0 L' + (w - Math.min(crv, 10)) + ',0 Q' + w + ',0 ' + w + ',' + Math.min(crv, 10) + ' L' + w + ',' + (fH - 6) + ' L' + (w / 2) + ',' + (fH + 6) + ' L0,' + (fH - 6) + ' Z" fill="' + flap + '" stroke="' + stroke + '" stroke-width="1.4"/>' +
        '<rect x="' + (w / 2 - 7) + '" y="' + (fH - 12) + '" width="14" height="22" rx="3" fill="' + accent + '" stroke="' + stroke + '" stroke-width="1"/>' +
        (stitch ? '<rect x="5" y="5" width="' + (w - 10) + '" height="' + (h - 13) + '" rx="' + Math.max(1, crv - 2) + '" fill="none"' + stitchAttr + '/>' : '')
      );
    }

    // Default flap_box
    var bh = Math.round(h * 0.33);
    return (
      '<rect x="2" y="4" width="' + (w - 4) + '" height="' + (h - 4) + '" rx="' + crv + '" fill="#000000" opacity="0.12"/>' +
      '<rect x="0" y="0" width="' + w + '" height="' + (h - 3) + '" rx="' + crv + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.4"/>' +
      '<line x1="' + (w / 2) + '" y1="' + bh + '" x2="' + (w / 2) + '" y2="' + (h - 6) + '" stroke="' + shade(fill, -24) + '" stroke-width="1.5"/>' +
      '<rect x="0" y="0" width="' + w + '" height="' + bh + '" rx="' + Math.min(crv, bh / 2) + '" fill="' + flap + '" stroke="' + stroke + '" stroke-width="1.4"/>' +
      '<rect x="' + (w / 2 - 6) + '" y="' + (bh - 10) + '" width="12" height="19" rx="2.5" fill="' + accent + '" stroke="' + stroke + '" stroke-width="1"/>' +
      (stitch ? '<rect x="4" y="4" width="' + (w - 8) + '" height="' + (h - 11) + '" rx="' + Math.max(1, crv - 2) + '" fill="none"' + stitchAttr + '/>' : '')
    );
  }

  function renderPatch(obj) {
    var w = Math.max(12, obj.w);
    var h = Math.max(12, obj.h);
    var p = obj.props || {};
    var v = p.variant || 'velcro_rect';
    var fill = p.fillColor || '#18181B';
    var stroke = p.strokeColor || '#EFE6D5';
    var textColor = p.textColor || '#FFFFFF';
    var label = p.label || '';

    if (v === 'flag_id') {
      return (
        '<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="2" fill="#FFFFFF" stroke="' + stroke + '" stroke-width="1.4"/>' +
        '<rect x="0.8" y="0.8" width="' + (w - 1.6) + '" height="' + (h / 2 - 0.8) + '" rx="1" fill="#DC2626"/>' +
        '<rect x="1.5" y="1.5" width="' + (w - 3) + '" height="' + (h - 3) + '" fill="none" stroke="#000000" stroke-width="0.6" stroke-dasharray="2,1.5" opacity="0.35"/>'
      );
    }

    if (v === 'circle_badge') {
      var r = Math.min(w, h) / 2;
      return (
        '<circle cx="' + (w / 2) + '" cy="' + (h / 2) + '" r="' + (r - 1) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>' +
        '<circle cx="' + (w / 2) + '" cy="' + (h / 2) + '" r="' + Math.max(4, r - 5) + '" fill="none" stroke="' + stroke + '" stroke-width="0.8" stroke-dasharray="3,2" opacity="0.7"/>' +
        (label ? '<text x="' + (w / 2) + '" y="' + (h / 2 + 4) + '" text-anchor="middle" fill="' + textColor + '" font-family="Plus Jakarta Sans, sans-serif" font-size="' + Math.max(8, Math.round(r * 0.34)) + '" font-weight="700">' + esc(label) + '</text>' : '')
      );
    }

    if (v === 'shield_badge') {
      var pts = '0,0 ' + w + ',0 ' + w + ',' + (h * 0.62) + ' ' + (w / 2) + ',' + h + ' 0,' + (h * 0.62);
      return (
        '<polygon points="' + pts + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2" stroke-linejoin="round"/>' +
        (label ? '<text x="' + (w / 2) + '" y="' + (h * 0.48) + '" text-anchor="middle" fill="' + textColor + '" font-family="Oswald, sans-serif" font-size="' + Math.max(9, Math.round(w * 0.18)) + '" font-weight="700">' + esc(label) + '</text>' : '')
      );
    }

    if (v === 'snap_strap') {
      return (
        '<rect x="0" y="2" width="' + w + '" height="' + (h - 4) + '" rx="' + ((h - 4) / 2) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.4"/>' +
        '<circle cx="' + (h / 2) + '" cy="' + (h / 2) + '" r="' + Math.max(4, h * 0.22) + '" fill="#18181B" stroke="#A1A1AA" stroke-width="1.5"/>'
      );
    }

    if (v === 'shoulder_loop') {
      return (
        '<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="3" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.2"/>' +
        '<line x1="2" y1="' + (h * 0.72) + '" x2="' + (w - 2) + '" y2="' + (h * 0.72) + '" stroke="' + stroke + '" stroke-width="1" opacity="0.6"/>'
      );
    }

    if (v === 'side_buckle') {
      return (
        '<rect x="0" y="' + (h * 0.14) + '" width="' + w + '" height="' + (h * 0.72) + '" rx="3" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.3"/>' +
        '<rect x="' + (w * 0.32) + '" y="0" width="' + (w * 0.36) + '" height="' + h + '" rx="3" fill="' + stroke + '" stroke="#09090B" stroke-width="1"/>' +
        '<rect x="' + (w * 0.44) + '" y="' + (h * 0.2) + '" width="' + (w * 0.12) + '" height="' + (h * 0.6) + '" rx="1" fill="' + fill + '" opacity="0.85"/>'
      );
    }

    if (v === 'back_vent_flap') {
      return (
        '<rect x="0" y="' + (h * 0.55) + '" width="' + w + '" height="' + (h * 0.45) + '" fill="#000000" opacity="0.16"/>' +
        '<rect x="0" y="0" width="' + w + '" height="' + (h * 0.78) + '" rx="2" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.2"/>' +
        '<line x1="4" y1="' + (h * 0.6) + '" x2="' + (w - 4) + '" y2="' + (h * 0.6) + '" stroke="' + stroke + '" stroke-width="0.8" stroke-dasharray="3,2.5" opacity="0.55"/>'
      );
    }

    if (v === 'd_ring') {
      return (
        '<rect x="' + (w * 0.25) + '" y="0" width="' + (w * 0.5) + '" height="' + (h * 0.48) + '" rx="2" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.2"/>' +
        '<path d="M' + (w * 0.16) + ',' + (h * 0.45) + ' L' + (w * 0.84) + ',' + (h * 0.45) + ' A' + (w * 0.34) + ',' + (h * 0.42) + ' 0 1,1 ' + (w * 0.16) + ',' + (h * 0.45) + ' Z" fill="none" stroke="' + stroke + '" stroke-width="3.2"/>'
      );
    }

    // Default velcro_rect / nametag
    var pCrv = p.curve != null ? Math.min(Math.max(0, Number(p.curve)), w / 2, h / 2) : 3;
    return (
      '<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="' + pCrv + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.5"/>' +
      '<rect x="3" y="3" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="' + Math.max(1, pCrv - 1.5) + '" fill="none" stroke="' + stroke + '" stroke-width="0.7" stroke-dasharray="2.5,2" opacity="0.7"/>' +
      (label ? '<text x="' + (w / 2) + '" y="' + (h / 2 + 4) + '" text-anchor="middle" fill="' + textColor + '" font-family="Plus Jakarta Sans, sans-serif" font-size="' + Math.max(9, Math.min(16, Math.round(h * 0.44))) + '" font-weight="700" letter-spacing="1">' + esc(label) + '</text>' : '')
    );
  }

  function renderStripe(obj) {
    var w = Math.max(10, obj.w);
    var h = Math.max(4, obj.h);
    var p = obj.props || {};
    var v = p.variant || 'band';
    var col = p.color || '#C7B89E';
    var sec = p.secondaryColor || '#FFFFFF';
    var stroke = p.strokeColor || '#27272A';
    var curve = Number(p.curve) || 0;

    if (curve !== 0 && v !== 'chevron') {
      var dMain = 'M0,0 Q' + (w / 2) + ',' + (-curve) + ' ' + w + ',0 L' + w + ',' + h + ' Q' + (w / 2) + ',' + (h - curve) + ' 0,' + h + ' Z';
      if (v === 'double_line') {
        var bH = Math.max(2, h * 0.32);
        var dTop = 'M0,0 Q' + (w / 2) + ',' + (-curve) + ' ' + w + ',0 L' + w + ',' + bH + ' Q' + (w / 2) + ',' + (bH - curve) + ' 0,' + bH + ' Z';
        var dBot = 'M0,' + (h - bH) + ' Q' + (w / 2) + ',' + (h - bH - curve) + ' ' + w + ',' + (h - bH) + ' L' + w + ',' + h + ' Q' + (w / 2) + ',' + (h - curve) + ' 0,' + h + ' Z';
        return '<path d="' + dTop + '" fill="' + col + '"/><path d="' + dBot + '" fill="' + sec + '"/>';
      }
      if (v === 'reflective') {
        var dMid = 'M0,' + (h * 0.26) + ' Q' + (w / 2) + ',' + (h * 0.26 - curve) + ' ' + w + ',' + (h * 0.26) + ' L' + w + ',' + (h * 0.74) + ' Q' + (w / 2) + ',' + (h * 0.74 - curve) + ' 0,' + (h * 0.74) + ' Z';
        return '<path d="' + dMain + '" fill="' + col + '" stroke="' + stroke + '" stroke-width="0.8"/><path d="' + dMid + '" fill="' + sec + '" opacity="0.85"/>';
      }
      return '<path d="' + dMain + '" fill="' + col + '" stroke="' + stroke + '" stroke-width="0.9"/>';
    }

    if (v === 'double_line') {
      var barH = Math.max(2, h * 0.32);
      return (
        '<rect x="0" y="0" width="' + w + '" height="' + barH + '" fill="' + col + '"/>' +
        '<rect x="0" y="' + (h - barH) + '" width="' + w + '" height="' + barH + '" fill="' + sec + '"/>'
      );
    }

    if (v === 'reflective') {
      return (
        '<rect x="0" y="0" width="' + w + '" height="' + h + '" fill="' + col + '" stroke="' + stroke + '" stroke-width="0.8"/>' +
        '<rect x="0" y="' + (h * 0.26) + '" width="' + w + '" height="' + (h * 0.48) + '" fill="' + sec + '" opacity="0.85"/>'
      );
    }

    if (v === 'chevron') {
      return (
        '<polygon points="0,0 ' + (w / 2) + ',' + (h * 0.6) + ' ' + w + ',0 ' + w + ',' + (h * 0.4) + ' ' + (w / 2) + ',' + h + ' 0,' + (h * 0.4) + '" fill="' + col + '" stroke="' + stroke + '" stroke-width="1"/>'
      );
    }

    // Default solid band with clean top/bottom border stitch
    return (
      '<rect x="0" y="0" width="' + w + '" height="' + h + '" fill="' + col + '"/>' +
      '<line x1="0" y1="0.8" x2="' + w + '" y2="0.8" stroke="' + stroke + '" stroke-width="1" opacity="0.45"/>' +
      '<line x1="0" y1="' + (h - 0.8) + '" x2="' + w + '" y2="' + (h - 0.8) + '" stroke="' + stroke + '" stroke-width="1" opacity="0.45"/>'
    );
  }

  function renderText(obj, forExport) {
    var w = Math.max(20, obj.w);
    var h = Math.max(16, obj.h);
    var p = obj.props || {};
    var text = p.text || 'Teks Baru';
    var fontSize = Number(p.fontSize) || 24;
    var fontFamily = p.fontFamily || 'Plus Jakarta Sans';
    var fontWeight = p.fontWeight || '700';
    var fontStyle = p.fontStyle || 'normal';
    var color = p.color || '#18181B';
    var align = p.align || 'center';
    var letterSpacing = Number(p.letterSpacing) || 0;
    var curve = Number(p.curve) || 0;

    if (curve !== 0) {
      var cleanId = String(obj.id || 't').replace(/[^a-zA-Z0-9_-]/g, '');
      var pathId = 'txtpath_' + cleanId + (forExport ? '_ex' : '_cv');
      var midY = h / 2 + fontSize * 0.3;
      var dy = -curve * 1.4;
      var dArc = 'M 4,' + midY.toFixed(1) + ' Q ' + (w / 2).toFixed(1) + ',' + (midY + dy).toFixed(1) + ' ' + (w - 4).toFixed(1) + ',' + midY.toFixed(1);
      var singleLine = String(text).replace(/\n+/g, ' ');
      return (
        '<rect x="0" y="0" width="' + w + '" height="' + h + '" fill="transparent"/>' +
        '<defs><path id="' + pathId + '" d="' + dArc + '"/></defs>' +
        '<text fill="' + color + '" font-family="\'' + esc(fontFamily) + '\', sans-serif" ' +
        'font-size="' + fontSize + '" font-weight="' + fontWeight + '" font-style="' + fontStyle + '" ' +
        'letter-spacing="' + letterSpacing + '">' +
        '<textPath href="#' + pathId + '" startOffset="50%" text-anchor="middle">' + esc(singleLine) + '</textPath>' +
        '</text>'
      );
    }

    var anchor = 'middle';
    var tx = w / 2;
    if (align === 'left') {
      anchor = 'start';
      tx = 4;
    } else if (align === 'right') {
      anchor = 'end';
      tx = w - 4;
    }

    var lines = String(text).split('\n');
    var lineH = fontSize * 1.15;
    var totalH = lines.length * lineH;
    var startY = (h - totalH) / 2 + fontSize * 0.88;

    var tspans = '';
    for (var i = 0; i < lines.length; i++) {
      tspans +=
        '<tspan x="' + tx + '" y="' + (startY + i * lineH).toFixed(1) + '">' + esc(lines[i] || ' ') + '</tspan>';
    }

    return (
      '<rect x="0" y="0" width="' + w + '" height="' + h + '" fill="transparent"/>' +
      '<text text-anchor="' + anchor + '" fill="' + color + '" ' +
      'font-family="\'' + esc(fontFamily) + '\', sans-serif" ' +
      'font-size="' + fontSize + '" font-weight="' + fontWeight + '" font-style="' + fontStyle + '" ' +
      'letter-spacing="' + letterSpacing + '">' +
      tspans +
      '</text>'
    );
  }

  function renderImage(obj, forExport) {
    var w = Math.max(16, obj.w);
    var h = Math.max(16, obj.h);
    var p = obj.props || {};
    var src = p.src || '';
    var fit = p.fit === 'cover' ? 'xMidYMid slice' : 'xMidYMid meet';
    var crvPct = Math.max(0, Math.min(50, Number(p.curve) || 0));
    if (!src) {
      return (
        '<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="6" fill="#F4F4F5" stroke="#A1A1AA" stroke-dasharray="4,3"/>' +
        '<text x="' + (w / 2) + '" y="' + (h / 2 + 4) + '" text-anchor="middle" fill="#71717A" font-size="11">Gambar</text>'
      );
    }
    if (crvPct > 0) {
      var imgCid = 'imgclip_' + String(obj.id || 'i').replace(/[^a-zA-Z0-9_-]/g, '') + (forExport ? '_ex' : '_cv');
      var rxVal = ((crvPct / 100) * Math.min(w, h)).toFixed(1);
      return (
        '<defs><clipPath id="' + imgCid + '"><rect x="0" y="0" width="' + w + '" height="' + h + '" rx="' + rxVal + '"/></clipPath></defs>' +
        '<image href="' + esc(src) + '" x="0" y="0" width="' + w + '" height="' + h + '" preserveAspectRatio="' + fit + '" clip-path="url(#' + imgCid + ')"/>'
      );
    }
    return (
      '<image href="' + esc(src) + '" x="0" y="0" width="' + w + '" height="' + h + '" preserveAspectRatio="' + fit + '"/>'
    );
  }

  function renderShape(obj, forExport) {
    var w = Math.max(6, obj.w);
    var h = Math.max(4, obj.h);
    var p = obj.props || {};
    var v = p.variant || 'rect';
    var fill = p.fillColor || '#EFE6D5';
    var stroke = p.strokeColor || '#18181B';
    var sw = Number(p.strokeWidth) || 0;
    var br = Math.max(0, Number(p.borderRadius) || 0);
    var stAttr = sw > 0 ? ' stroke="' + stroke + '" stroke-width="' + sw + '" stroke-linejoin="round"' : ' stroke="none"';

    var fx = p.flipX ? w : 0;
    var sx = p.flipX ? -1 : 1;
    var fy = p.flipY ? h : 0;
    var sy = p.flipY ? -1 : 1;
    var flipOpen = (p.flipX || p.flipY) ? '<g transform="translate(' + fx + ',' + fy + ') scale(' + sx + ',' + sy + ')">' : '';
    var flipClose = (p.flipX || p.flipY) ? '</g>' : '';

    var body = '';
    var defs = '';

    var shapeCurve = Number(p.curve) || 0;
    if (v === 'rect' || v === 'rounded_rect') {
      if (shapeCurve !== 0) {
        var dSC = 'M0,0 L' + w + ',0 L' + w + ',' + h + ' Q' + (w / 2) + ',' + (h - shapeCurve * 1.4) + ' 0,' + h + ' Z';
        body = '<path d="' + dSC + '" fill="' + fill + '"' + stAttr + '/>';
      } else {
        var rRect = v === 'rounded_rect'
          ? (br > 0 ? Math.min(br, w / 2, h / 2) : Math.min(22, w * 0.16, h * 0.25))
          : Math.min(br, w / 2, h / 2);
        body = '<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="' + rRect + '" fill="' + fill + '"' + stAttr + '/>';
      }
    } else if (v === 'ellipse') {
      body = '<ellipse cx="' + (w / 2) + '" cy="' + (h / 2) + '" rx="' + (w / 2) + '" ry="' + (h / 2) + '" fill="' + fill + '"' + stAttr + '/>';
    } else if (v === 'triangle') {
      body = '<polygon points="' + (w / 2) + ',0 ' + w + ',' + h + ' 0,' + h + '" fill="' + fill + '"' + stAttr + '/>';
    } else if (v === 'diamond') {
      body = '<polygon points="' + (w / 2) + ',0 ' + w + ',' + (h / 2) + ' ' + (w / 2) + ',' + h + ' 0,' + (h / 2) + '" fill="' + fill + '"' + stAttr + '/>';
    } else if (v === 'trapezoid') {
      var inset = w * 0.16;
      body = '<polygon points="' + inset + ',0 ' + (w - inset) + ',0 ' + w + ',' + h + ' 0,' + h + '" fill="' + fill + '"' + stAttr + '/>';
    } else if (v === 'hexagon') {
      body = '<polygon points="' + (w * 0.25) + ',0 ' + (w * 0.75) + ',0 ' + w + ',' + (h / 2) + ' ' + (w * 0.75) + ',' + h + ' ' + (w * 0.25) + ',' + h + ' 0,' + (h / 2) + '" fill="' + fill + '"' + stAttr + '/>';
    } else if (v === 'star') {
      var pts = [];
      var cxS = w / 2;
      var cyS = h / 2;
      for (var k = 0; k < 10; k++) {
        var rFrac = k % 2 === 0 ? 1 : 0.42;
        var ang = (Math.PI / 5) * k - Math.PI / 2;
        pts.push((cxS + Math.cos(ang) * (w / 2) * rFrac).toFixed(1) + ',' + (cyS + Math.sin(ang) * (h / 2) * rFrac).toFixed(1));
      }
      body = '<polygon points="' + pts.join(' ') + '" fill="' + fill + '"' + stAttr + '/>';
    } else if (v === 'diag_left') {
      if (shapeCurve !== 0) {
        body = '<path d="M0,0 L' + w + ',0 L' + w + ',' + (h * 0.55) + ' Q' + (w / 2) + ',' + (h * 0.78 - shapeCurve) + ' 0,' + h + ' Z" fill="' + fill + '"' + stAttr + '/>';
      } else {
        body = '<polygon points="0,0 ' + w + ',0 ' + w + ',' + (h * 0.55) + ' 0,' + h + '" fill="' + fill + '"' + stAttr + '/>';
      }
    } else if (v === 'diag_right') {
      if (shapeCurve !== 0) {
        body = '<path d="M0,0 L' + w + ',0 L' + w + ',' + h + ' Q' + (w / 2) + ',' + (h * 0.78 - shapeCurve) + ' 0,' + (h * 0.55) + ' Z" fill="' + fill + '"' + stAttr + '/>';
      } else {
        body = '<polygon points="0,0 ' + w + ',0 ' + w + ',' + h + ' 0,' + (h * 0.55) + '" fill="' + fill + '"' + stAttr + '/>';
      }
    } else if (v === 'wave_top') {
      var dWT =
        'M0,' + (h * 0.22) + ' C' + (w * 0.25) + ',0 ' + (w * 0.35) + ',' + (h * 0.44) + ' ' + (w * 0.55) + ',' + (h * 0.22) +
        ' C' + (w * 0.75) + ',0 ' + (w * 0.88) + ',' + (h * 0.35) + ' ' + w + ',' + (h * 0.16) +
        ' L' + w + ',' + h + ' L0,' + h + ' Z';
      body = '<path d="' + dWT + '" fill="' + fill + '"' + stAttr + '/>';
    } else if (v === 'wave_bottom') {
      var dWB =
        'M0,0 L' + w + ',0 L' + w + ',' + (h * 0.76) +
        ' C' + (w * 0.75) + ',' + h + ' ' + (w * 0.62) + ',' + (h * 0.54) + ' ' + (w * 0.42) + ',' + (h * 0.78) +
        ' C' + (w * 0.24) + ',' + h + ' ' + (w * 0.1) + ',' + (h * 0.65) + ' 0,' + (h * 0.84) + ' Z';
      body = '<path d="' + dWB + '" fill="' + fill + '"' + stAttr + '/>';
    } else if (v === 'chevron_block') {
      var dChv = shapeCurve !== 0
        ? 'M0,0 L' + w + ',0 L' + w + ',' + (h * 0.68) + ' Q' + (w / 2) + ',' + (h - shapeCurve * 0.8) + ' 0,' + (h * 0.68) + ' Z'
        : 'M0,0 L' + w + ',0 L' + w + ',' + (h * 0.68) + ' L' + (w / 2) + ',' + h + ' L0,' + (h * 0.68) + ' Z';
      body = '<path d="' + dChv + '" fill="' + fill + '"' + stAttr + '/>';
    } else if (v === 'corner_arc') {
      var dArc = 'M0,0 L' + w + ',0 Q' + (w * 0.86) + ',' + (h * 0.86) + ' 0,' + h + ' Z';
      body = '<path d="' + dArc + '" fill="' + fill + '"' + stAttr + '/>';
    } else if (v === 'shoulder_cap') {
      var dCap = 'M0,0 L' + w + ',0 L' + w + ',' + (h * 0.45) + ' Q' + (w * 0.55) + ',' + (h * 0.72) + ' 0,' + h + ' Z';
      body = '<path d="' + dCap + '" fill="' + fill + '"' + stAttr + '/>';
    } else if (v.indexOf('callig_') === 0) {
      var ctSpec = null;
      var ctList = NS.CALLIGRAPHY_LETTERS || NS.CALLIGRAPHY_T_PRESETS || [];
      for (var ci = 0; ci < ctList.length; ci++) {
        if (ctList[ci].variant === v) {
          ctSpec = ctList[ci];
          break;
        }
      }
      if (ctSpec) {
        var ctScaleX = (w / 160).toFixed(4);
        var ctScaleY = (h / 160).toFixed(4);
        var baseW = sw > 0 ? Math.max(2.2, sw * 1.9) : (ctSpec.defaultThickness || 5.2);
        var accentW = (baseW * 1.35).toFixed(2);
        var mainPath =
          '<path d="' + ctSpec.d + '" fill="none" stroke="' + fill + '" stroke-width="' + baseW.toFixed(2) +
          '" stroke-linecap="round" stroke-linejoin="round"/>';
        var stemPath = ctSpec.stemD
          ? '<path d="' + ctSpec.stemD + '" fill="none" stroke="' + fill + '" stroke-width="' + accentW +
            '" stroke-linecap="round" stroke-linejoin="round"/>'
          : '';
        body =
          '<rect x="0" y="0" width="' + w + '" height="' + h + '" fill="transparent"/>' +
          '<g transform="scale(' + ctScaleX + ',' + ctScaleY + ')">' +
          mainPath + stemPath +
          '</g>';
      } else {
        body = '<rect x="0" y="0" width="' + w + '" height="' + h + '" fill="transparent"/>';
      }
    } else if (v.indexOf('motif_') === 0) {
      var patId = 'pat_' + String(obj.id || 'm').replace(/[^a-zA-Z0-9_-]/g, '') + (forExport ? '_ex' : '_cv');
      var patCol = p.patternColor || (sw > 0 ? stroke : shade(fill, -26));
      if (v === 'motif_diag_stripes') {
        defs =
          '<defs><pattern id="' + patId + '" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
          '<rect width="18" height="18" fill="' + fill + '"/>' +
          '<rect width="7" height="18" fill="' + patCol + '" opacity="0.45"/>' +
          '</pattern></defs>';
      } else if (v === 'motif_grid') {
        defs =
          '<defs><pattern id="' + patId + '" width="22" height="22" patternUnits="userSpaceOnUse">' +
          '<rect width="22" height="22" fill="' + fill + '"/>' +
          '<path d="M 22 0 L 0 0 0 22" fill="none" stroke="' + patCol + '" stroke-width="1.4" opacity="0.45"/>' +
          '</pattern></defs>';
      } else if (v === 'motif_dots') {
        defs =
          '<defs><pattern id="' + patId + '" width="18" height="18" patternUnits="userSpaceOnUse">' +
          '<rect width="18" height="18" fill="' + fill + '"/>' +
          '<circle cx="9" cy="9" r="3.2" fill="' + patCol + '" opacity="0.5"/>' +
          '</pattern></defs>';
      } else {
        // motif_topo outdoor topographic contour lines
        defs =
          '<defs><pattern id="' + patId + '" width="64" height="64" patternUnits="userSpaceOnUse">' +
          '<rect width="64" height="64" fill="' + fill + '"/>' +
          '<path d="M-8,18 Q16,4 36,20 T72,18 M-8,46 Q18,30 38,48 T72,44 M10,-6 Q26,18 12,40 T18,72" fill="none" stroke="' + patCol + '" stroke-width="1.2" opacity="0.4"/>' +
          '<circle cx="48" cy="34" r="10" fill="none" stroke="' + patCol + '" stroke-width="1" opacity="0.35"/>' +
          '</pattern></defs>';
      }
      var mRad = Math.min(br, w / 2, h / 2);
      if (shapeCurve !== 0) {
        var dMC = 'M0,0 L' + w + ',0 L' + w + ',' + h + ' Q' + (w / 2) + ',' + (h - shapeCurve * 1.4) + ' 0,' + h + ' Z';
        body = defs + '<path d="' + dMC + '" fill="url(#' + patId + ')"' + stAttr + '/>';
      } else {
        body = defs + '<rect x="0" y="0" width="' + w + '" height="' + h + '" rx="' + mRad + '" fill="url(#' + patId + ')"' + stAttr + '/>';
      }
    } else {
      body = '<rect x="0" y="0" width="' + w + '" height="' + h + '" fill="' + fill + '"' + stAttr + '/>';
    }

    return flipOpen + body + flipClose;
  }

  function renderObjectSvg(obj, forExport) {
    if (!obj || obj.visible === false) return '';
    var inner = '';
    if (obj.type === 'shape') inner = renderShape(obj, forExport);
    else if (obj.type === 'pocket') inner = renderPocket(obj);
    else if (obj.type === 'patch') inner = renderPatch(obj);
    else if (obj.type === 'stripe') inner = renderStripe(obj);
    else if (obj.type === 'text') inner = renderText(obj, forExport);
    else if (obj.type === 'image') inner = renderImage(obj, forExport);

    var cx = obj.w / 2;
    var cy = obj.h / 2;
    var rot = Number(obj.rotation) || 0;
    var op = obj.opacity == null ? 1 : Number(obj.opacity);
    var tf = 'translate(' + Number(obj.x).toFixed(1) + ',' + Number(obj.y).toFixed(1) + ')' +
      (rot ? ' rotate(' + rot.toFixed(1) + ',' + cx.toFixed(1) + ',' + cy.toFixed(1) + ')' : '');

    var cursorAttr = !forExport ? (obj.locked ? ' style="cursor:not-allowed;"' : ' style="cursor:move;"') : '';
    var dataAttr = !forExport ? ' data-obj-id="' + esc(obj.id) + '" class="studio-object"' : '';

    return (
      '<g' + dataAttr + ' transform="' + tf + '" opacity="' + op + '"' + cursorAttr + '>' +
      inner +
      '</g>'
    );
  }

  var SHAPE_CATALOG = {
    basic: [
      { label: 'Kotak / Persegi Panjang', variant: 'rect', w: 180, h: 120, x: 190, y: 210, radius: 0 },
      { label: 'Kotak Sudut Bulat', variant: 'rounded_rect', w: 180, h: 110, x: 190, y: 215, radius: 22 },
      { label: 'Lingkaran / Oval', variant: 'ellipse', w: 120, h: 120, x: 220, y: 220, radius: 0 },
      { label: 'Segitiga', variant: 'triangle', w: 140, h: 110, x: 210, y: 220, radius: 0 },
      { label: 'Belah Ketupat (Diamond)', variant: 'diamond', w: 120, h: 120, x: 220, y: 220, radius: 0 },
      { label: 'Trapesium', variant: 'trapezoid', w: 170, h: 90, x: 195, y: 230, radius: 0 },
      { label: 'Segi Enam (Hexagon)', variant: 'hexagon', w: 130, h: 120, x: 215, y: 220, radius: 0 },
      { label: 'Bintang Emblem', variant: 'star', w: 100, h: 100, x: 230, y: 230, radius: 0 }
    ],
    panels: [
      { label: 'Panel Blok Atas Penuh', variant: 'rect', w: 460, h: 170, x: 50, y: 36, radius: 0 },
      { label: 'Panel Blok Bawah Penuh', variant: 'rect', w: 460, h: 210, x: 50, y: 410, radius: 0 },
      { label: 'Blok Sisi Kanan Vest', variant: 'rect', w: 230, h: 590, x: 50, y: 36, radius: 0 },
      { label: 'Blok Sisi Kiri Vest', variant: 'rect', w: 230, h: 590, x: 280, y: 36, radius: 0 },
      { label: 'Panel Diagonal Kiri', variant: 'diag_left', w: 460, h: 210, x: 50, y: 36, radius: 0 },
      { label: 'Panel Diagonal Kanan', variant: 'diag_right', w: 460, h: 210, x: 50, y: 36, radius: 0 },
      { label: 'Gelombang Atas (Wave)', variant: 'wave_top', w: 460, h: 220, x: 50, y: 400, radius: 0 },
      { label: 'Gelombang Bawah (Wave)', variant: 'wave_bottom', w: 460, h: 200, x: 50, y: 36, radius: 0 },
      { label: 'Blok Chevron V Atas', variant: 'chevron_block', w: 460, h: 200, x: 50, y: 36, radius: 0 },
      { label: 'Panel Pundak Samping', variant: 'shoulder_cap', w: 155, h: 120, x: 52, y: 36, radius: 0 },
      { label: 'Aksen Lengkung Sudut', variant: 'corner_arc', w: 230, h: 200, x: 50, y: 36, radius: 0 }
    ],
    motifs: [
      { label: 'Motif Garis Diagonal', variant: 'motif_diag_stripes', w: 460, h: 180, x: 50, y: 36, radius: 0 },
      { label: 'Motif Kotak Grid', variant: 'motif_grid', w: 460, h: 180, x: 50, y: 36, radius: 0 },
      { label: 'Motif Titik Polka', variant: 'motif_dots', w: 460, h: 180, x: 50, y: 36, radius: 0 },
      { label: 'Motif Kontur Peta (Topo)', variant: 'motif_topo', w: 460, h: 220, x: 50, y: 36, radius: 0 }
    ]
  };

  var COMPONENT_CATALOG = {
    pockets: [
      { label: 'Saku Kotak Flap', variant: 'flap_box', w: 118, h: 118 },
      { label: 'Saku Cargo 3D', variant: 'cargo_3d', w: 132, h: 150 },
      { label: 'Saku Celah & Tab', variant: 'ref_slit_tab', w: 126, h: 148 },
      { label: 'Saku Resleting Horizontal', variant: 'zip_horiz', w: 124, h: 52 },
      { label: 'Saku Resleting Vertikal', variant: 'zip_vert', w: 112, h: 128 },
      { label: 'Saku Miring Welt', variant: 'slanted_welt', w: 124, h: 116 },
      { label: 'Saku Miring List Kontras', variant: 'slanted_welt_trim', w: 34, h: 118 },
      { label: 'Saku Cargo 2-in-1', variant: 'cargo_2in1', w: 134, h: 152 },
      { label: 'Cargo Lipat + Snap Kontras', variant: 'cargo_twotone_snap', w: 134, h: 150 }
    ],
    patches: [
      { label: 'Velcro / Nametag', variant: 'velcro_rect', w: 110, h: 30, labelTxt: 'NAMA ANGGOTA' },
      { label: 'Bendera Merah Putih', variant: 'flag_id', w: 48, h: 30, labelTxt: '' },
      { label: 'Patch Bulat', variant: 'circle_badge', w: 68, h: 68, labelTxt: 'KKN' },
      { label: 'Patch Perisai', variant: 'shield_badge', w: 64, h: 74, labelTxt: 'UMP' },
      { label: 'Strap Kancing Tengah', variant: 'snap_strap', w: 66, h: 32, labelTxt: '' },
      { label: 'Tab Bahu (Loop)', variant: 'shoulder_loop', w: 18, h: 36, labelTxt: '' },
      { label: 'Gantungan D-Ring', variant: 'd_ring', w: 26, h: 32, labelTxt: '' },
      { label: 'Gesper Pinggang Samping', variant: 'side_buckle', w: 34, h: 20, labelTxt: '' },
      { label: 'Storm Flap Punggung', variant: 'back_vent_flap', w: 390, h: 34, labelTxt: '' }
    ],
    stripes: [
      { label: 'Garis Pembatas Penuh', variant: 'band', w: 424, h: 16 },
      { label: 'List Reflektif Outdoor', variant: 'reflective', w: 424, h: 14 },
      { label: 'Garis Ganda 2 Warna', variant: 'double_line', w: 424, h: 16 },
      { label: 'Ornamen Chevron V', variant: 'chevron', w: 300, h: 56 }
    ]
  };

  NS.CALLIGRAPHY_LETTERS = [
    // === HURUF T (5 variasi dari sketsa) ===
    {
      letter: 'T',
      variant: 'callig_t_swash_top',
      label: 'T 1: Swash Gelombang',
      desc: 'Sketsa T (Atas) • Garis atas bergelombang panjang & ekor bawah',
      defaultThickness: 4.8,
      w: 112,
      h: 112,
      d: 'M 56,56 C 42,60 22,64 14,56 C 6,46 16,26 42,24 C 72,22 104,44 128,38 C 142,34 148,24 152,14',
      stemD: 'M 58,54 C 50,86 50,122 64,138 C 72,147 86,149 96,144'
    },
    {
      letter: 'T',
      variant: 'callig_t_bow_bottom',
      label: 'T 2: Pita Double-Loop',
      desc: 'Sketsa T (Bawah) • Pita simetris kiri-kanan tegas',
      defaultThickness: 5.8,
      w: 118,
      h: 108,
      d: 'M 66,52 C 42,52 14,50 14,38 C 14,24 48,20 84,36 C 110,26 144,28 146,42 C 148,54 114,50 84,36',
      stemD: 'M 84,36 C 78,66 78,108 68,146'
    },
    {
      letter: 'T',
      variant: 'callig_t_loop_base',
      label: 'T 3: Klasik Loop Bawah',
      desc: 'Sketsa T 2 (Atas) • Palang lengkung & loop tetes bawah kiri',
      defaultThickness: 4.8,
      w: 112,
      h: 108,
      d: 'M 22,38 C 56,22 96,24 138,30 M 82,28 C 66,64 56,96 42,118 C 28,138 10,126 14,106 C 18,88 38,94 60,114 C 78,128 102,124 120,114',
      stemD: 'M 82,28 C 66,64 56,96 42,118'
    },
    {
      letter: 'T',
      variant: 'callig_t_double_loop',
      label: 'T 4: Double Loop',
      desc: 'Sketsa T 2 (Tengah) • Loop pita atas kanan & loop bawah kiri',
      defaultThickness: 4.8,
      w: 112,
      h: 116,
      d: 'M 22,42 C 44,24 72,44 102,42 C 122,40 124,18 102,16 C 84,14 74,30 70,50 C 62,84 56,112 40,128 C 22,146 8,132 16,116 C 24,102 58,104 106,104',
      stemD: 'M 72,42 C 64,78 58,108 42,126'
    },
    {
      letter: 'T',
      variant: 'callig_t_grand_ribbon',
      label: 'T 5: Pita Lebar + Ekor',
      desc: 'Sketsa T 2 (Bawah) • Loop pita atas lebar & kait bawah elegan',
      defaultThickness: 5.0,
      w: 118,
      h: 120,
      d: 'M 42,56 C 16,46 14,32 38,32 C 74,32 114,44 132,30 C 142,20 124,10 100,12 C 82,14 74,32 68,58 C 60,94 54,126 38,140 C 24,150 12,144 12,130',
      stemD: 'M 72,44 C 62,84 56,118 42,136'
    },

    // === HURUF a (3 variasi menyilang sesuai sketsa) ===
    {
      letter: 'a',
      variant: 'callig_a_1',
      label: 'a 1: Tudung & Ekor Menyilang',
      desc: 'Huruf a bertudung lengkung dengan perut menyilang batang & ekor bawah',
      defaultThickness: 4.8,
      w: 78,
      h: 92,
      d: 'M 38,34 C 66,14 114,18 108,56 C 102,90 80,124 82,142 C 84,152 94,154 102,148 M 106,68 C 74,52 34,74 30,106 C 28,132 62,134 98,92',
      stemD: 'M 108,52 C 102,86 82,120 82,140'
    },
    {
      letter: 'a',
      variant: 'callig_a_2',
      label: 'a 2: Loop Menyilang & Ekor Naik',
      desc: 'Huruf a dengan loop atas menyilang batang kanan & ekor naik halus',
      defaultThickness: 4.8,
      w: 76,
      h: 78,
      d: 'M 106,48 C 88,18 42,32 34,86 C 28,126 62,132 96,86 M 92,34 C 86,68 82,102 90,118 C 98,132 118,126 130,106',
      stemD: 'M 92,34 C 86,68 82,102 90,118'
    },
    {
      letter: 'a',
      variant: 'callig_a_3',
      label: 'a 3: Artistik Menyilang (A)',
      desc: 'Huruf A/a artistik menyilang kuat dengan loop tengah & ekor panjang',
      defaultThickness: 5.0,
      w: 90,
      h: 90,
      d: 'M 36,34 C 58,10 86,14 98,46 C 112,86 126,124 148,136 C 154,138 158,134 160,128 M 96,24 C 78,62 56,102 40,142 M 114,84 C 94,122 46,124 38,96 C 30,66 68,48 112,74',
      stemD: 'M 98,46 C 112,86 126,124 148,136'
    },

    // === HURUF n (3 variasi menyilang sesuai sketsa — tanpa titik) ===
    {
      letter: 'n',
      variant: 'callig_n_1',
      label: 'n 1: Loop Kiri Menyilang Ramping',
      desc: 'Huruf n miring dengan loop kiri menyilang tegas & lengkungan halus',
      defaultThickness: 4.8,
      w: 82,
      h: 78,
      d: 'M 62,32 C 44,72 16,124 24,136 C 34,146 58,96 64,54 C 72,28 96,28 102,64 C 108,102 114,126 130,122',
      stemD: 'M 102,64 C 108,98 114,120 124,122'
    },
    {
      letter: 'n',
      variant: 'callig_n_2',
      label: 'n 2: Loop Menyilang & Lengkungan Lebar',
      desc: 'Huruf n dengan loop kaki kiri menyilang tinggi & lengkungan lebar',
      defaultThickness: 4.8,
      w: 86,
      h: 80,
      d: 'M 64,28 C 44,72 16,126 26,138 C 38,148 60,96 66,52 C 74,24 114,24 120,62 C 124,96 128,128 144,136',
      stemD: 'M 120,62 C 124,94 128,122 138,134'
    },
    {
      letter: 'n',
      variant: 'callig_n_3',
      label: 'n 3: Kaki Melingkar Menyilang',
      desc: 'Huruf n dengan pangkal kaki kiri melingkar menyilang & ekor kanan (tanpa titik)',
      defaultThickness: 5.0,
      w: 88,
      h: 80,
      d: 'M 16,36 L 38,36 C 42,74 38,116 52,128 C 72,138 92,118 82,92 C 74,72 50,70 54,48 C 60,24 114,24 122,58 C 126,92 124,122 136,128 C 144,130 150,120 152,110',
      stemD: 'M 122,58 C 126,90 124,118 134,126'
    },

    // === HURUF h (1 variasi menyilang sesuai sketsa terbaru) ===
    {
      letter: 'h',
      variant: 'callig_h_1',
      label: 'h 1: Loop Atas Menyilang',
      desc: 'Huruf h estetik dengan loop atas ramping menyilang & kaki kanan melengkung',
      defaultThickness: 4.8,
      w: 84,
      h: 102,
      d: 'M 54,146 C 56,112 60,72 78,34 C 86,16 66,10 54,24 C 42,40 46,72 64,88 C 86,74 112,78 114,106 C 116,128 122,142 134,142 C 142,142 146,134 146,128',
      stemD: 'M 54,24 C 48,58 52,102 54,146'
    },

    // === HURUF b (2 variasi — #3 & #4 disilang dilewati) ===
    {
      letter: 'b',
      variant: 'callig_b_1',
      label: 'b 1: Perut Bulat Penuh',
      desc: 'Huruf b batang tinggi dengan perut bulat tertutup penuh',
      defaultThickness: 5.4,
      w: 76,
      h: 92,
      d: 'M 64,18 C 56,62 46,106 38,132 C 28,144 20,136 28,118 C 46,76 92,62 104,88 C 114,112 84,138 46,132',
      stemD: 'M 64,18 C 56,62 46,106 38,132'
    },
    {
      letter: 'b',
      variant: 'callig_b_2',
      label: 'b 2: Perut Terbuka Ringkas',
      desc: 'Huruf b modern dengan perut melengkung terbuka di bawah',
      defaultThickness: 5.4,
      w: 76,
      h: 92,
      d: 'M 66,18 C 58,62 50,104 44,134 M 52,86 C 76,62 114,66 112,96 C 110,122 86,136 66,128',
      stemD: 'M 66,18 C 58,62 50,104 44,134'
    },

    // === HURUF y (4 variasi dari sketsa) ===
    {
      letter: 'y',
      variant: 'callig_y_1',
      label: 'y 1: U-Cup Tegak',
      desc: 'Huruf y klasik dengan mangkuk U tegak & kait bawah',
      defaultThickness: 5.4,
      w: 76,
      h: 96,
      d: 'M 38,34 C 36,78 52,100 76,94 C 94,88 106,66 110,34 C 104,78 100,118 84,138 C 68,154 44,150 36,134',
      stemD: 'M 110,34 C 104,78 100,118 84,138'
    },
    {
      letter: 'y',
      variant: 'callig_y_2',
      label: 'y 2: Miring Loop Ekor',
      desc: 'Huruf y miring mengalir dengan loop ekor menyambung ke kanan',
      defaultThickness: 5.4,
      w: 82,
      h: 96,
      d: 'M 28,48 C 38,30 56,28 54,48 C 50,74 52,90 72,86 C 92,80 106,56 112,34 C 100,74 84,116 62,138 C 40,154 28,144 38,124 C 50,104 82,88 114,76',
      stemD: 'M 112,34 C 100,74 84,116 62,138'
    },
    {
      letter: 'y',
      variant: 'callig_y_3',
      label: 'y 3: Loop Bawah Besar',
      desc: 'Huruf y tegak dengan loop bawah bulat besar yang tegas',
      defaultThickness: 5.4,
      w: 78,
      h: 98,
      d: 'M 44,34 C 42,76 54,96 76,94 C 98,92 108,68 110,34 C 102,78 96,118 76,142 C 56,158 32,148 36,130 C 40,114 68,104 96,94',
      stemD: 'M 110,34 C 102,78 96,118 76,142'
    },
    {
      letter: 'y',
      variant: 'callig_y_4',
      label: 'y 4: V-Style Elegan',
      desc: 'Huruf y bergaya V miring ramping dengan ekor atas & bawah',
      defaultThickness: 5.2,
      w: 84,
      h: 98,
      d: 'M 36,42 C 52,72 68,94 84,104 M 144,34 C 128,24 114,42 104,72 C 90,108 76,136 58,148 C 40,158 26,148 24,132',
      stemD: 'M 112,50 C 96,92 80,130 58,148'
    }
  ];
  NS.CALLIGRAPHY_T_PRESETS = NS.CALLIGRAPHY_LETTERS;

  NS.renderObjectSvg = renderObjectSvg;
  NS.COMPONENT_CATALOG = COMPONENT_CATALOG;
  NS.SHAPE_CATALOG = SHAPE_CATALOG;
})();
