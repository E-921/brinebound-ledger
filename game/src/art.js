// Hand-drawn SVG figures: every enemy, the tide-clerk, card icons and
// map marks are shapes in code. No image files, no borrowed art.

const BODY = {
  clerk: '#7fb3a3', rat: '#9a8a7a', hound: '#b08968', gull: '#e8e3d5',
  eel: '#5aa469', choir: '#8e9cc4', crab: '#d1603d', widow: '#c4a35a',
  wraith: '#6fc3df', keeper: '#a26769', ferryman: '#4f772d',
  pearl: '#e0aaff', auditor: '#e63946',
};

function eyes(x1, x2, y, r) {
  return '<circle cx="' + x1 + '" cy="' + y + '" r="' + r + '" fill="#10222b"/>'
    + '<circle cx="' + x2 + '" cy="' + y + '" r="' + r + '" fill="#10222b"/>'
    + '<circle cx="' + (x1 + r * 0.35) + '" cy="' + (y - r * 0.35) + '" r="' + r * 0.38 + '" fill="#fff8e7"/>'
    + '<circle cx="' + (x2 + r * 0.35) + '" cy="' + (y - r * 0.35) + '" r="' + r * 0.38 + '" fill="#fff8e7"/>';
}

export function enemyFigure(art) {
  const c = BODY[art] || '#7fb3a3';
  const dark = '#10222b';
  let inner = '';
  if (art === 'clerk') {
    inner = '<path d="M50 18 L78 30 L74 92 L26 92 L22 30 Z" fill="' + c + '"/>'
      + '<rect x="34" y="52" width="32" height="26" rx="3" fill="#f2e3c2"/>'
      + '<path d="M38 60 H62 M38 67 H58 M38 74 H62" stroke="' + dark + '" stroke-width="2.4"/>'
      + '<circle cx="50" cy="38" r="13" fill="#e8c39e"/>' + eyes(45, 55, 37, 2.2)
      + '<path d="M36 28 Q50 16 64 28 L64 32 L36 32 Z" fill="#31556b"/>'
      + '<path d="M20 92 Q35 84 50 92 Q65 100 80 92 L80 100 L20 100 Z" fill="#2a9d8f" opacity="0.75"/>';
  } else if (art === 'rat') {
    inner = '<ellipse cx="50" cy="66" rx="30" ry="22" fill="' + c + '"/>'
      + '<circle cx="76" cy="54" r="14" fill="' + c + '"/><circle cx="70" cy="40" r="7" fill="#c9b8a3"/>'
      + '<circle cx="82" cy="52" r="2.6" fill="' + dark + '"/><path d="M88 60 L98 64 L88 67 Z" fill="#e8c39e"/>'
      + '<path d="M22 74 Q4 84 8 96" stroke="#c98a8a" stroke-width="4" fill="none" stroke-linecap="round"/>'
      + '<path d="M38 86 L36 98 M62 86 L64 98" stroke="' + dark + '" stroke-width="4" stroke-linecap="round"/>';
  } else if (art === 'hound') {
    inner = '<ellipse cx="48" cy="64" rx="32" ry="21" fill="' + c + '"/>'
      + '<circle cx="78" cy="48" r="16" fill="' + c + '"/><path d="M66 36 Q58 58 68 66 Q76 52 74 38 Z" fill="#7f5539"/>'
      + eyes(74, 84, 46, 2.4) + '<ellipse cx="90" cy="56" rx="6" ry="4.5" fill="' + dark + '"/>'
      + '<path d="M84 63 L88 70 L92 63" fill="#fff8e7"/>'
      + '<circle cx="34" cy="52" r="6" fill="#e8e3d5"/><circle cx="48" cy="44" r="5" fill="#e8e3d5"/><circle cx="58" cy="56" r="4.4" fill="#e8e3d5"/>'
      + '<path d="M30 82 L28 98 M62 82 L64 98" stroke="' + dark + '" stroke-width="5" stroke-linecap="round"/>';
  } else if (art === 'gull') {
    inner = '<ellipse cx="50" cy="62" rx="27" ry="24" fill="' + c + '"/>'
      + '<path d="M26 58 Q6 40 14 24 Q34 34 40 52 Z" fill="#cfd8dc"/>'
      + '<path d="M74 58 Q94 40 86 24 Q66 34 60 52 Z" fill="#cfd8dc"/>'
      + '<circle cx="50" cy="36" r="15" fill="#f7f3e8"/>' + eyes(45, 55, 34, 2.4)
      + '<path d="M44 42 L66 48 L45 53 Z" fill="#f4a261"/>'
      + '<path d="M42 86 L40 98 M58 86 L60 98" stroke="#f4a261" stroke-width="4" stroke-linecap="round"/>';
  } else if (art === 'eel') {
    inner = '<path d="M18 92 Q14 52 42 44 Q74 35 70 62 Q67 82 84 78" stroke="' + c + '" stroke-width="17" fill="none" stroke-linecap="round"/>'
      + '<circle cx="86" cy="76" r="13" fill="' + c + '"/>' + eyes(82, 91, 72, 2.4)
      + '<path d="M84 84 Q90 88 96 83" stroke="' + dark + '" stroke-width="2.4" fill="none"/>'
      + '<circle cx="70" cy="66" r="6" fill="none" stroke="#f2e3c2" stroke-width="3"/>'
      + '<circle cx="82" cy="66" r="6" fill="none" stroke="#f2e3c2" stroke-width="3"/>';
  } else if (art === 'choir') {
    inner = [26, 50, 74].map((x, i) =>
      '<path d="M' + x + ' 30 Q' + (x + 13) + ' 44 ' + (x + 11) + ' 94 L' + (x - 11) + ' 94 Q' + (x - 13) + ' 44 ' + x + ' 30 Z" fill="' + (i === 1 ? '#a8b6dd' : c) + '"/>'
      + '<circle cx="' + x + '" cy="46" r="9" fill="#e8e3d5"/>'
      + '<ellipse cx="' + x + '" cy="50" rx="3.4" ry="4.6" fill="' + dark + '"/>').join('')
      + '<path d="M14 96 Q32 88 50 96 Q68 104 86 96 L86 102 L14 102 Z" fill="#2a9d8f" opacity="0.7"/>';
  } else if (art === 'crab') {
    inner = '<ellipse cx="50" cy="64" rx="31" ry="22" fill="' + c + '"/>'
      + '<path d="M24 52 Q6 38 12 20 Q30 24 32 42 Z" fill="#e07a5f"/><path d="M76 52 Q94 38 88 20 Q70 24 68 42 Z" fill="#e07a5f"/>'
      + '<path d="M42 44 L40 30 M58 44 L60 30" stroke="' + dark + '" stroke-width="3.4"/>'
      + '<circle cx="40" cy="28" r="5" fill="#fff8e7"/><circle cx="60" cy="28" r="5" fill="#fff8e7"/>'
      + '<circle cx="40" cy="28" r="2.2" fill="' + dark + '"/><circle cx="60" cy="28" r="2.2" fill="' + dark + '"/>'
      + '<path d="M24 80 L12 92 M32 84 L24 98 M76 80 L88 92 M68 84 L76 98" stroke="#b34a2e" stroke-width="5" stroke-linecap="round"/>'
      + '<path d="M34 58 Q50 50 66 58" stroke="#8f3a22" stroke-width="3" fill="none"/>';
  } else if (art === 'widow') {
    inner = '<path d="M50 14 L72 44 L78 96 L22 96 L28 44 Z" fill="#3d405b"/>'
      + '<circle cx="50" cy="36" r="13" fill="#e8c39e"/>' + eyes(45, 55, 35, 2.2)
      + '<path d="M36 30 Q50 12 64 30 Q50 24 36 30Z" fill="#22223b"/>'
      + '<path d="M70 52 L84 62" stroke="#e8c39e" stroke-width="5" stroke-linecap="round"/>'
      + '<rect x="78" y="58" width="16" height="22" rx="3" fill="#f2cc8f"/>'
      + '<circle cx="86" cy="69" r="6" fill="#ffdf8e"/><path d="M78 58 L86 50 L94 58" stroke="' + dark + '" stroke-width="2.6" fill="none"/>';
  } else if (art === 'wraith') {
    inner = '<path d="M50 12 Q78 26 74 60 L80 96 L64 84 L52 98 L40 84 L24 96 L28 58 Q24 26 50 12Z" fill="' + c + '" opacity="0.92"/>'
      + eyes(41, 59, 40, 3.4)
      + '<ellipse cx="50" cy="56" rx="6" ry="9" fill="#12303f"/>'
      + '<path d="M30 66 Q50 56 70 66" stroke="#dff6ff" stroke-width="3.4" fill="none" opacity="0.8"/>';
  } else if (art === 'keeper') {
    inner = '<rect x="28" y="40" width="44" height="54" rx="8" fill="' + c + '"/>'
      + '<circle cx="50" cy="32" r="15" fill="#e8c39e"/>' + eyes(45, 55, 31, 2.4)
      + '<path d="M38 44 Q50 58 62 44 L60 56 Q50 64 40 56Z" fill="#e8e3d5"/>'
      + '<circle cx="72" cy="66" r="9" fill="none" stroke="#d9a441" stroke-width="4"/>'
      + '<path d="M72 75 L72 90 M72 84 L80 84 M72 90 L79 90" stroke="#d9a441" stroke-width="4"/>'
      + '<rect x="40" y="62" width="20" height="16" rx="3" fill="#31556b"/><circle cx="50" cy="70" r="3.4" fill="#d9a441"/>';
  } else if (art === 'ferryman') {
    inner = '<path d="M38 34 L64 34 L72 96 L30 96Z" fill="#386641"/>'
      + '<circle cx="51" cy="26" r="13" fill="#e8c39e"/>' + eyes(46, 56, 25, 2.2)
      + '<path d="M32 20 Q51 6 70 20 L72 25 L30 25Z" fill="#1b4332"/>'
      + '<path d="M78 8 L88 98" stroke="#7f5539" stroke-width="6" stroke-linecap="round"/>'
      + '<path d="M64 52 L80 44" stroke="#e8c39e" stroke-width="6" stroke-linecap="round"/>'
      + '<circle cx="42" cy="60" r="7" fill="#d9a441"/><text x="42" y="64" font-size="10" text-anchor="middle" fill="#10222b" font-weight="700">1</text>';
  } else if (art === 'pearl') {
    inner = '<path d="M14 84 Q10 34 50 22 Q90 34 86 84 Q50 66 14 84Z" fill="#b5179e" opacity="0.85"/>'
      + '<path d="M22 84 Q26 46 50 36 Q74 46 78 84 Q50 70 22 84Z" fill="#e0aaff"/>'
      + '<circle cx="50" cy="62" r="17" fill="#fdf0ff"/>' + eyes(44, 56, 58, 2.6)
      + '<path d="M44 70 Q50 75 56 70" stroke="' + dark + '" stroke-width="2.4" fill="none"/>'
      + '<path d="M14 86 Q50 100 86 86 L82 96 Q50 106 18 96Z" fill="#7209b7"/>';
  } else if (art === 'auditor') {
    inner = '<path d="M50 8 L80 30 L76 98 L24 98 L20 30Z" fill="#5c1a24"/>'
      + '<circle cx="50" cy="34" r="16" fill="#f1d3b2"/>' + eyes(44, 56, 33, 2.8)
      + '<path d="M34 22 Q50 8 66 22 L66 27 L34 27Z" fill="#10222b"/>'
      + '<rect x="30" y="54" width="40" height="34" rx="3" fill="#f2e3c2"/>'
      + '<path d="M50 54 V88 M36 63 H46 M36 71 H46 M54 63 H64 M54 71 H64 M36 79 H46" stroke="#8a3324" stroke-width="2.6"/>'
      + '<path d="M20 60 Q8 74 16 88 M80 60 Q92 74 84 88" stroke="#5c1a24" stroke-width="9" fill="none" stroke-linecap="round"/>'
      + '<circle cx="50" cy="14" r="5" fill="#d9a441"/>';
  } else {
    inner = '<circle cx="50" cy="55" r="34" fill="' + c + '"/>' + eyes(40, 60, 50, 3.4);
  }
  return '<svg viewBox="0 0 100 104" role="img" aria-label="' + art + '">' + inner + '</svg>';
}

export function playerFigure() {
  return '<svg viewBox="0 0 100 104" role="img" aria-label="tide clerk">'
    + '<path d="M34 38 L66 38 L74 98 L26 98Z" fill="#1d7874"/>'
    + '<path d="M34 38 L50 58 L66 38 L60 98 L40 98Z" fill="#f2e3c2" opacity="0.28"/>'
    + '<circle cx="50" cy="28" r="14" fill="#e8c39e"/>' + eyes(45, 55, 27, 2.3)
    + '<path d="M34 22 Q50 6 68 20 L70 26 L32 26Z" fill="#d9a441"/>'
    + '<path d="M66 52 L86 38" stroke="#e8c39e" stroke-width="6" stroke-linecap="round"/>'
    + '<path d="M84 20 L92 44 L80 40Z" fill="#cfd8dc"/><path d="M86 38 L80 46" stroke="#7f5539" stroke-width="4"/>'
    + '<rect x="24" y="56" width="24" height="30" rx="3" fill="#8a3324" transform="rotate(-8 36 71)"/>'
    + '<path d="M30 64 H42 M30 71 H40" stroke="#f2e3c2" stroke-width="2.4"/>'
    + '<circle cx="50" cy="48" r="5" fill="#57d9a3"/></svg>';
}

const ICON_PATHS = {
  blade: '<path d="M14 70 L62 18 L74 14 L70 28 L28 78Z" fill="#cfd8dc"/><path d="M20 66 L34 80" stroke="#7f5539" stroke-width="7" stroke-linecap="round"/>',
  salt: '<path d="M46 12 L58 34 L76 40 L60 52 L64 74 L46 62 L28 74 L32 52 L16 40 L34 34Z" fill="#57d9a3"/>',
  seal: '<circle cx="46" cy="46" r="27" fill="#c44536"/><circle cx="46" cy="46" r="18" fill="none" stroke="#f2e3c2" stroke-width="4"/><path d="M38 46 L44 53 L56 39" stroke="#f2e3c2" stroke-width="5" fill="none" stroke-linecap="round"/>',
  wave: '<path d="M8 58 Q26 34 46 52 Q64 68 84 44 L84 76 Q64 92 44 76 Q24 60 8 76Z" fill="#2a9d8f"/><path d="M14 44 Q32 24 52 38" stroke="#a8dadc" stroke-width="6" fill="none" stroke-linecap="round"/>',
  hook: '<path d="M58 12 V54 Q58 76 36 76 Q16 76 18 56" stroke="#9a8a7a" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M18 56 L10 42 L28 46Z" fill="#cfd8dc"/>',
  rope: '<circle cx="46" cy="46" r="26" fill="none" stroke="#b08968" stroke-width="8"/><circle cx="46" cy="46" r="13" fill="none" stroke="#8a6a4a" stroke-width="6"/>',
  gull: '<path d="M12 56 Q36 28 48 50 Q62 26 84 50 Q62 46 52 62 Q34 64 12 56Z" fill="#e8e3d5"/><circle cx="52" cy="56" r="4" fill="#10222b"/>',
  coat: '<path d="M34 14 L58 14 L72 30 L64 78 L28 78 L20 30Z" fill="#5a7d7a"/><path d="M46 14 V78" stroke="#31556b" stroke-width="4"/>',
  shell: '<path d="M14 70 Q12 30 46 22 Q80 30 78 70 Q46 56 14 70Z" fill="#e0aaff"/><circle cx="46" cy="52" r="11" fill="#fdf0ff"/>',
  lamp: '<rect x="30" y="28" width="32" height="44" rx="5" fill="#f2cc8f"/><circle cx="46" cy="50" r="12" fill="#ffdf8e"/><path d="M30 28 L46 14 L62 28" stroke="#10222b" stroke-width="5" fill="none"/>',
  ledger: '<rect x="22" y="14" width="48" height="64" rx="5" fill="#8a3324"/><path d="M34 14 V78" stroke="#f2e3c2" stroke-width="4"/><path d="M42 30 H62 M42 42 H62 M42 54 H56" stroke="#f2e3c2" stroke-width="4"/>',
  coin: '<circle cx="46" cy="46" r="29" fill="#d9a441"/><circle cx="46" cy="46" r="21" fill="none" stroke="#8a5a12" stroke-width="4"/><path d="M34 52 Q46 36 58 52" stroke="#8a5a12" stroke-width="5" fill="none" stroke-linecap="round"/>',
  anchor: '<circle cx="46" cy="18" r="8" fill="none" stroke="#9a8a7a" stroke-width="6"/><path d="M46 26 V74 M22 52 Q24 78 46 78 Q68 78 70 52 M22 52 L16 64 M22 52 L32 58 M70 52 L76 64 M70 52 L60 58" stroke="#9a8a7a" stroke-width="7" fill="none" stroke-linecap="round"/>',
  eel: '<path d="M14 72 Q30 30 52 44 Q74 58 80 26" stroke="#5aa469" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="80" cy="24" r="4" fill="#10222b"/>',
  bell: '<path d="M46 14 Q66 26 66 52 L74 68 L18 68 L26 52 Q26 26 46 14Z" fill="#d9a441"/><circle cx="46" cy="78" r="7" fill="#8a5a12"/>',
  compass: '<circle cx="46" cy="46" r="30" fill="#31556b"/><path d="M46 22 L54 46 L46 70 L38 46Z" fill="#f2e3c2"/><path d="M22 46 H70" stroke="#d9a441" stroke-width="4"/>',
  key: '<circle cx="34" cy="38" r="17" fill="none" stroke="#d9a441" stroke-width="8"/><path d="M46 50 L76 76 M64 66 L76 58 M72 74 L82 66" stroke="#d9a441" stroke-width="8" stroke-linecap="round"/>',
  pearl: '<circle cx="46" cy="46" r="24" fill="#fdf0ff"/><circle cx="37" cy="37" r="7" fill="#ffffff"/>',
};

export function cardIcon(art) {
  return '<svg viewBox="0 0 92 92" aria-hidden="true">' + (ICON_PATHS[art] || ICON_PATHS.ledger) + '</svg>';
}

export function mapIcon(type) {
  const paths = {
    battle: '<path d="M16 66 L54 24 M66 66 L28 24" stroke="#f2e3c2" stroke-width="7" stroke-linecap="round"/><circle cx="16" cy="68" r="5" fill="#d9a441"/><circle cx="66" cy="68" r="5" fill="#d9a441"/>',
    elite: '<path d="M41 12 L50 32 L72 34 L55 48 L60 70 L41 57 L22 70 L27 48 L10 34 L32 32Z" fill="#e63946"/>',
    rest: '<path d="M41 14 Q56 34 48 50 Q64 44 62 66 Q60 80 41 80 Q20 80 20 60 Q20 44 34 36 Q30 24 41 14Z" fill="#f4a261"/>',
    shop: '<circle cx="41" cy="41" r="26" fill="#d9a441"/><path d="M30 48 Q41 32 52 48" stroke="#8a5a12" stroke-width="6" fill="none" stroke-linecap="round"/>',
    event: '<path d="M28 30 Q28 14 44 14 Q60 14 60 28 Q60 40 44 46 V56" stroke="#57d9a3" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="44" cy="70" r="5.5" fill="#57d9a3"/>',
    boss: '<path d="M16 64 L22 26 L36 44 L46 18 L56 44 L70 26 L76 64Z" fill="#e63946"/><rect x="16" y="64" width="60" height="9" fill="#8a3324"/>',
  };
  return '<svg viewBox="0 0 92 92" aria-hidden="true">' + (paths[type] || paths.battle) + '</svg>';
}

export function harbourBackdrop() {
  return '<svg class="backdrop" viewBox="0 0 1280 460" preserveAspectRatio="none" aria-hidden="true">'
    + '<circle cx="1130" cy="70" r="42" fill="#f2e3c2" opacity="0.85"/>'
    + '<circle cx="1112" cy="58" r="38" fill="#0d2733" opacity="0.55"/>'
    + '<path d="M60 460 L60 150 M60 190 L150 250 L60 250 M60 150 L130 205 L60 205" stroke="#1d4a5c" stroke-width="7" fill="none"/>'
    + '<path d="M1180 460 L1180 170 M1180 210 L1100 265 L1180 265" stroke="#1d4a5c" stroke-width="7" fill="none"/>'
    + '<path d="M300 460 L300 240 L380 300 L300 300" stroke="#173d4d" stroke-width="6" fill="none"/>'
    + '<path d="M0 430 Q120 412 240 430 Q360 448 480 430 Q600 412 720 430 Q840 448 960 430 Q1080 412 1280 430 L1280 460 L0 460Z" fill="#123544"/>'
    + '<path d="M0 448 Q160 434 320 448 Q480 462 640 448 Q800 434 960 448 Q1120 462 1280 448" stroke="#2a9d8f" stroke-width="3" fill="none" opacity="0.6"/>'
    + '<rect x="430" y="386" width="54" height="44" fill="#173d4d"/><rect x="492" y="398" width="40" height="32" fill="#1d4a5c"/>'
    + '<rect x="820" y="390" width="48" height="40" fill="#173d4d"/>'
    + '<circle cx="210" cy="90" r="3" fill="#a8dadc"/><circle cx="520" cy="60" r="2.6" fill="#a8dadc"/>'
    + '<circle cx="760" cy="110" r="3" fill="#a8dadc"/><circle cx="960" cy="55" r="2.4" fill="#a8dadc"/>'
    + '</svg>';
}

export function intentIcon(kind) {
  const paths = {
    attack: '<path d="M8 34 L32 8 L42 6 L40 16 L16 40Z" fill="#8a3324"/><path d="M12 30 L26 44" stroke="#5a2d0c" stroke-width="6" stroke-linecap="round"/>',
    block: '<path d="M24 6 L40 12 V26 Q40 40 24 46 Q8 40 8 26 V12Z" fill="#a8dadc"/>',
    buff: '<path d="M24 42 V14 M12 26 L24 12 L36 26" stroke="#57d9a3" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    debuff: '<path d="M24 42 V14 M12 28 L24 42 L36 28" stroke="#e0aaff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  return '<svg viewBox="0 0 48 48" aria-hidden="true">' + (paths[kind] || paths.attack) + '</svg>';
}
