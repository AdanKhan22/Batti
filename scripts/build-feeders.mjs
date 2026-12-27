// Builds public/feeders.json from the schedules the power companies publish.
// Only names and codes are kept. Cut times always come live from the PITC portal.
//   npm run feeders            use cached downloads in .cache/ when present
//   npm run feeders -- --fresh download everything again
import fs from 'node:fs';
import { unzipSync, strFromU8 } from 'fflate';
import { tidyName } from '../public/lib.js';
import { getDocument, Util } from 'pdfjs-dist/legacy/build/pdf.mjs';

const fresh = process.argv.includes('--fresh');
fs.mkdirSync('.cache', { recursive: true });

async function get(url, name) {
  const path = `.cache/${name}`;
  if (fresh || !fs.existsSync(path)) {
    const res = await fetch(url, { headers: { 'User-Agent': 'batti-feeder-list' }, signal: AbortSignal.timeout(60_000) });
    if (!res.ok) throw new Error(`${url} answered ${res.status}`);
    fs.writeFileSync(path, Buffer.from(await res.arrayBuffer()));
  }
  return new Uint8Array(fs.readFileSync(path));
}
const page = async (url, name) => new TextDecoder().decode(await get(url, name));

async function pdfRows(bytes) {
  const doc = await getDocument({ data: bytes, verbosity: 0 }).promise;
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const p = await doc.getPage(i);
    const view = p.getViewport({ scale: 1 });
    const words = (await p.getTextContent()).items.filter((t) => t.str.trim()).map((t) => {
      const m = Util.transform(view.transform, t.transform);
      return { x: m[4], y: m[5], s: t.str.trim() };
    }).sort((a, b) => a.y - b.y || a.x - b.x);
    const rows = [];
    for (const w of words) {
      const row = rows.at(-1);
      if (row && Math.abs(row.y - w.y) < 2) row.words.push(w); else rows.push({ y: w.y, words: [w] });
    }
    rows.forEach((r) => r.words.sort((a, b) => a.x - b.x));
    pages.push(rows);
  }
  return pages;
}
const between = (row, a, b) => row.words.filter((w) => w.x >= a && w.x < b).map((w) => w.s).join(' ');

async function lesco() {
  const site = 'https://www.lesco.gov.pk';
  const html = await page(`${site}/LoadSheddingShutdownSchedule`, 'lesco.html');
  const link = html.match(/\/Notice_files\/SDLS\/CURRENT[^"']+\.pdf/i)?.[0];
  if (!link) throw new Error('LESCO schedule link not found');
  const out = [];
  for (const rows of await pdfRows(await get(site + encodeURI(link), 'lesco.pdf'))) {
    for (const r of rows) {
      const code = between(r, 505, 550);
      if (!/^\d{3,6}$/.test(code)) continue;
      // Long names run into the next column, so split office and grid at the voltage instead of a fixed line.
      const left = between(r, 55, 330);
      const at = left.search(/\b\d{2,3}\s*-?\s*KV/i);
      out.push([code, between(r, 330, 505), at < 0 ? between(r, 195, 330) : left.slice(at), at < 0 ? between(r, 55, 195) : left.slice(0, at), 'LESCO']);
    }
  }
  return out;
}

async function gepco() {
  const out = [];
  for (const rows of await pdfRows(await get('https://www.gepco.com.pk/PDC/GEPCO-Load-Management-Complete.pdf', 'gepco.pdf'))) {
    const labels = [], found = [];
    for (const r of rows) {
      const label = r.words.filter((w) => w.x < 193 && /\d+\s*KV/i.test(w.s)).map((w) => w.s).join(' ');
      if (label) labels.push({ y: r.y, label });
      const code = between(r, 193, 218);
      if (/^\d{4,6}$/.test(code)) {
        const name = r.words.filter((w) => w.x > 70 && w.x < 193 && !/\d+\s*KV/i.test(w.s)).map((w) => w.s).join(' ');
        found.push({ y: r.y, code: code.padStart(6, '0'), name });
      }
    }
    // A grid's name is printed once, halfway down its block of feeders.
    const span = {};
    for (const f of found) (span[f.code.slice(0, 4)] ??= []).push(f.y);
    const grid = {};
    for (const [prefix, ys] of Object.entries(span)) {
      const hit = labels.filter((l) => l.y >= Math.min(...ys) - 12 && l.y <= Math.max(...ys) + 12);
      if (hit.length === 1) grid[prefix] = hit[0].label;
    }
    for (const f of found) out.push([f.code, f.name.replace(/\s*\(\s*(U\.?\s?I|I\.?\s?D|C\.?\s?D|P\.?\s?D|T\.?\s?D|U\.?\s?R|U|R|F|B-?\s?\d)\.?\s*\)?\s*$/i, ''), grid[f.code.slice(0, 4)] ?? '', '', 'GEPCO']);
  }
  const known = {};
  for (const f of out) if (f[2]) known[f[0].slice(0, 4)] ??= f[2];
  for (const f of out) f[2] ||= known[f[0].slice(0, 4)] ?? '';
  return out;
}

async function iesco() {
  const html = await page('https://iesco.com.pk/load-shedding', 'iesco.html');
  const links = [...new Set(html.match(/https:\/\/iesco\.com\.pk\/storage\/loadshedding[^"']+\.xlsx/g) ?? [])];
  if (!links.length) throw new Error('IESCO schedule links not found');
  const files = await Promise.all(links.map((l) => get(l, `iesco-${l.split('/').at(-1)}`)));
  const plain = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").trim();
  const out = [];
  for (const file of files) {
    const zip = unzipSync(file);
    const text = strFromU8(zip['xl/sharedStrings.xml']).split('</si>').map(plain);
    const sheet = strFromU8(zip['xl/worksheets/sheet1.xml']);
    let grid = '', cols = null;
    for (const [, row] of sheet.matchAll(/<row [^>]*?>([\s\S]*?)<\/row>/g)) {
      const cell = {};
      for (const [, col, attrs, body = ''] of row.matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const v = body.match(/<v>([^<]*)</)?.[1];
        if (v !== undefined) cell[col] = /t="s"/.test(attrs) ? text[v] : v;
      }
      const head = Object.entries(cell).find(([, v]) => /feeder code/i.test(v));
      if (head) { cols = Object.fromEntries(Object.entries(cell).map(([c, v]) => [/grid/i.test(v) ? 'grid' : /feeder name/i.test(v) ? 'name' : /feeder code/i.test(v) ? 'code' : c, c])); continue; }
      if (!cols) continue;
      grid = cell[cols.grid] || grid;
      const code = String(cell[cols.code] ?? '').trim();
      if (/^\d{3,6}$/.test(code)) out.push([code, cell[cols.name] ?? '', grid, '', 'IESCO']);
    }
  }
  return out;
}

const results = await Promise.all([lesco(), gepco(), iesco()]);
const seen = new Map();
for (const [code, name, grid, sub, disco] of results.flat()) {
  const id = code.padStart(6, '0');
  if (!tidyName(name)) continue;
  if (!seen.has(id)) seen.set(id, [id, tidyName(name), tidyName(grid), tidyName(sub), disco]);
}
const list = [...seen.values()].sort((a, b) => a[0].localeCompare(b[0]));
for (const d of ['LESCO', 'GEPCO', 'IESCO']) {
  const n = list.filter((f) => f[4] === d).length;
  console.log(d, n);
  if (n < 500) throw new Error(`${d} looks wrong: only ${n} feeders. The published file has probably changed shape.`);
}
fs.writeFileSync('public/feeders.json', `{"updated":"${new Date().toISOString().slice(0, 10)}","feeders":[\n${list.map((f) => JSON.stringify(f)).join(',\n')}\n]}\n`);
console.log('total', list.length, 'without a grid name', list.filter((f) => !f[2]).length);
