#!/usr/bin/env node
/**
 * Imports the supplied achievement artwork without altering it.
 *
 *   node scripts/import-achievement-art.mjs path/to/hollow_crown_achievement_assets.zip
 *   node scripts/import-achievement-art.mjs path/to/extracted-folder
 *
 * 1. Extracts the archive (needs `unzip`) into a temporary folder.
 * 2. Reads manifest.json and matches every entry to a game achievement — by id first, then by the
 *    achievement's English name (case/punctuation-insensitive). Anything that cannot be matched is
 *    reported; nothing is guessed silently.
 * 3. Copies the files, byte for byte, to public/assets/achievements/<size>/<achievement-id>.<ext>
 *    and the rarity badges to public/assets/achievements/badges/<size>/<rarity>.<ext>.
 * 4. Rewrites src/content/achievement_art.ts with the explicit mapping.
 *
 * Accepted manifest shapes (the script inspects what it gets and prints what it used):
 *   { "achievements": [ { "id", "name"|"title", "files"|"icons"|"sizes": { "64": path, "128": path, "256": path } } ],
 *     "badges"|"rarity_badges": [ { "id"|"rarity"|"name", "files": {...} } ] | { rarity: {...} } }
 *   or a flat array of entries with "type": "achievement" | "badge".
 *   Size keys may be "64", "64x64", "small"/"medium"/"large"; a single "path"/"file" with the size in
 *   its name (…_64.png) also works.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = process.argv[2];
if (!src) { console.error('Usage: node scripts/import-achievement-art.mjs <zip or folder>'); process.exit(1); }

let dir = path.resolve(src);
if (fs.statSync(dir).isFile()) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ach-art-'));
  execFileSync('unzip', ['-q', '-o', dir, '-d', tmp]);
  dir = tmp;
}
const manifestPath = (function find(d) {
  for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (f === 'manifest.json') return p; if (fs.statSync(p).isDirectory()) { const r = find(p); if (r) return r; } }
  return null;
})(dir);
if (!manifestPath) { console.error('manifest.json not found in the archive.'); process.exit(1); }
const base = path.dirname(manifestPath);
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const FULL = Array.isArray(manifest.size) && [64, 128, 256].includes(manifest.size[0]) ? manifest.size[0] : null;

// the game registry (compiled TypeScript is not available here, so read names from the source)
const reg = fs.readFileSync(path.join(root, 'src/engine/achievements.ts'), 'utf8');
const ACH = [...reg.matchAll(/\{ id: '([a-z_]+)', name: '((?:[^'\\]|\\.)*)'|\{ id: '([a-z_]+)', name: "([^"]+)"/g)].map((m) => ({ id: m[1] ?? m[3], name: (m[2] ?? m[4]).replace(/\\'/g, "'") }));
const norm = (s) => String(s ?? '').toLowerCase().normalize('NFKD').replace(/[’'`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const byName = new Map(ACH.map((a) => [norm(a.name), a.id]));
const byId = new Map(ACH.map((a) => [a.id, a.id]));
const RARITIES = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'secret'];

const sizeOf = (k, p) => {
  const t = `${k ?? ''} ${p ?? ''}`.toLowerCase();
  if (/(^|\D)256(\D|$)|large/.test(t)) return 256;
  if (/(^|\D)128(\D|$)|medium/.test(t)) return 128;
  if (/(^|\D)64(\D|$)|small/.test(t)) return 64;
  return null;
};
const filesOf = (e) => {
  const out = {};
  // this pack: { icon: <full-size path>, variants: { "128": path, "64": path } }; full size comes from manifest.size
  if (e.variants && typeof e.variants === 'object') for (const [k, v] of Object.entries(e.variants)) { const s = sizeOf(k, ''); if (s && typeof v === 'string') out[s] = v; }
  if (typeof e.icon === 'string') { const s = sizeOf('', e.icon) ?? FULL; if (s && !out[s]) out[s] = e.icon; }
  const f = e.files ?? e.icons ?? e.sizes ?? e.images ?? e.paths;
  if (f && typeof f === 'object' && !Array.isArray(f)) for (const [k, v] of Object.entries(f)) { const s = sizeOf(k, v); if (s && typeof v === 'string') out[s] = v; }
  if (Array.isArray(f)) for (const v of f) { const p = typeof v === 'string' ? v : v.path ?? v.file; const s = sizeOf(v.size, p); if (s && p) out[s] = p; }
  for (const k of ['path', 'file', 'src', 'image']) if (typeof e[k] === 'string') { const s = sizeOf('', e[k]); if (s) out[s] = e[k]; }
  for (const k of Object.keys(e)) { const s = /^(icon|img|image)?_?(64|128|256)(px)?$/.test(k) ? Number(k.match(/64|128|256/)[0]) : null; if (s && typeof e[k] === 'string') out[s] = e[k]; }
  return out;
};

let achEntries = []; let badgeEntries = [];
if (Array.isArray(manifest)) {
  achEntries = manifest.filter((e) => (e.type ?? 'achievement') !== 'badge');
  badgeEntries = manifest.filter((e) => e.type === 'badge');
} else {
  achEntries = manifest.achievements ?? manifest.icons ?? manifest.items ?? [];
  const b = manifest.badges ?? manifest.rarity_badges ?? manifest.rarityBadges ?? [];
  badgeEntries = Array.isArray(b) ? b : Object.entries(b).map(([k, v]) => ({ id: k, ...(typeof v === 'object' ? v : { path: v }) }));
  if (!Array.isArray(achEntries)) achEntries = Object.entries(achEntries).map(([k, v]) => ({ id: k, ...(typeof v === 'object' ? v : { path: v }) }));
}

const outDir = path.join(root, 'public/assets/achievements');
const icons = {}; const badges = {}; const unmatched = []; const missing = [];
const copy = (rel, destRel) => {
  const from = path.resolve(base, rel);
  if (!fs.existsSync(from)) { missing.push(rel); return null; }
  const to = path.join(outDir, destRel + path.extname(from).toLowerCase());
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);                 // byte-for-byte: the artwork is not re-encoded
  return 'assets/achievements/' + path.relative(outDir, to).split(path.sep).join('/');
};

for (const e of achEntries) {
  const raw = e.id ?? e.key ?? e.slug;
  const id = byId.get(raw) ?? byName.get(norm(e.name ?? e.title ?? raw)) ?? byName.get(norm(raw));
  if (!id) { unmatched.push(e.name ?? e.title ?? raw); continue; }
  for (const [size, rel] of Object.entries(filesOf(e))) { const p = copy(rel, `${size}/${id}`); if (p) (icons[id] ??= {})[size] = p; }
}
for (const e of badgeEntries) {
  const r = norm(e.rarity ?? e.id ?? e.name).split(' ').find((w) => RARITIES.includes(w));
  if (!r) { unmatched.push(`badge ${e.id ?? e.name}`); continue; }
  for (const [size, rel] of Object.entries(filesOf(e))) { const p = copy(rel, `badges/${size}/${r}`); if (p) (badges[r] ??= {})[size] = p; }
}

const noArt = ACH.filter((a) => !icons[a.id]).map((a) => a.id);
const ts = `/**
 * Achievement artwork mapping: achievement id → image paths (relative to the site root), per size.
 *
 * GENERATED by scripts/import-achievement-art.mjs from ${path.basename(src)} (manifest.json) on ${new Date().toISOString().slice(0, 10)}.
 * Do not edit by hand; re-run the script if the archive changes.
 */
export type ArtSize = 64 | 128 | 256;
export type BadgeKey = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'secret';

export const ACH_ART: { icons: Record<string, Partial<Record<ArtSize, string>>>; badges: Partial<Record<BadgeKey, Partial<Record<ArtSize, string>>>>; source: string | null } = ${JSON.stringify({ icons, badges, source: path.basename(src) }, null, 2)};
`;
fs.writeFileSync(path.join(root, 'src/content/achievement_art.ts'), ts);
console.log(`Mapped ${Object.keys(icons).length}/${ACH.length} achievements, ${Object.keys(badges).length}/6 badges.`);
if (noArt.length) console.log('Achievements without art:', noArt.join(', '));
if (unmatched.length) console.log('Manifest entries not matched to an achievement:', unmatched.join(' | '));
if (missing.length) console.log('Files named in the manifest but missing from the archive:', missing.join(' | '));
void pathToFileURL;
