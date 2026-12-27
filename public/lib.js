// Pure logic: searching feeders and making sense of a day's data. No DOM, no network.

export const COMPANIES = {
  LESCO: 'Lahore', GEPCO: 'Gujranwala', IESCO: 'Islamabad', FESCO: 'Faisalabad', MEPCO: 'Multan',
  PESCO: 'Peshawar', HESCO: 'Hyderabad', SEPCO: 'Sukkur', QESCO: 'Quetta', TESCO: 'Tribal districts',
};

const URDU = {
  'گلبرگ': 'gulberg', 'ماڈل': 'model', 'ٹاؤن': 'town', 'ٹاون': 'town', 'جوہر': 'johar', 'اقبال': 'iqbal', 'علامہ': 'allama',
  'ڈیفنس': 'dha', 'کالونی': 'colony', 'روڈ': 'road', 'شاہدرہ': 'shahdara', 'مغلپورہ': 'mughalpura', 'سمن': 'saman', 'آباد': 'abad',
  'سبزہ': 'sabza', 'زار': 'zar', 'واپڈا': 'wapda', 'گارڈن': 'garden', 'سٹی': 'city', 'کینٹ': 'cantt', 'قصور': 'kasur',
  'گجرات': 'gujrat', 'سیالکوٹ': 'sialkot', 'گوجرانوالہ': 'gujranwala', 'راولپنڈی': 'rawalpindi', 'اسلام': 'islam', 'لاہور': 'lahore',
  'شیخوپورہ': 'sheikhupura', 'اوکاڑہ': 'okara', 'جہلم': 'jhelum', 'اٹک': 'attock', 'چکوال': 'chakwal', 'بحریہ': 'bahria',
};

export function words(text) {
  return String(text).replace(/[\u0600-\u06ff]+/g, (w) => URDU[w] ?? w).toLowerCase()
    .replace(/([a-z])[\s-]+(?=\d)/g, '$1').replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ').trim().split(' ')
    .filter(Boolean).map((w) => (w === 'defence' || w === 'defense' ? 'dha' : w === 'twn' ? 'town' : w));
}

/** True when a and b differ by at most `max` single-letter edits. */
export function near(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return false;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
    if (Math.min(...next) > max) return false;
    row = next;
  }
  return row[b.length] <= max;
}

function wordScore(query, list) {
  let best = 0;
  for (const w of list) {
    if (w === query) return 4;
    if (w.startsWith(query)) best = Math.max(best, 3);
    else if (query.length >= 4 && w.includes(query)) best = Math.max(best, 2);
    else if (query.length >= 5 && near(query, w, query.length >= 8 ? 2 : 1)) best = Math.max(best, 1.5);
  }
  return best;
}

export function feederOf([code, name, grid = '', office = '', company = '']) {
  return { code, name, grid, office, company };
}

export function indexFeeders(rows) {
  return rows.map((row) => {
    const f = feederOf(row);
    return { ...f, keys: [words(f.name), words(f.office), words(f.grid), words(`${f.company} ${COMPANIES[f.company] ?? ''}`)] };
  });
}

export function search(index, text, limit = 30) {
  const digits = String(text).replace(/\s/g, '');
  if (/^\d{3,6}$/.test(digits)) return index.filter((f) => f.code === digits.padStart(6, '0'));
  const query = words(text);
  if (query.join('').length < 2) return [];
  const hits = [];
  for (const f of index) {
    let total = 0;
    for (const q of query) {
      const s = Math.max(wordScore(q, f.keys[0]) * 3, wordScore(q, f.keys[1]) * 2, wordScore(q, f.keys[2]) * 1.8, wordScore(q, f.keys[3]));
      if (!s) { total = 0; break; }
      total += s;
    }
    if (total) hits.push([total - f.keys[0].length * 0.05, f]);
  }
  return hits.sort((a, b) => b[0] - a[0] || a[1].name.localeCompare(b[1].name)).slice(0, limit).map((h) => h[1]);
}

/** What someone typed: a feeder code, a bill reference number, or an area name. */
export function readInput(text) {
  const digits = String(text).replace(/[\s-]/g, '').replace(/[a-z]$/i, '');
  if (/^\d{14}$/.test(digits)) return { kind: 'bill', value: digits };
  if (/^\d{3,6}$/.test(digits)) return { kind: 'code', value: digits.padStart(6, '0') };
  if (/^\d+$/.test(digits)) return { kind: 'badNumber', value: digits };
  return { kind: 'area', value: String(text).trim() };
}

/** The hour, minute and date in Pakistan, whatever the phone's own time zone. */
export function pakistanNow(ms = Date.now()) {
  const d = new Date(ms + 5 * 3600_000);
  return { hour: d.getUTCHours(), minute: d.getUTCMinutes(), date: d.toISOString().slice(0, 10) };
}

const minutes = (list) => Array.from({ length: 24 }, (_, i) => Math.min(60, Math.max(0, Math.round(Number(list?.[i]) || 0))));
const sum = (list) => list.reduce((a, b) => a + b, 0);

/** "27 Dec 2026" to "2026-12-27". */
export function readDate(text) {
  const m = String(text).match(/^(\d{1,2}) ([A-Za-z]{3})[a-z]* (\d{4})$/);
  const month = m ? ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].indexOf(m[2].toLowerCase()) + 1 : 0;
  return month ? `${m[3]}-${String(month).padStart(2, '0')}-${m[1].padStart(2, '0')}` : null;
}

/** Checks a portal reply and keeps only what we use. Throws when there is no usable data. */
export function readSchedule(json) {
  if (!json || json.success === false) throw new Error('no-records');
  if (!Array.isArray(json.today_actual) || !Array.isArray(json.today_schedule)) throw new Error('bad-reply');
  return { code: String(json.feeder_code ?? ''), date: readDate(json.date_display), actual: minutes(json.today_actual), planned: minutes(json.today_schedule) };
}

/** Joins neighbouring hours into stretches: [{ from, to, minutes }]. */
export function stretches(hours, from = 0, to = 24) {
  // An hour-long cut often spills a minute or two into the next hour. Left alone, those
  // crumbs would glue separate cuts together, so they are folded into the hour beside them.
  const list = hours.slice();
  for (let h = from; h < to; h++) {
    if (!list[h] || list[h] >= 5) continue;
    const beside = list[h - 1] >= 5 && h > from ? h - 1 : list[h + 1] >= 5 && h + 1 < to ? h + 1 : -1;
    if (beside >= 0) { list[beside] = Math.min(60, list[beside] + list[h]); list[h] = 0; }
  }
  const out = [];
  for (let h = from; h < to; h++) {
    if (!list[h]) continue;
    const last = out.at(-1);
    if (last && last.to === h) { last.to = h + 1; last.minutes += list[h]; } else out.push({ from: h, to: h + 1, minutes: list[h] });
  }
  return out;
}

export function readDay({ date, actual, planned }, now = pakistanNow()) {
  // Old data has no "now": every hour of that day is over.
  const hour = date && date !== now.date ? 24 : now.hour;
  const offSoFar = sum(actual);
  const doneActual = sum(actual.slice(0, hour));
  const donePlanned = sum(planned.slice(0, hour));
  let trust = 'ok';
  if (donePlanned >= 120 && doneActual < donePlanned / 3) trust = 'fewer';
  else if (doneActual >= 45 && doneActual > donePlanned * 2) trust = 'more';
  return {
    hour, offSoFar, trust, donePlanned, doneActual,
    hours: actual.map((off, h) => ({ h, off, planned: planned[h], when: h < hour ? 'past' : h === hour ? 'now' : 'later' })),
    cuts: stretches(actual),
    coming: stretches(planned, Math.min(hour + 1, 24)),
    plannedNow: hour < 24 ? planned[hour] : 0,
    offThisHour: hour < 24 ? actual[hour] : 0,
  };
}

// Short names that are initials, not words.
const ACRONYMS = new Set('DHA AWT AJK PAF PIA UET PIMS NIC NUST LUMS PASSCO WASA NESPAK EME LDA CDA PAEC POF HMC AIT PCSIR SOS SUI IST CMH WAPDA OPF PWD ISI AJ NIH KTM KRL UAF DHQ THQ NTU'.split(' '));

/** The portal and the company lists write names in capitals: "132 KV JOHAR TOWN" to "Johar Town". */
export function tidyName(s) {
  return String(s).replace(/\s+/g, ' ').trim()
    .replace(/^(500|220|132|66|33|11)\s*-?\s*KV\.?\s*(G\/?S|GRID STATION)?\s*/i, '').replace(/\s*\(P\)$/, '')
    .replace(/[A-Za-z]{3,}/g, (w) => (ACRONYMS.has(w.toUpperCase()) || !/[aeiouy]/i.test(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()));
}

/** Pulls feeders out of the portal's own search results. */
export function readPortalRows(rows) {
  return rows.map((cells) => cells.map((c) => c.trim())).filter((c) => /^\d{6}$/.test(c[0]) && c[1] && c[1] !== '-')
    .map(([code, name, city, grid, company]) => ({ code, name: tidyName(name), office: city === '-' ? '' : tidyName(city), grid: tidyName(grid), company }));
}
