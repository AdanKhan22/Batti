// Everything drawn by hand: the matches, the flame and the lettering of the name.
const NS = 'http://www.w3.org/2000/svg';
function draw(viewBox, parts, cls) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', viewBox);
  svg.setAttribute('aria-hidden', 'true');
  if (cls) svg.setAttribute('class', cls);
  for (const [cls, d, transform] of parts) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('class', cls); p.setAttribute('d', d);
    if (transform) p.setAttribute('transform', transform);
    svg.append(p);
  }
  return svg;
}

const FLAME = 'M0 0C-7-1-9-8-6-14C-5-11-3-10-2-11C-4-18 0-24 4-28C3-21 9-17 8-9C8-4 5 0 0 0Z';
const CORE = 'M0-1C-3-2-4-5-2-9C0-7 1-9 1-13C4-10 5-6 3-3C2-1 1-1 0-1Z';
const flame = (x, y, size = 1, turn = 0) => [['flame', FLAME, `translate(${x} ${y}) rotate(${turn}) scale(${size})`], ['core', CORE, `translate(${x} ${y}) rotate(${turn}) scale(${size})`]];

// A match stands 116 units tall, so the burnt length can be read like a bar.
const TOP = 34, FOOT = 150, HEAD = 'M12 34C16.5 34 18 39 17.5 45C17 50 15.5 52 15 54H9C8.5 52 7 50 6.5 45C6 39 7.5 34 12 34Z';

/** One hour as a match. `off` is minutes without power; `known` is false while the hour isn't over. */
export function match(hour, off, known, now, short) {
  const parts = [], lean = ((hour * 7) % 5) - 2; // The same hour always leans the same way.
  if (!off) parts.push([known ? 'wood' : 'open', 'M9 52H15V150H9Z'], [known ? 'head' : 'open', HEAD]);
  else {
    const cut = Math.min(FOOT, TOP + Math.max(14, (off / 60) * (FOOT - TOP)));
    const long = cut - TOP, bend = (hour % 2 ? 1 : -1) * Math.min(6, long / 15);
    if (cut < FOOT) parts.push([known ? 'wood' : 'open', `M9 ${cut - 2}H15V${FOOT}H9Z`]);
    // Burnt wood shrinks, curls and keeps a small knob where the head was.
    parts.push(['char', `M9 ${cut}C9.5 ${cut - long * .4} ${10 + bend} ${cut - long * .55} ${9.5 + bend * .6} ${TOP + 9}C${7 + bend * .6} ${TOP + 5} ${8.5 + bend * .6} ${TOP} ${12 + bend * .6} ${TOP}C${16 + bend * .6} ${TOP} ${17 + bend * .6} ${TOP + 5} ${14.5 + bend * .6} ${TOP + 9}C${14 + bend} ${cut - long * .55} ${14.5} ${cut - long * .4} 15 ${cut}L13 ${cut + 4}L11.5 ${cut + 1}L10 ${cut + 3}Z`]);
  }
  if (now) parts.push(...flame(12, 33));
  const svg = draw(short ? `0 ${now ? 0 : 26} 24 ${now ? 90 : 64}` : '0 0 24 152', parts, 'match');
  svg.firstChild && [...svg.children].forEach((p) => { if (!p.getAttribute('transform')) p.setAttribute('transform', `rotate(${lean * .5} 12 150)`); });
  return svg;
}

const LETTERS = 'M271,371Q188,371 132,332Q75,293 47,227Q18,161 18,81Q18,7 37,-76Q55,-159 91,-241Q126,-324 177,-397L208,-381Q180,-334 159,-288Q137,-242 126,-192Q114,-143 114,-84Q114,-20 133,22Q152,64 184,89Q216,114 255,125Q293,135 332,135Q363,135 392,131Q420,127 447,119Q474,110 499,98Q524,86 547,70Q593,38 616,13Q639,-12 639,-30Q639,-58 583,-72Q532,-85 506,-114Q479,-144 479,-195Q479,-225 488,-263Q496,-301 510,-336Q524,-372 540,-395Q555,-419 570,-419Q594,-419 594,-399Q594,-386 585,-372Q575,-359 575,-342Q575,-324 589,-312Q602,-301 629,-294Q669,-284 690,-271Q711,-258 719,-236Q727,-214 727,-177Q727,-147 720,-110Q713,-74 699,-31Q684,12 662,61Q622,150 565,221Q507,291 434,331Q360,371 271,371ZM557,-355Q533,-355 533,-375Q533,-387 548,-414Q563,-442 586,-475Q609,-508 635,-538Q661,-569 685,-587Q714,-610 742,-621Q770,-632 799,-632Q824,-632 842,-623Q859,-614 876,-605Q892,-596 912,-596Q926,-596 939,-579Q952,-563 952,-516Q952,-463 931,-434Q909,-406 878,-406Q853,-406 833,-415Q813,-424 796,-435Q778,-447 760,-456Q742,-465 721,-465Q697,-465 670,-451Q643,-437 621,-418Q599,-399 589,-382Q574,-355 557,-355ZM878,-406Q860,-406 847,-430Q833,-455 833,-507Q833,-557 856,-576Q878,-596 912,-596Q947,-596 972,-609Q997,-623 1014,-662L1042,-656Q1030,-564 1007,-509Q983,-454 950,-430Q917,-406 878,-406Z';
const DOT = 'M974,-79Q949,-104 934,-117Q919,-131 908,-140Q897,-150 882,-160L882,-170Q889,-181 902,-197Q915,-213 931,-229Q946,-246 959,-259Q972,-272 978,-276L988,-276Q1029,-250 1052,-229Q1074,-208 1074,-184Q1074,-159 1046,-131Q1017,-103 982,-79L974,-79Z';
const FLAMES = [['flame', FLAME, 'translate(500 -742) rotate(-8) scale(11)'], ['core', CORE, 'translate(500 -742) rotate(-8) scale(11)'], ['flame', FLAME, 'translate(706 -760) rotate(6) scale(11)'], ['core', CORE, 'translate(706 -760) rotate(6) scale(11)']];
/** The name in Urdu. The two dots of the second letter are flames. */
export const lettering = (cls) => draw('0 -1080 1100 1470', [['ink', LETTERS], ['ink', DOT], ...FLAMES], cls);

/** The label on the home page: the name over one long, lit match. */
export function label() {
  const stick = 'M-9000 456H1430V498H-9000Z';
  const head = 'M1424 440C1475 424 1540 432 1560 470C1545 512 1478 520 1424 506Z';
  return draw('-260 -1120 1900 1720', [['ink', LETTERS], ['ink', DOT], ...FLAMES, ['wood', stick], ['head', head],
    ['flame', FLAME, 'translate(1490 440) rotate(4) scale(17)'], ['core', CORE, 'translate(1490 440) rotate(4) scale(17)']], 'label');
}
