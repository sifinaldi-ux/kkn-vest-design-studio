// Decoupled Base Vest SVG Renderer (560x660 coordinate space per side)
(function () {
  var NS = (window.VestDesignStudio = window.VestDesignStudio || {});

  function hexToRgb(hex) {
    var h = String(hex || '#000000').replace('#', '');
    if (h.length === 3) {
      h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    }
    var n = parseInt(h, 16);
    if (isNaN(n)) return { r: 120, g: 120, b: 120 };
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function shadeColor(hex, pct) {
    var c = hexToRgb(hex);
    var t = pct < 0 ? 0 : 255;
    var p = Math.abs(pct) / 100;
    var r = Math.round((t - c.r) * p + c.r);
    var g = Math.round((t - c.g) * p + c.g);
    var b = Math.round((t - c.b) * p + c.b);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function buildDefs(vest, uid) {
    var fabricId = vest.fabric || 'drill';
    var patternXml = '';

    if (fabricId === 'drill') {
      patternXml =
        '<pattern id="fab-' + uid + '" width="8" height="8" patternUnits="userSpaceOnUse">' +
        '<path d="M-2,2 l4,-4 M0,8 l8,-8 M6,10 l4,-4" stroke="#000000" stroke-width="0.85" opacity="0.065"/>' +
        '<path d="M-2,6 l4,-4 M0,12 l8,-8" stroke="#ffffff" stroke-width="0.55" opacity="0.06"/>' +
        '</pattern>';
    } else if (fabricId === 'canvas') {
      patternXml =
        '<pattern id="fab-' + uid + '" width="6" height="6" patternUnits="userSpaceOnUse">' +
        '<path d="M0 3 H6 M3 0 V6" stroke="#000000" stroke-width="0.7" opacity="0.075"/>' +
        '<rect x="0" y="0" width="2" height="2" fill="#ffffff" opacity="0.04"/>' +
        '</pattern>';
    } else if (fabricId === 'ripstop') {
      patternXml =
        '<pattern id="fab-' + uid + '" width="12" height="12" patternUnits="userSpaceOnUse">' +
        '<path d="M12 0 L0 0 0 12" fill="none" stroke="#000000" stroke-width="0.9" opacity="0.09"/>' +
        '<path d="M6 0 V12 M0 6 H12" fill="none" stroke="#ffffff" stroke-width="0.45" opacity="0.05"/>' +
        '</pattern>';
    } else {
      // taslan matte subtle grain
      patternXml =
        '<pattern id="fab-' + uid + '" width="10" height="10" patternUnits="userSpaceOnUse">' +
        '<circle cx="2" cy="2" r="0.6" fill="#000000" opacity="0.04"/>' +
        '<circle cx="7" cy="7" r="0.6" fill="#ffffff" opacity="0.045"/>' +
        '</pattern>';
    }

    var torsoGrad =
      '<linearGradient id="torso-' + uid + '" x1="0%" y1="0%" x2="100%" y2="0%">' +
      '<stop offset="0%" stop-color="#000000" stop-opacity="0.16"/>' +
      '<stop offset="12%" stop-color="#000000" stop-opacity="0.03"/>' +
      '<stop offset="50%" stop-color="#ffffff" stop-opacity="0.05"/>' +
      '<stop offset="88%" stop-color="#000000" stop-opacity="0.03"/>' +
      '<stop offset="100%" stop-color="#000000" stop-opacity="0.16"/>' +
      '</linearGradient>';

    var vertGrad =
      '<linearGradient id="vert-' + uid + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
      '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.06"/>' +
      '<stop offset="55%" stop-color="#000000" stop-opacity="0"/>' +
      '<stop offset="100%" stop-color="#000000" stop-opacity="0.12"/>' +
      '</linearGradient>';

    var innerGrad =
      '<linearGradient id="inner-' + uid + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
      '<stop offset="0%" stop-color="' + shadeColor(vest.collarInnerColor || '#D4D0C8', -16) + '"/>' +
      '<stop offset="45%" stop-color="' + (vest.collarInnerColor || '#D4D0C8') + '"/>' +
      '<stop offset="100%" stop-color="' + shadeColor(vest.collarInnerColor || '#D4D0C8', -24) + '"/>' +
      '</linearGradient>';

    return patternXml + torsoGrad + vertGrad + innerGrad;
  }

  function getNeckGeometry(collarStyle) {
    switch (collarStyle) {
      case 'stand_up_full':
        return {
          neckDrop: 92,
          innerPoly: 'M210,32 Q280,22 350,32 L346,72 Q280,98 214,72 Z'
        };
      case 'folded_full':
        return {
          neckDrop: 120,
          innerPoly: 'M208,40 Q280,52 352,40 L344,76 L280,126 L216,76 Z'
        };
      case 'high_neck':
        return {
          neckDrop: 78,
          innerPoly: 'M212,20 Q280,12 348,20 L346,66 Q280,82 214,66 Z'
        };
      case 'stand_up':
        return {
          neckDrop: 185,
          innerPoly: 'M208,42 Q280,58 352,42 L352,66 L280,192 L208,66 Z'
        };
      case 'shanghai':
        return {
          neckDrop: 145,
          innerPoly: 'M210,44 Q280,58 350,44 L350,70 L280,152 L210,70 Z'
        };
      case 'crew_neck':
        return {
          neckDrop: 128,
          innerPoly: 'M206,46 Q280,58 354,46 L354,82 Q280,148 206,82 Z'
        };
      case 'folded':
        return {
          neckDrop: 215,
          innerPoly: 'M206,44 Q280,58 354,44 L354,70 L280,225 L206,70 Z'
        };
      case 'v_neck':
      default:
        return {
          neckDrop: 222,
          innerPoly: 'M206,44 Q280,58 354,44 L354,66 L280,228 L206,66 Z'
        };
    }
  }

  function renderCollarXml(vest, side) {
    var outer = vest.collarOuterColor || '#27272A';
    var inner = vest.collarInnerColor || '#D4D0C8';
    var bind = vest.bindingColor || outer;
    var outerDark = shadeColor(outer, -28);
    var style = vest.collarStyle || 'v_neck';

    if (side === 'back') {
      if (style === 'stand_up_full' || style === 'high_neck') {
        var hh = style === 'high_neck' ? 32 : 26;
        return (
          '<g class="vest-collar-back">' +
          '<path d="M204,46 Q280,64 356,46 L348,' + (44 - hh) + ' Q280,' + (34 - hh) + ' 212,' + (44 - hh) + ' Z" fill="' + outer + '" stroke="' + outerDark + '" stroke-width="1.4"/>' +
          '<path d="M212,' + (44 - hh) + ' Q280,' + (34 - hh) + ' 348,' + (44 - hh) + '" fill="none" stroke="' + bind + '" stroke-width="4" stroke-linecap="round"/>' +
          '<path d="M208,48 Q280,62 352,48" fill="none" stroke="' + outerDark + '" stroke-width="0.9" stroke-dasharray="3,2.5" opacity="0.6"/>' +
          '</g>'
        );
      }
      if (style === 'folded_full') {
        return (
          '<g class="vest-collar-back">' +
          '<path d="M200,48 Q280,68 360,48 L350,22 Q280,14 210,22 Z" fill="' + outer + '" stroke="' + outerDark + '" stroke-width="1.4"/>' +
          '<path d="M206,49 Q280,64 354,49" fill="none" stroke="' + outerDark + '" stroke-width="1.1" stroke-dasharray="3,2.5" opacity="0.6"/>' +
          '</g>'
        );
      }
      if (style === 'stand_up' || style === 'shanghai') {
        var h = style === 'stand_up' ? 24 : 18;
        return (
          '<g class="vest-collar-back">' +
          '<path d="M204,46 Q280,64 356,46 L350,' + (44 - h) + ' Q280,' + (36 - h) + ' 210,' + (44 - h) + ' Z" fill="' + outer + '" stroke="' + outerDark + '" stroke-width="1.4"/>' +
          '<path d="M208,48 Q280,61 352,48" fill="none" stroke="' + shadeColor(outer, 22) + '" stroke-width="0.9" stroke-dasharray="3,2.5" opacity="0.6"/>' +
          '</g>'
        );
      }
      if (style === 'folded') {
        return (
          '<g class="vest-collar-back">' +
          '<path d="M202,48 Q280,66 358,48 L350,22 Q280,14 210,22 Z" fill="' + outer + '" stroke="' + outerDark + '" stroke-width="1.4"/>' +
          '<path d="M206,49 Q280,63 354,49" fill="none" stroke="' + outerDark + '" stroke-width="1.1"/>' +
          '</g>'
        );
      }
      return (
        '<g class="vest-collar-back">' +
        '<path d="M204,46 Q280,64 356,46 L352,38 Q280,54 208,38 Z" fill="' + outer + '" stroke="' + outerDark + '" stroke-width="1.2"/>' +
        '</g>'
      );
    }

    // Front collars
    if (style === 'stand_up_full' || style === 'high_neck') {
      var topEdge = style === 'high_neck' ? 14 : 22;
      var dropY = style === 'high_neck' ? 78 : 92;
      return (
        '<g class="vest-collar-front">' +
        // Inner collar back band
        '<path d="M214,' + topEdge + ' Q280,' + (topEdge - 8) + ' 346,' + topEdge + ' L344,' + (topEdge + 38) + ' Q280,' + (topEdge + 46) + ' 216,' + (topEdge + 38) + ' Z" fill="' + inner + '" stroke="' + outerDark + '" stroke-width="1.2"/>' +
        // Left & Right wrap-around stand-up collar walls
        '<path d="M206,48 L214,' + topEdge + ' Q228,' + (topEdge + 34) + ' 274,' + (dropY - 22) + ' L274,' + dropY + ' Q228,' + (dropY - 6) + ' 200,66 Z" fill="' + outer + '" stroke="' + outerDark + '" stroke-width="1.4"/>' +
        '<path d="M354,48 L346,' + topEdge + ' Q332,' + (topEdge + 34) + ' 286,' + (dropY - 22) + ' L286,' + dropY + ' Q332,' + (dropY - 6) + ' 360,66 Z" fill="' + outer + '" stroke="' + outerDark + '" stroke-width="1.4"/>' +
        // Contrast top piping trim like Vest_Creame_2_Cargo_TwoTone
        '<path d="M214,' + topEdge + ' Q280,' + (topEdge - 8) + ' 346,' + topEdge + '" fill="none" stroke="' + bind + '" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M214,' + topEdge + ' Q228,' + (topEdge + 34) + ' 274,' + (dropY - 22) + '" fill="none" stroke="' + bind + '" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M346,' + topEdge + ' Q332,' + (topEdge + 34) + ' 286,' + (dropY - 22) + '" fill="none" stroke="' + bind + '" stroke-width="3.2" stroke-linecap="round"/>' +
        '</g>'
      );
    }

    if (style === 'folded_full') {
      return (
        '<g class="vest-collar-front">' +
        // Inner collar neckband
        '<path d="M212,42 L222,22 Q280,30 338,22 L348,42 Q280,54 212,42 Z" fill="' + shadeColor(outer, -10) + '" stroke="' + outerDark + '" stroke-width="1.2"/>' +
        // Realistic pointed folded shirt collar flaps (like Maroon2_5_Folded_Collar.png)
        '<path d="M214,24 L190,104 L244,122 L274,112 L224,30 Z" fill="' + outer + '" stroke="' + outerDark + '" stroke-width="1.4" stroke-linejoin="round"/>' +
        '<path d="M346,24 L370,104 L316,122 L286,112 L336,30 Z" fill="' + outer + '" stroke="' + outerDark + '" stroke-width="1.4" stroke-linejoin="round"/>' +
        '<path d="M212,34 L195,99 L242,116" fill="none" stroke="' + outerDark + '" stroke-width="0.8" stroke-dasharray="3,2" opacity="0.5"/>' +
        '<path d="M348,34 L365,99 L318,116" fill="none" stroke="' + outerDark + '" stroke-width="0.8" stroke-dasharray="3,2" opacity="0.5"/>' +
        '</g>'
      );
    }
    if (style === 'stand_up') {
      return (
        '<g class="vest-collar-front">' +
        '<path d="M204,46 L216,22 Q280,14 344,22 L356,46 L342,64 L280,192 L218,64 Z" fill="none" stroke="none"/>' +
        '<path d="M204,46 L214,22 Q280,32 346,22 L356,46 L344,72 L280,194 L216,72 Z" fill="' + outer + '" stroke="' + outerDark + '" stroke-width="1.4" opacity="0.16"/>' +
        // Crisp stand-up collar wings
        '<path d="M204,46 L213,20 L238,38 L278,184 L268,192 L202,68 Z" fill="' + outer + '" stroke="' + outerDark + '" stroke-width="1.3"/>' +
        '<path d="M356,46 L347,20 L322,38 L282,184 L292,192 L358,68 Z" fill="' + outer + '" stroke="' + outerDark + '" stroke-width="1.3"/>' +
        '<path d="M214,21 Q280,34 346,21 L349,39 Q280,49 211,39 Z" fill="' + outer + '" stroke="' + outerDark + '" stroke-width="1.3"/>' +
        '</g>'
      );
    }

    if (style === 'shanghai') {
      return (
        '<g class="vest-collar-front">' +
        '<path d="M206,46 L215,24 Q280,38 345,24 L354,46 L346,66 Q280,76 214,66 Z" fill="' + outer + '" stroke="' + outerDark + '" stroke-width="1.3"/>' +
        '<path d="M207,47 L276,148 L266,154 L200,60 Z" fill="' + outer + '" stroke="' + outerDark + '" stroke-width="1.2"/>' +
        '<path d="M353,47 L284,148 L294,154 L360,60 Z" fill="' + outer + '" stroke="' + outerDark + '" stroke-width="1.2"/>' +
        '</g>'
      );
    }

    if (style === 'crew_neck') {
      return (
        '<g class="vest-collar-front">' +
        '<path d="M204,47 Q280,136 356,47 L363,56 Q280,152 197,56 Z" fill="' + outer + '" stroke="' + outerDark + '" stroke-width="1.3"/>' +
        '</g>'
      );
    }

    if (style === 'folded') {
      return (
        '<g class="vest-collar-front">' +
        '<path d="M206,46 L218,22 Q280,36 342,22 L354,46 Z" fill="' + shadeColor(outer, -12) + '" stroke="' + outerDark + '" stroke-width="1.2"/>' +
        '<path d="M206,46 L172,96 L214,132 L266,218 L276,218 L216,52 Z" fill="' + outer + '" stroke="' + outerDark + '" stroke-width="1.3"/>' +
        '<path d="M354,46 L388,96 L346,132 L294,218 L284,218 L344,52 Z" fill="' + outer + '" stroke="' + outerDark + '" stroke-width="1.3"/>' +
        '</g>'
      );
    }

    // Default V-Neck ribbed/piped trim
    return (
      '<g class="vest-collar-front">' +
      '<path d="M204,46 L278,224 L268,230 L195,52 Z" fill="' + outer + '" stroke="' + outerDark + '" stroke-width="1.2"/>' +
      '<path d="M356,46 L282,224 L292,230 L365,52 Z" fill="' + outer + '" stroke="' + outerDark + '" stroke-width="1.2"/>' +
      '<path d="M204,46 Q280,58 356,46 L353,39 Q280,50 207,39 Z" fill="' + outer + '" stroke="' + outerDark + '" stroke-width="1.1"/>' +
      '</g>'
    );
  }

  function renderClosureXml(vest, neckDrop) {
    var topY = Math.max(76, neckDrop - 4);
    var botY = 594;
    var zipCol = vest.zipperColor || '#18181B';
    var teethCol = vest.zipperTeethColor || '#D4D4D8';
    var pullCol = vest.zipperPullColor || '#71717A';
    var zipBorder = shadeColor(zipCol, -28);

    if (vest.closureType === 'placket') {
      var snapBtns = '';
      for (var sy = topY + 28; sy <= botY - 30; sy += 86) {
        snapBtns +=
          '<circle cx="280" cy="' + sy + '" r="6.5" fill="' + pullCol + '" stroke="' + shadeColor(pullCol, -35) + '" stroke-width="1.2"/>' +
          '<circle cx="280" cy="' + sy + '" r="2.6" fill="none" stroke="#ffffff" stroke-width="0.7" opacity="0.55"/>';
      }
      return (
        '<g class="vest-placket">' +
        '<rect x="266" y="' + topY + '" width="28" height="' + (botY - topY) + '" rx="3" fill="' + shadeColor(vest.baseColor, -10) + '" stroke="' + shadeColor(vest.baseColor, -35) + '" stroke-width="1.3"/>' +
        '<rect x="269" y="' + (topY + 2) + '" width="22" height="' + (botY - topY - 4) + '" fill="none" stroke="' + shadeColor(vest.baseColor, -28) + '" stroke-width="0.8" stroke-dasharray="3,2.5" opacity="0.65"/>' +
        snapBtns +
        '</g>'
      );
    }

    // Realistic Zipper
    var teeth = '';
    for (var y = topY + 10; y < botY - 8; y += 6) {
      teeth += '<line x1="276" y1="' + y + '" x2="284" y2="' + (y + 2) + '" stroke="' + teethCol + '" stroke-width="1.35" opacity="0.92"/>';
    }
    return (
      '<g class="vest-zipper">' +
      '<rect x="273" y="' + topY + '" width="14" height="' + (botY - topY) + '" rx="2" fill="' + zipCol + '" stroke="' + zipBorder + '" stroke-width="0.9"/>' +
      teeth +
      // Slider head + puller
      '<rect x="273.5" y="' + (topY + 14) + '" width="13" height="16" rx="2.5" fill="' + pullCol + '" stroke="#18181B" stroke-width="1"/>' +
      '<rect x="276" y="' + (topY + 28) + '" width="8" height="22" rx="3" fill="' + pullCol + '" stroke="#18181B" stroke-width="1"/>' +
      '<circle cx="280" cy="' + (topY + 44) + '" r="1.8" fill="#18181B"/>' +
      '</g>'
    );
  }

  function renderBaseVest(vest, side, uid) {
    var neck = getNeckGeometry(vest.collarStyle);
    var strokeDark = shadeColor(vest.baseColor, -38);
    var binding = vest.bindingColor || '#27272A';
    var bindDark = shadeColor(binding, -28);

    var isStraight = vest.silhouette === 'straight';

    // Outer vest body silhouette (symmetric around x=280)
    var frontSilhouette = isStraight
      ? 'M206,46 L114,68 L112,118 C110,185 95,248 68,288 ' +
        'L68,592 Q170,606 275,606 ' +
        'L275,' + (neck.neckDrop + 2) + ' L285,' + (neck.neckDrop + 2) + ' L285,606 ' +
        'Q390,606 492,592 L492,288 ' +
        'C465,248 450,185 448,118 L446,68 L354,46 ' +
        'L280,' + neck.neckDrop + ' Z'
      : 'M206,46 L114,68 L112,118 C110,185 95,248 68,288 ' +
        'L68,588 C68,595 162,612 240,610 C266,609 275,595 275,576 ' +
        'L275,' + (neck.neckDrop + 2) + ' L285,' + (neck.neckDrop + 2) + ' L285,576 ' +
        'C285,595 294,609 320,610 C398,612 492,595 492,588 L492,288 ' +
        'C465,248 450,185 448,118 L446,68 L354,46 ' +
        'L280,' + neck.neckDrop + ' Z';

    var backSilhouette = isStraight
      ? 'M206,46 L114,68 L112,118 C110,185 95,248 68,288 ' +
        'L68,592 Q280,610 492,592 L492,288 ' +
        'C465,248 450,185 448,118 L446,68 L354,46 ' +
        'Q280,62 206,46 Z'
      : 'M206,46 L114,68 L112,118 C110,185 95,248 68,288 ' +
        'L68,588 C160,608 400,608 492,588 L492,288 ' +
        'C465,248 450,185 448,118 L446,68 L354,46 ' +
        'Q280,62 206,46 Z';

    var bodyPath = side === 'back' ? backSilhouette : frontSilhouette;
    var defsXml = buildDefs(vest, uid);

    // Yoke overlay (inside clipPath)
    var yokeXml = '';
    if (side === 'front' && vest.yokeEnabled) {
      var yh = Number(vest.yokeHeight) || 205;
      yokeXml = '<rect x="0" y="0" width="560" height="' + yh + '" fill="' + (vest.yokeColor || '#EFE6D5') + '"/>';
    } else if (side === 'back' && vest.backYokeEnabled) {
      var byh = Number(vest.backYokeHeight) || 195;
      yokeXml = '<rect x="0" y="0" width="560" height="' + byh + '" fill="' + (vest.backYokeColor || '#EFE6D5') + '"/>';
    }

    var showBinding = vest.showBinding !== false;
    var showClosure = vest.showClosure !== false;
    var showCollar = vest.showCollar !== false;

    // Armhole & Edge bindings
    var bindingXml = '';
    if (showBinding) {
      bindingXml =
        '<path d="M114,68 L112,118 C110,185 95,248 68,288" fill="none" stroke="' + binding + '" stroke-width="10" stroke-linecap="round"/>' +
        '<path d="M114,68 L112,118 C110,185 95,248 68,288" fill="none" stroke="' + bindDark + '" stroke-width="1.2" opacity="0.45"/>' +
        '<path d="M446,68 L448,118 C450,185 465,248 492,288" fill="none" stroke="' + binding + '" stroke-width="10" stroke-linecap="round"/>' +
        '<path d="M446,68 L448,118 C450,185 465,248 492,288" fill="none" stroke="' + bindDark + '" stroke-width="1.2" opacity="0.45"/>';

      if (side === 'front') {
        if (isStraight) {
          bindingXml +=
            '<path d="M68,590 Q170,604 275,604" fill="none" stroke="' + binding + '" stroke-width="6.5" stroke-linecap="round"/>' +
            '<path d="M285,604 Q390,604 492,590" fill="none" stroke="' + binding + '" stroke-width="6.5" stroke-linecap="round"/>';
        } else {
          bindingXml +=
            '<path d="M68,585 C68,592 162,609 240,607 C264,606 273,593 273,576" fill="none" stroke="' + binding + '" stroke-width="7.5" stroke-linecap="round"/>' +
            '<path d="M492,585 C492,592 398,609 320,607 C296,606 287,593 287,576" fill="none" stroke="' + binding + '" stroke-width="7.5" stroke-linecap="round"/>';
        }
        if (vest.centerBinding) {
          bindingXml +=
            '<line x1="272" y1="' + neck.neckDrop + '" x2="272" y2="' + (isStraight ? 602 : 576) + '" stroke="' + binding + '" stroke-width="6" stroke-linecap="round"/>' +
            '<line x1="288" y1="' + neck.neckDrop + '" x2="288" y2="' + (isStraight ? 602 : 576) + '" stroke="' + binding + '" stroke-width="6" stroke-linecap="round"/>';
        }
      } else {
        bindingXml +=
          '<path d="M68,' + (isStraight ? 590 : 585) + ' Q280,' + (isStraight ? 608 : 605) + ' 492,' + (isStraight ? 590 : 585) + '" fill="none" stroke="' + binding + '" stroke-width="7.5" stroke-linecap="round"/>';
      }
    }

    // Subtle interior cavity for front
    var interiorXml = '';
    if (side === 'front') {
      interiorXml =
        '<path d="' + neck.innerPoly + '" fill="url(#inner-' + uid + ')" stroke="' + shadeColor(vest.collarInnerColor || '#D4D0C8', -28) + '" stroke-width="1"/>' +
        '<path d="' + neck.innerPoly + '" fill="url(#fab-' + uid + ')" opacity="0.5"/>';
    }

    // Drop shadow behind vest
    var shadowXml =
      '<path d="' + bodyPath + '" fill="#000000" opacity="0.09" transform="translate(0, 6)"/>';

    // Clip-contained body layers (base color + optional yoke + texture + shading)
    var clippedBaseXml =
      '<path d="' + bodyPath + '" fill="' + (vest.baseColor || '#EFECE6') + '"/>' +
      yokeXml +
      '<path d="' + bodyPath + '" fill="url(#fab-' + uid + ')"/>' +
      '<path d="' + bodyPath + '" fill="url(#torso-' + uid + ')"/>' +
      '<path d="' + bodyPath + '" fill="url(#vert-' + uid + ')"/>';

    // Top-level structural details (outline, stitch lines, binding, zipper/placket, collar)
    var seamStitchXml =
      '<path d="' + bodyPath + '" fill="none" stroke="' + strokeDark + '" stroke-width="1.6"/>' +
      '<path d="M119,86 C116,184 98,252 74,290" fill="none" stroke="' + strokeDark + '" stroke-width="0.9" stroke-dasharray="3,2.5" opacity="0.45"/>' +
      '<path d="M441,86 C444,184 462,252 486,290" fill="none" stroke="' + strokeDark + '" stroke-width="0.9" stroke-dasharray="3,2.5" opacity="0.45"/>';

    var hardwareXml =
      bindingXml +
      seamStitchXml +
      (side === 'front' && showClosure ? renderClosureXml(vest, neck.neckDrop) : '') +
      (showCollar ? renderCollarXml(vest, side) : '');

    return {
      bodyPath: bodyPath,
      defsXml: defsXml,
      backdropXml: shadowXml + interiorXml,
      clippedBaseXml: clippedBaseXml,
      hardwareXml: hardwareXml
    };
  }

  NS.renderBaseVest = renderBaseVest;
  NS.shadeColor = shadeColor;
})();
