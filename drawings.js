'use strict';
// One drawing per recipe, matched by the recipe's id, on a 200 by 200 grid.
// Everything is flat shapes in the cookbook's colours. A recipe with no drawing gets the plain plate in app.js.
const INK = '#2b1431', MIST = '#f0e9f2', CREAM = '#fff6df', LEAF = '#5f9a45', RED = '#d8432b', GOLD = '#e0a458', BROWN = '#7a4a32', DARK = '#4a2a1c', YOLK = '#ffc93c', PINK = '#ff9fb8';

const circ = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const oval = (x, y, rx, ry, f, turn = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" transform="rotate(${turn} ${x} ${y})"/>`;
const box = (x, y, w, hh, r, f, turn = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${r}" fill="${f}" transform="rotate(${turn} ${x + w / 2} ${y + hh / 2})"/>`;
const shape = (d, f) => `<path d="${d}" fill="${f}"/>`;
const line = (d, colour, w) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const move = (x, y, art, turn = 0, size = 1) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">${art}</g>`;
const each = (list, draw) => list.map((v) => draw(...v)).join('');
const shade = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${INK}" opacity="0.16"/>`;

// Tableware
const flatPlate = () => shade(106, 110, 88, 86) + circ(100, 100, 88, '#fff') + circ(100, 100, 68, MIST);
const soupBowl = (soup, rim = '#fff') => shade(106, 110, 88, 86) + circ(100, 100, 88, rim) + circ(100, 100, 75, INK + '22') + circ(100, 102, 73, soup);
const sidePlate = (y = 158) => shade(104, y + 12, 90, 18) + oval(100, y, 90, 20, '#fff') + oval(100, y - 2, 66, 12, MIST);

// Garnishes
const onion = (x, y) => circ(x, y, 5, LEAF) + circ(x, y, 2.2, '#d6eba6');
const leaf = (x, y, turn) => oval(x, y, 7, 3.5, LEAF, turn);
const goji = (x, y, turn) => oval(x, y, 5.5, 3.5, RED, turn);
const date = (x, y, turn) => oval(x, y, 13, 9, '#8f2a22', turn) + line(`M${x - 5} ${y - 2} q5 -4 9 0`, '#c2574a', 2);
const berry = (x, y, r = 8) => circ(x, y, r, '#5a6fc0') + circ(x - r / 4, y - r / 4, r / 3, '#8c9ce0');
const strawberry = (x, y, k = 1) => move(x, y, shape('M-11 -6 Q0 -14 11 -6 Q12 6 0 16 Q-12 6 -11 -6Z', RED) + shape('M-9 -8 L-3 -5 L0 -11 L3 -5 L9 -8 L4 -13 L-4 -13Z', LEAF) + circ(-4, 1, 1.2, YOLK) + circ(4, 1, 1.2, YOLK) + circ(0, 7, 1.2, YOLK), 0, k);
const lemon = (x, y, r, skin = '#ffd23f', flesh = '#fff0a8') => circ(x, y, r, skin) + circ(x, y, r * 0.82, flesh) + [0, 60, 120].map((a) => move(x, y, line(`M${-r * 0.72} 0 H${r * 0.72}`, skin, 2), a)).join('');
const chicken = (x, y, turn, k = 1) => move(x, y, box(-7, 22, 14, 34, 6, CREAM) + circ(-5, 56, 7, CREAM) + circ(5, 56, 7, CREAM) + shape('M0 -34 C26 -34 32 -6 20 12 C14 24 8 30 0 30 C-8 30 -14 24 -20 12 C-32 -6 -26 -34 0 -34Z', '#c98a4a') + shape('M-3 -31 C20 -32 26 -8 15 9 C10 19 5 25 -2 25 C-9 24 -14 19 -18 10 C-28 -6 -23 -30 -3 -31Z', '#f3d3a0') + line('M-14 -10 Q-12 -21 -2 -23', '#fff1d6', 5), turn, k);

const DRAWINGS = {
  'hainanese-chicken-rice': flatPlate()
    + circ(72, 76, 33, '#fffaf0') + each([[58, 66, 20], [72, 58, -30], [86, 70, 50], [64, 82, -15], [80, 86, 30], [72, 74, 80], [52, 80, 60], [90, 84, -40]], (x, y, a) => oval(x, y, 5, 2, '#ead9ad', a))
    + [0, 1, 2, 3, 4].map((i) => move(92 + i * 14, 88 + i * 9, box(-8, -26, 18, 52, 8, '#d9b98e') + box(-9, -26, 16, 52, 8, '#fbecd0') + box(-9, -26, 16, 11, 5, GOLD), 30)).join('')
    + each([[58, 122], [75, 132], [93, 140]], (x, y) => circ(x, y, 13, LEAF) + circ(x, y, 10.5, '#d6eba6') + circ(x, y, 4, '#b8d987'))
    + circ(134, 58, 15, '#fff') + circ(134, 58, 11, RED),

  'pork-and-century-egg-congee': soupBowl('#f8f1de')
    + line('M52 84 Q74 70 96 80 M104 142 Q126 146 146 128', '#e8dcbd', 5)
    + each([[82, 88, -20], [122, 104, 35], [88, 126, 100]], (x, y, a) => move(x, y, shape('M-20 8 Q0 -26 20 8 Q0 16 -20 8Z', '#4b3b52') + shape('M-9 6 Q0 -10 9 6 Q0 10 -9 6Z', '#8a8f4c'), a))
    + each([[112, 70, 15], [62, 112, -30], [128, 134, 10], [104, 112, 70]], (x, y, a) => box(x - 12, y - 4, 24, 8, 4, '#dba08c', a))
    + each([[70, 66], [136, 80], [108, 146], [60, 92], [146, 112]], onion) + line('M94 60 l16 5 M96 55 l14 13 M140 96 l12 -6', '#f0c65a', 3),

  'cantonese-steamed-egg': soupBowl('#ffdf7e')
    + line('M46 82 A60 60 0 0 1 100 46', '#fff3c0', 7) + shape('M66 118 Q80 104 98 114 Q120 106 130 120 Q140 134 122 142 Q106 152 90 142 Q64 142 66 118Z', '#a8642f') + line('M80 122 Q88 114 97 120', '#d99a5b', 4) + circ(144, 108, 6, '#a8642f') + circ(58, 98, 4.5, '#a8642f')
    + each([[92, 86], [108, 80], [102, 98], [118, 94], [86, 102], [124, 108]], onion),

  'teochew-steamed-fish': shade(106, 112, 94, 62) + oval(100, 100, 94, 62, '#fff') + oval(100, 100, 78, 47, MIST) + oval(100, 106, 72, 38, '#f6dfb0')
    + shape('M138 100 L172 74 Q164 100 172 126Z', '#8fa3b8') + shape('M28 101 Q58 64 104 70 Q136 76 148 100 Q136 126 104 131 Q58 136 28 101Z', '#a9bccb') + shape('M32 106 Q64 126 104 124 Q130 120 144 104 Q134 126 104 131 Q58 136 32 106Z', '#e8eff2')
    + shape('M86 71 Q104 52 124 75Z', '#8fa3b8') + line('M62 80 Q72 100 62 122', '#8fa3b8', 3) + circ(47, 95, 5, '#fff') + circ(47, 95, 2.6, INK) + line('M84 84 l10 26 M102 82 l10 26 M120 86 l7 20', '#8fa3b8', 3)
    + each([[70, 140, -10], [128, 138, 15], [150, 132, 60]], (x, y, a) => move(x, y, shape('M-13 5 Q0 -16 13 5 Q0 11 -13 5Z', RED) + shape('M-7 3 Q0 -7 7 3Z', '#f58a6c'), a))
    + line('M76 92 l22 -8 M80 102 l26 -4 M88 88 l14 14', '#f0c65a', 3.5) + line('M94 110 q14 -12 28 -4 M72 108 q10 -10 22 -4', LEAF, 3.5) + circ(100, 140, 7, '#8f4b52'),

  'orh-nee-yam-paste': soupBowl('#a583b5')
    + line('M100 102 q12 -14 22 2 q6 22 -20 26 q-32 2 -34 -28 q2 -36 40 -34 q38 6 36 40', '#8d6a9f', 6) + line('M42 106 q14 26 26 14 t24 16 t24 -2 t24 -14', '#fff', 7) + circ(60, 144, 5, '#fff') + circ(138, 74, 4, '#fff')
    + each([[76, 82, 12], [94, 72, -14], [88, 94, 30]], (x, y, a) => box(x - 9, y - 9, 18, 18, 3, '#f39a35', a) + box(x - 9, y - 9, 18, 6, 3, '#ffbd63', a))
    + each([[118, 86, 30], [128, 102, -20], [112, 108, 70], [104, 124, 10]], (x, y, a) => oval(x, y, 10, 7, '#f3dc7c', a) + oval(x - 2, y - 2, 4, 2, '#fff3c0', a)),

  'herbal-chicken-soup': soupBowl('#e2b355') + line('M44 90 A58 58 0 0 1 82 48', '#f3d692', 6)
    + chicken(90, 84, -52, 0.95) + chicken(116, 116, 128, 0.78)
    + each([[70, 126, 20], [92, 146, -15], [138, 80, 60]], date) + each([[112, 60, 10], [126, 58, 60], [54, 104, 80], [116, 148, 30], [150, 110, -30], [80, 112, 0], [104, 104, 45]], goji)
    + each([[56, 84, 20], [136, 136, -30]], (x, y, a) => oval(x, y, 12, 8, '#f6e08e', a) + oval(x, y, 7, 4, '#fdf0ba', a)),

  'pumpkin-pork-rib-soup': soupBowl('#f0c05a') + line('M44 90 A58 58 0 0 1 82 48', '#f9dd97', 6)
    + each([[78, 76, -24], [128, 88, 30], [92, 136, 8]], (x, y, a) => move(x, y, shape('M-24 -8 Q0 -22 24 -8 L18 12 Q0 4 -18 12Z', '#f28a2e') + shape('M-24 -8 Q0 -22 24 -8 L23 -3 Q0 -16 -23 -3Z', '#5f8f45') + line('M-9 2 Q0 -2 9 2', '#ffb765', 3), a))
    + each([[104, 108, -28], [136, 126, 24]], (x, y, a) => move(x, y, box(-25, -5, 50, 10, 5, CREAM) + box(-17, -10, 34, 20, 8, '#b9755a') + line('M-9 -4 H7', '#d99b80', 3), a))
    + each([[66, 110], [112, 58]], (x, y) => circ(x, y, 15, '#ffd23f') + [...Array(10)].map((_, i) => move(x, y, circ(0, -12, 3.4, '#ffe58a'), i * 36)).join('') + circ(x, y, 7, '#fff0c0'))
    + each([[118, 146], [98, 92]], (x, y) => circ(x, y, 9, '#e4602a') + circ(x, y, 4.5, '#ff9a5e')) + each([[148, 104, 15], [68, 134, -20]], (x, y, a) => box(x - 9, y - 8, 18, 16, 4, '#d6eba6', a) + box(x - 9, y - 8, 18, 5, 2.5, '#8dc05a', a))
    + each([[138, 66, 35], [52, 92, 70]], date),

  'herbal-bak-kut-teh': shade(106, 112, 92, 80) + box(2, 84, 196, 34, 15, '#5a3a4a') + circ(100, 100, 82, '#5a3a4a') + circ(100, 100, 74, '#3f2738') + circ(100, 102, 69, '#8a4f2c') + line('M46 88 A56 56 0 0 1 84 50', '#b5753f', 6)
    + each([[82, 78, -28], [114, 92, -20], [84, 122, -34]], (x, y, a) => move(x, y, box(-34, -8, 68, 13, 6, CREAM) + box(-25, -14, 48, 25, 10, '#a65f3c') + line('M-14 -7 H10', '#c98258', 4), a))
    + move(130, 130, shape('M0 -21 C4 -10 20 -4 18 8 C16 19 -16 19 -18 8 C-20 -4 -4 -10 0 -21Z', '#fbf3e4') + line('M0 -12 V13 M-7 -3 Q-11 6 -6 13 M7 -3 Q11 6 6 13', '#d9c3cf', 2)) + each([[122, 60, 15], [58, 104, 70]], date) + each([[144, 96, 40], [104, 148, 0]], (x, y, a) => leaf(x, y, a)),

  'hokkien-mee': flatPlate() + circ(98, 100, 58, '#edc766')
    + line('M48 96 q16 -34 48 -22 t50 6 M46 110 q22 -26 50 -12 t54 -2 M54 128 q18 -26 46 -12 t46 -6 M68 144 q18 -20 36 -10 t32 -10 M60 74 q22 -22 44 -10 t34 0', '#fff1c4', 5) + line('M50 103 q24 -30 50 -16 t48 2 M52 120 q22 -26 48 -12 t50 -6 M62 136 q20 -22 42 -10 t36 -10', '#d99a3c', 4)
    + each([[78, 82, -20], [112, 112, 150], [116, 72, 40]], (x, y, a) => move(x, y, line('M-13 9 A15 15 0 1 1 13 9', '#ff8f66', 11) + line('M-13 2 l5 2 M-6 -10 l3 5 M7 -10 l-3 5 M14 1 l-6 2', '#ffd0b8', 2.5) + shape('M11 8 l11 9 l-15 2Z', '#e4553b'), a))
    + each([[84, 118], [142, 98]], (x, y) => circ(x, y, 11, '#fff') + circ(x, y, 5, '#edc766')) + lemon(148, 138, 17, '#7fb84a', '#d6eba6') + oval(56, 144, 15, 11, '#b3261e', 20) + circ(52, 141, 2, '#f58a6c') + circ(60, 146, 2, '#f58a6c') + each([[100, 96, 20], [66, 104, 80], [128, 126, 50]], leaf),

  'mapo-tofu': soupBowl('#cf4426') + line('M44 92 A58 58 0 0 1 80 50', '#ef7a50', 6)
    + each([[76, 76, -12], [112, 70, 14], [134, 98, -8], [66, 112, 16], [98, 104, -6], [92, 138, 10], [126, 130, -16]], (x, y, a) => move(x, y, box(-13, -11, 28, 27, 4, '#e3cdb6') + box(-14, -14, 28, 23, 4, '#fffaf0'), a))
    + each([[92, 86], [114, 92], [82, 96], [118, 114], [80, 124], [110, 124], [146, 116], [60, 92], [108, 148], [94, 58], [130, 80]], (x, y) => circ(x, y, 4.5, '#7d2a1a')) + each([[76, 72], [101, 101], [132, 96], [122, 132], [68, 130], [104, 118]], onion),

  'spaghetti-aglio-e-olio': flatPlate() + circ(100, 100, 52, '#eebf52')
    + [50, 42, 34, 26, 18, 10].map((r, i) => move(100, 100, line(`M${r} 0 A${r} ${r * 0.94} 0 1 1 ${r * 0.8} ${-r * 0.55}`, i % 2 ? '#d9a033' : '#ffe08a', 5), i * 50)).join('') + line('M52 118 Q40 132 56 142 M146 84 Q160 70 148 58', '#ffe08a', 5)
    + each([[80, 78, 20], [120, 88, -30], [92, 124, 60], [126, 122, 10]], (x, y, a) => oval(x, y, 9, 6, '#fffaf0', a) + oval(x, y, 4, 2, GOLD, a)) + each([[100, 72, 40], [72, 104, -20], [112, 108, 10], [104, 138, -50], [138, 104, 80]], (x, y, a) => box(x - 7, y - 2.5, 14, 5, 2.5, RED, a)) + each([[90, 92, 20], [110, 60, 70], [66, 88, -40], [118, 136, 30], [90, 108, 90], [132, 76, 0]], leaf),

  'japanese-vegetable-soup': soupBowl('#eaa04a', '#fff') + line('M44 90 A58 58 0 0 1 82 48', '#f8c98a', 6)
    + each([[70, 90, -20, 1], [126, 126, 140, 1.05], [118, 62, 60, 0.8]], (x, y, a, k) => move(x, y, shape('M-22 6 Q-26 -14 -8 -14 Q0 -24 12 -14 Q28 -12 22 6 Q12 18 0 12 Q-14 18 -22 6Z', '#a9cf6a') + line('M0 10 V-10 M0 2 L-12 -5 M0 2 L12 -5', '#e4f2c4', 2.5), a, k))
    + each([[94, 78], [140, 92], [82, 126]], (x, y) => circ(x, y, 12, '#f0722c') + circ(x, y, 6, '#ffa15e')) + each([[108, 98, 15], [60, 118, -20], [104, 142, 30]], (x, y, a) => box(x - 11, y - 10, 22, 20, 4, '#ffd76b', a) + box(x - 11, y - 10, 22, 6, 3, '#9b3f6b', a))
    + each([[92, 104, 10], [128, 104, 100]], (x, y, a) => move(x, y, shape('M-13 6 Q0 -17 13 6 Q0 12 -13 6Z', RED) + shape('M-6 4 Q0 -6 6 4Z', '#ffa58c'), a)) + line('M94 56 q10 -8 16 2 M58 100 q-4 -10 4 -16', '#fffaf0', 4),

  'buttermilk-pancakes': sidePlate(160)
    + [0, 1, 2, 3].map((i) => { const y = 146 - i * 19, x = 100 + [2, -4, 3, 0][i]; return shape(`M${x - 60} ${y - 8} V${y} A60 17 0 0 0 ${x + 60} ${y} V${y - 8}Z`, '#f6d9a0') + oval(x, y - 8, 60, 17, GOLD) + oval(x, y - 9, 50, 13, '#c9803a'); }).join('')
    + shape('M56 82 Q66 66 100 68 Q138 66 146 82 Q150 92 142 94 L142 118 Q136 126 131 118 L130 97 Q112 104 90 99 L89 134 Q82 143 76 134 L75 96 Q58 94 56 82Z', '#8a4a1f') + line('M70 80 Q82 74 96 75', '#c98a4a', 4)
    + shape('M82 68 L102 60 L122 68 L102 77Z', '#fff0a8') + shape('M82 68 L102 77 V86 L82 77Z', '#ffd23f') + shape('M122 68 L102 77 V86 L122 77Z', '#f0b92c') + berry(38, 152, 9) + berry(166, 152, 9) + berry(154, 162, 8) + strawberry(52, 161, 0.9),

  'shepherds-pie': shade(106, 112, 92, 66) + box(2, 82, 196, 36, 14, '#5a6fc0') + box(16, 40, 168, 120, 26, '#5a6fc0') + box(25, 49, 150, 102, 19, '#f3cf7a')
    + line('M36 66 q9 -10 18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 M36 84 q9 -10 18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 M36 102 q9 -10 18 0 t18 0 t18 0 M36 120 q9 -10 18 0 t18 0 t18 0 M36 138 q9 -10 18 0 t18 0 t18 0', '#d98f35', 5) + line('M38 74 q9 -8 18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 M38 110 q9 -8 18 0 t18 0 t14 0', '#fff0c0', 4)
    + shape('M104 151 Q96 126 112 112 Q136 92 175 104 V132 Q175 151 156 151Z', BROWN) + each([[124, 122, 10], [148, 114, -20], [138, 140, 30], [162, 130, 0]], (x, y, a) => box(x - 6, y - 5, 12, 10, 2, '#f39a35', a)) + each([[112, 136], [134, 128], [152, 128], [162, 114], [122, 144], [152, 142]], (x, y) => circ(x, y, 5, '#8dc05a')),

  'tiramisu': sidePlate(158) + shape('M34 78 L70 54 H176 L156 78Z', '#5b3623') + shape('M156 78 L176 54 V124 L156 152Z', '#d9b98e') + shape('M156 98 L176 75 V88 L156 113Z M156 130 L176 104 V114 L156 142Z', '#6b3f28')
    + box(34, 78, 122, 74, 3, CREAM) + box(34, 96, 122, 17, 0, '#8a5434') + box(34, 129, 122, 17, 0, '#8a5434') + each([[46, 104], [66, 107], [90, 103], [112, 107], [138, 104], [54, 137], [80, 139], [104, 136], [128, 139], [146, 136]], (x, y) => circ(x, y, 3, '#c08a5c')) + shape('M34 78 H156 V84 Q148 92 140 85 Q130 81 122 88 Q112 92 104 85 Q92 81 84 89 Q74 92 66 85 Q52 82 46 88 Q38 90 34 84Z', '#4a2a1c')
    + each([[72, 66], [92, 62], [114, 68], [136, 61], [152, 68]], (x, y) => circ(x, y, 2.5, '#8a5434')) + oval(106, 58, 9, 6, DARK, 20) + oval(122, 61, 9, 6, DARK, -20) + line('M100 57 q6 3 12 1 M116 62 q6 -3 11 -2', '#8a5434', 1.8),

  'crepes': flatPlate()
    + each([[88, 142, -40], [97, 146, -8], [106, 142, 24]], (x, y, a) => move(x, y, shape('M0 14 L-31 -58 Q0 -78 31 -58Z', '#f3cd84') + shape('M-31 -58 Q0 -78 31 -58 L28 -51 Q0 -69 -28 -51Z', '#d99a4e') + line('M0 10 L6 -62', '#d9a75c', 2.5) + each([[-14, -44, 0], [14, -42, 0], [-5, -26, 0], [7, -14, 0]], (p, q) => circ(p, q, 3.2, '#c9803a')), a))
    + lemon(144, 124, 16) + strawberry(82, 146, 1) + strawberry(106, 152, 0.9) + each([[56, 96], [84, 84], [104, 78], [130, 92], [76, 116], [108, 104]], (x, y) => circ(x, y, 2, '#fff')) + leaf(122, 148, -20) + leaf(66, 138, 40),

  'chocolate-chip-cookies': flatPlate()
    + each([[74, 74, 0], [128, 82, 80], [70, 130, 200], [122, 136, 140]], (x, y, a) => move(x, y, shape('M-29 2 Q-30 -20 -11 -27 Q10 -33 24 -17 Q34 0 24 18 Q10 32 -9 28 Q-28 22 -29 2Z', '#b87333') + shape('M-26 1 Q-27 -18 -10 -24 Q9 -29 21 -15 Q30 0 21 15 Q9 28 -8 24 Q-25 19 -26 1Z', '#dba35d') + each([[-12, -10, 5.5], [6, -15, 5], [14, 2, 6], [-4, 4, 5.5], [-15, 9, 4.5], [5, 17, 5]], (p, q, r) => circ(p, q, r, DARK) + circ(p - 1.5, q - 1.5, 1.4, '#8a5434')) + line('M-4 -20 l4 5 M9 -6 l5 -3 M-14 0 l5 -2', '#b87333', 1.8), a)),

  'iced-sugar-cookies': flatPlate()
    + move(72, 72, ['#e8bd77', PINK].map((f, i) => `<g transform="scale(${i ? 0.8 : 1})">${shape('M0 -32 L9 -11 L31 -9 L14 6 L20 28 L0 16 L-20 28 L-14 6 L-31 -9 L-9 -11Z', f)}</g>`).join('') + circ(0, -10, 2.5, '#fff') + circ(-10, 0, 2.5, '#fff') + circ(10, 0, 2.5, '#fff') + circ(-6, 11, 2.5, '#fff') + circ(6, 11, 2.5, '#fff'), -10)
    + move(132, 78, ['#e8bd77', '#fff'].map((f, i) => `<g transform="scale(${i ? 0.8 : 1})">${shape('M0 28 C-40 0 -28 -30 -10 -26 Q-2 -24 0 -15 Q2 -24 10 -26 C28 -30 40 0 0 28Z', f)}</g>`).join('') + line('M-14 -10 Q-8 0 0 -6 T14 -8 M-9 4 Q0 12 9 4', RED, 3), 12)
    + move(76, 134, circ(0, 0, 28, '#e8bd77') + circ(0, 0, 23, '#8fc7e8') + line('M0 -14 V14 M-12 -7 L12 7 M-12 7 L12 -7', '#fff', 3.5) + circ(0, 0, 4, '#fff'))
    + move(132, 134, [0, 60, 120, 180, 240, 300].map((a) => move(0, 0, circ(0, -17, 12, '#e8bd77'), a)).join('') + [0, 60, 120, 180, 240, 300].map((a) => move(0, 0, circ(0, -15, 9, '#ffd23f'), a)).join('') + circ(0, 0, 9, '#fff') + circ(0, 0, 4, PINK)),

  'gingerbread-cookies': flatPlate() + move(100, 100,
    each([['#8a4a1f', 3], ['#b8733a', 0]], (f, d) => `<g transform="translate(0 ${d})">${circ(0, -40, 22, f)}${line('M0 -14 V14 M-34 -8 H34 M-6 14 L-19 48 M6 14 L19 48', f, 27)}</g>`)
    + circ(-8, -43, 3, '#fff') + circ(8, -43, 3, '#fff') + line('M-9 -34 Q0 -26 9 -34', '#fff', 3) + circ(0, -10, 4, RED) + circ(0, 4, 4, LEAF) + circ(0, 18, 4, RED)
    + line('M-38 -17 q5 4 0 9 q-5 5 0 9 M38 -17 q-5 4 0 9 q5 5 0 9 M-28 42 q5 -5 9 0 q5 5 9 2 M28 42 q-5 -5 -9 0 q-5 5 -9 2', '#fff', 3)) + each([[52, 62], [148, 62], [44, 122], [156, 122]], (x, y) => line(`M${x} ${y - 7} V${y + 7} M${x - 6} ${y - 3.5} L${x + 6} ${y + 3.5} M${x - 6} ${y + 3.5} L${x + 6} ${y - 3.5}`, '#fff', 2.5)),

  'vanilla-cupcakes': sidePlate(160) + each([[62, 158, 0.82, '#fff3f6', '#8fc7e8'], [128, 164, 1, PINK, '#f5c9d8']], (x, y, k, ice, cup) => move(x, y,
    shape('M-36 -44 H36 L27 0 Q0 7 -27 0Z', cup) + line('M-24 -40 L-18 0 M-12 -40 L-9 2 M0 -40 V3 M12 -40 L9 2 M24 -40 L18 0', '#ffffffaa', 3)
    + oval(0, -46, 41, 13, '#f6d98f') + oval(0, -54, 39, 14, ice) + oval(0, -69, 30, 12.5, ice) + oval(0, -83, 20, 10.5, ice) + shape('M-13 -88 Q-4 -99 3 -108 Q8 -96 13 -86Z', ice)
    + line('M-34 -50 Q0 -36 35 -53 M-26 -65 Q0 -53 27 -68 M-16 -80 Q0 -71 17 -82', INK + '26', 3) + each([[-18, -56, RED], [12, -50, YOLK], [20, -66, LEAF], [-10, -72, YOLK], [4, -84, RED], [-28, -52, LEAF], [26, -54, '#5a6fc0']], (p, q, f) => box(p - 4, q - 1.5, 8, 3, 1.5, f, p * 7)), 0, k)),

  'victoria-sponge': shade(106, 172, 66, 12) + shape('M88 150 H112 L120 172 H80Z', '#fff') + oval(100, 172, 34, 7, '#fff') + oval(100, 148, 90, 15, '#fff') + oval(100, 145, 74, 10, MIST)
    + shape('M38 112 V136 A62 14 0 0 0 162 136 V112Z', '#e6b45a') + shape('M36 100 Q36 110 46 114 Q56 124 68 117 Q80 128 94 119 Q108 128 120 118 Q134 125 146 115 Q160 113 164 102 V96 H36Z', CREAM) + shape('M38 92 V100 A62 14 0 0 0 162 100 V92Z', RED) + shape('M38 64 V92 A62 14 0 0 0 162 92 V64Z', '#e6b45a')
    + oval(100, 64, 62, 15, '#f6d58a') + oval(100, 63, 52, 11, '#fff8e8') + line('M46 76 V90 M62 82 V97', '#f3cf86', 4) + strawberry(84, 52, 1) + strawberry(116, 52, 1) + strawberry(100, 45, 1.15),

  'pandan-chiffon-cake': sidePlate(158) + shape('M28 82 L38 140 A62 16 0 0 0 162 140 L172 82Z', '#7fb84a') + line('M50 104 L56 148 M76 110 L79 153 M124 110 L121 153 M150 104 L144 148', '#6aa23b', 4)
    + oval(100, 80, 72, 27, '#b9dc80') + oval(100, 79, 60, 20, '#a9cf6a') + oval(100, 80, 21, 9, '#4f8538') + oval(100, 84, 17, 6, '#3f6e2d')
    + shape('M100 86 L128 104 L124 157 L108 158Z', '#e2f1bd') + shape('M100 86 L128 104 L152 97 L117 82Z', MIST) + shape('M128 104 L152 97 L146 151 L124 157Z', '#d6eba6') + each([[112, 112], [118, 128], [113, 142], [134, 116], [140, 132], [132, 144]], (x, y) => circ(x, y, 2.4, '#a9cf6a')) + line('M46 74 Q58 62 82 59', '#d9efad', 5) + shape('M30 60 Q44 26 74 22 Q58 40 52 62Z', LEAF) + shape('M44 60 Q66 36 92 38 Q72 48 62 62Z', '#7fb84a'),

  'hong-kong-egg-tarts': flatPlate() + each([[100, 62], [66, 122], [134, 122]], (x, y) => move(x, y, [...Array(14)].map((_, i) => move(0, 0, circ(0, -27, 7.5, '#d99a4e'), i * 360 / 14)).join('') + circ(0, 0, 29, '#e8b56a') + circ(0, 0, 24, '#c9803a') + circ(0, 1, 22.5, YOLK) + circ(2, 3, 17, '#ffd95e') + line('M-14 -6 A15 15 0 0 1 -2 -15', '#fff3c0', 4.5))),

  'plain-scones': sidePlate(160) + each([[62, 156, 0.95], [136, 158, 1.05]], (x, y, k) => move(x, y,
    shape('M-36 -4 Q-40 -28 -32 -32 H32 Q40 -28 36 -4 Q0 6 -36 -4Z', '#efc677') + line('M-34 -14 Q-10 -10 8 -15 T34 -13', '#d99a4e', 3)
    + shape('M-38 -34 Q-40 -44 -26 -46 H26 Q40 -44 38 -34 Q30 -26 22 -32 Q12 -22 2 -31 Q-10 -22 -20 -31 Q-32 -26 -38 -34Z', '#fffaf0') + shape('M-33 -44 Q-20 -52 0 -50 Q22 -52 33 -44 Q32 -36 26 -40 L25 -28 Q20 -24 17 -30 L16 -38 Q0 -34 -12 -39 L-13 -30 Q-18 -25 -21 -31 L-22 -39 Q-32 -36 -33 -44Z', RED)
    + shape('M-34 -48 Q-42 -76 -24 -82 Q0 -90 24 -82 Q42 -76 34 -48 Q0 -42 -34 -48Z', '#efc677') + shape('M-34 -66 Q-36 -79 -24 -82 Q0 -90 24 -82 Q36 -79 34 -66 Q0 -74 -34 -66Z', '#c9803a') + line('M-20 -77 Q-6 -82 8 -81', '#e8b56a', 3.5), 0, k)) + strawberry(100, 160, 1),

  'berry-pavlova': sidePlate(160) + shape('M22 128 Q14 104 34 98 Q48 84 66 92 Q84 80 102 90 Q122 80 138 92 Q158 86 168 100 Q186 108 178 130 Q172 154 100 156 Q30 154 22 128Z', '#fffaf3') + line('M34 118 Q44 134 40 144 M66 116 Q72 134 68 150 M102 116 Q104 136 102 152 M136 116 Q132 136 136 149 M166 116 Q158 132 162 142', '#e9d7e4', 4)
    + shape('M40 100 Q44 78 66 82 Q80 64 100 72 Q124 62 136 80 Q158 78 162 100 Q152 116 136 108 Q118 120 100 110 Q80 120 66 108 Q48 114 40 100Z', '#fff') + line('M56 96 Q78 104 98 96 Q122 104 146 96', '#efe2ec', 4)
    + strawberry(78, 72, 1.25) + strawberry(122, 72, 1.25) + strawberry(100, 58, 1.35) + berry(58, 88, 9) + berry(142, 88, 9) + berry(100, 88, 10) + berry(116, 94, 8) + berry(84, 94, 8) + leaf(66, 72, -40) + leaf(136, 70, 30),

  'french-macarons': sidePlate(160) + each([[56, 146, '#f3a9c0', '#d8748f', -4], [142, 146, '#a9cf6a', '#7fb84a', 4], [100, 146, '#c9a2dc', '#a077b8', 0], [80, 98, '#ffd76b', '#e0a83c', 5], [124, 98, '#8fc7e8', '#5f9cc4', -5], [102, 52, '#f3a9c0', '#d8748f', 3]], (x, y, f, foot, a) => move(x, y,
    shape('M-28 13 H28 V16 Q24 28 0 28 Q-24 28 -28 16Z', f) + box(-29, 9, 58, 7, 3.5, foot) + box(-26, 1, 52, 10, 4, '#fffaf0') + box(-29, -5, 58, 7, 3.5, foot) + shape('M-28 -4 Q-28 -28 0 -28 Q28 -28 28 -4Z', f) + line('M-17 -13 Q-12 -21 -2 -22', '#ffffff99', 4), a, 0.86)),
};
