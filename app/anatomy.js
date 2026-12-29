import { MUSCLES, RECOVERY_HOURS } from './config.js';

const rest = 'var(--muscle-rest, #91969e)';
const colours = ['#ed554d', '#ff962f', '#f7dd54', rest];

// Coordinates run from the midline to the viewer's right. Mirror the whole
// half so that every muscle stays addressable as a normal SVG path.
const outline = `
  M0 54 H19 Q18 80 23 85 Q30 91 66 98
  C85 99 93 115 93 140 Q94 157 99 173 Q103 186 102 208
  C102 220 114 226 117 245 Q119 278 127 310
  Q128 315 135 320 L143 335 Q143 341 139 339 L132 329
  Q129 328 131 335 L136 359 Q137 367 132 364 L125 341
  L129 368 Q129 376 124 372 L117 344 L120 368 Q120 376 115 372
  L109 344 L110 362 Q109 368 106 364 Q98 338 107 315
  L110 312 Q108 294 87 261 Q80 245 80 227
  Q79 220 74 210 Q67 196 66 180 L61 153
  Q58 176 50 195 Q41 215 43 237 Q45 255 51 268
  C57 285 61 300 62 324 Q66 352 61 384 Q59 413 61 436
  C63 445 60 455 61 467 C67 493 76 507 71 541
  Q68 566 69 584 Q73 590 71 598 Q76 610 85 617
  Q93 626 86 631 Q79 635 56 636 Q45 636 48 625
  L49 599 Q46 593 49 586 Q51 575 46 555 C38 541 28 528 31 506
  Q35 481 30 469 Q24 458 24 442
  C23 422 10 397 7 367 Q5 349 0 333`;

const head = `
  M-26 54 Q-29 54 -30 48 Q-34 34 -28 38 C-30 17 -21 4 0 4
  C21 4 30 17 28 38 Q34 34 30 48 Q29 54 26 54`;
const jaw = 'L23 65 Q20 70 9 78 Q6 81 0 81 Q-6 81 -9 78 Q-20 70 -23 65 Z';
const nape = 'Q20 71 13 71 Q0 68 -13 71 Q-20 71 -26 54 Z';

const front = {
  traps: [`M21 81 Q33 92 60 97 Q40 99 12 104 Z`],
  shoulders: [`M52 100 C80 93 96 111 93 145 Q85 138 75 135
    C64 131 62 112 52 100 Z`],
  chest: [`M1 117 Q1 108 12 106 Q33 100 52 100
    C62 112 62 131 75 135 Q66 136 60 145
    C46 165 26 164 8 155 Q1 152 1 144 Z`],
  biceps: [`M75 135 Q86 138 93 145 C101 175 91 200 83 207
    Q80 210 76 207 C66 196 62 159 68 141 Z`],
  forearms: [`M99 195 C101 222 114 220 117 245 Q119 278 127 308
    L110 312 Q108 294 87 261 Q77 242 80 219
    C88 216 95 205 99 195 Z`],
  abs: [
    `M1 165 Q1 155 8 155 Q16 159 23 161 Q27 170 23 181 Q14 177 1 179 Z`,
    `M1 179 Q14 177 23 181 Q26 194 21 203 Q10 200 1 201 Z`,
    `M1 201 Q10 200 21 203 Q24 215 19 226 Q11 223 1 225 Z`,
    `M1 225 Q11 223 19 226 C24 245 17 271 8 283 Q5 288 1 287 Z`,
  ],
  obliques: [
    `M28 162 Q48 163 60 145 Q59 181 43 204 Q32 215 26 230
      Q32 193 28 162 Z`,
    `M26 230 Q32 215 43 204 Q40 234 48 256
      Q29 265 13 286 Q23 263 26 230 Z`,
  ],
  quadriceps: [
    `M47 264 C67 309 68 350 61 408 Q60 427 51 433
      Q48 436 47 422 C38 375 37 329 47 264 Z`,
    `M47 264 C43 315 61 361 45 424 C36 414 22 342 26 311
      Q28 285 47 264 Z`,
    `M25 325 C26 365 39 395 41 419 Q41 439 32 440
      C20 437 18 410 19 388 Q20 349 25 325 Z`,
  ],
  calves: [`M31 470 Q35 489 31 506 C28 528 38 541 46 555
    Q44 534 46 518 Q45 486 31 470 Z`],
};

const back = {
  traps: [`M1 71 L19 65 Q18 81 24 86 Q39 93 64 98
    C41 102 32 114 24 132 Q19 155 1 177 Z`],
  shoulders: [`M44 106 C76 83 97 112 93 145 Q83 139 68 136
    Q58 134 44 106 Z`],
  upper_back: [`M44 106 Q58 134 68 136 L60 149
    Q45 151 23 139 C27 125 34 113 44 106 Z`],
  triceps: [`M68 136 Q83 139 93 145 C98 164 105 181 100 207
    Q93 205 88 189 Q88 212 81 216
    C66 195 61 166 68 136 Z`],
  forearms: [`M102 210 C103 222 114 226 117 245 Q119 278 127 308
    L110 312 Q108 294 87 261 Q80 245 80 227
    Q98 233 102 210 Z`],
  lats: [`M23 139 Q45 151 60 149 Q61 178 47 200
    Q28 217 22 233 Q17 199 6 171 Q16 159 23 139 Z`],
  obliques: [`M22 233 Q29 217 43 204 Q40 234 46 253
    Q38 251 32 254 Q25 245 22 233 Z`],
  lower_back: [`M1 177 L6 171 C23 211 17 240 32 254
    Q18 259 1 277 Z`],
  glutes: [`M1 285 C10 266 32 248 46 253 Q60 282 61 309
    C54 337 10 340 1 319 Z`],
  hamstrings: [
    `M5 324 Q18 336 39 330 C32 362 42 405 31 442
      C25 408 8 400 5 324 Z`,
    `M39 330 Q56 325 61 309 C69 356 56 414 58 443
      Q43 422 39 394 Q32 359 39 330 Z`,
  ],
  calves: [
    `M43 470 Q36 467 33 486 C29 504 28 526 37 540
      Q52 541 54 521 Q55 485 43 470 Z`,
    `M43 470 Q55 485 54 521 Q59 537 71 532
      C77 505 59 458 43 470 Z`,
  ],
};

// Quiet joint and tendon details keep the silhouette legible at rest.
const frontLines = `
  M17 72 Q15 86 6 100
  M29 178 Q41 173 49 165 M30 190 Q39 186 45 179
  M98 214 Q92 236 113 291
  M107 320 Q111 330 121 329
  M9 292 Q13 307 19 321 Q15 346 16 364
  M31 446 Q44 439 53 444 Q52 464 43 466 Q35 466 31 446 Z
  M54 474 Q69 504 60 579
  M54 590 Q57 609 68 615
  M60 635 L60 625 M68 635 L68 625 M75 634 L74 625 M82 632 L80 624`;
const backLines = `
  M30 124 Q43 136 58 136
  M98 228 Q106 266 117 293
  M34 446 Q44 450 53 445
  M51 540 Q60 557 57 589 M65 542 Q60 568 63 589
  M51 606 Q62 599 69 608 Q73 624 69 634
  M75 628 L75 633 M81 626 L82 631`;

function svgElement(tag, attrs) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, value);
  return element;
}

function figure(view, muscles) {
  const svg = svgElement('svg', {
    viewBox: '-145 0 290 640',
    'data-view': view,
    'aria-hidden': 'true',
    fill: rest,
    stroke: '#1e2126',
    'stroke-width': 2,
    'stroke-linejoin': 'round',
  });
  const silhouette = '#555b64';
  const half = svgElement('g', {});
  half.append(svgElement('path', { d: outline, fill: silhouette, stroke: 'none' }));
  for (const [id, paths] of Object.entries(muscles)) {
    for (const d of paths) half.append(svgElement('path', { d, 'data-muscle': id }));
  }
  half.append(svgElement('path', {
    d: view === 'front' ? frontLines : backLines,
    fill: 'none', opacity: 0.58, 'stroke-width': 1.6, 'stroke-linecap': 'round',
  }));
  const reflected = half.cloneNode(true);
  reflected.setAttribute('transform', 'scale(-1 1)');
  const profile = svgElement('path', {
    d: head + (view === 'front' ? jaw : nape), fill: silhouette,
  });
  svg.append(half, reflected, profile);
  return svg;
}

export function mountAnatomy(container) {
  container.replaceChildren(figure('front', front), figure('back', back));
}

function recoveryFill(hours) {
  const position = hours / RECOVERY_HOURS * (colours.length - 1);
  const index = Math.floor(position);
  const percent = (position - index) * 100;
  return `color-mix(in srgb, ${colours[index]}, ${colours[index + 1]} ${percent}%)`;
}

export function renderReadiness(container, hours) {
  const fills = new Map();
  const summary = [];
  for (const muscle of MUSCLES) {
    if (!hours.has(muscle)) continue;
    const age = hours.get(muscle);
    fills.set(muscle, recoveryFill(age));
    const elapsed = age < 1 ? 'less than an hour' : `${Math.floor(age)} ${age < 2 ? 'hour' : 'hours'}`;
    summary.push(`${muscle.replaceAll('_', ' ')} ${elapsed} ago`);
  }
  for (const path of container.querySelectorAll('[data-muscle]')) {
    path.style.fill = fills.get(path.dataset.muscle) ?? '';
  }
  const description = summary.length
    ? `Last trained ${summary.join(', ')}.`
    : `No training recorded in the last ${RECOVERY_HOURS} hours.`;
  container.setAttribute('aria-label', `Front and back muscle maps. ${description}`);
}
