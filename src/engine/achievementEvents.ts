/**
 * Turns real game-state changes into achievement events. The state before and after each change
 * is the authority: nothing here trusts a UI click. Event ids are derived from stable facts
 * (playthrough, challenge id, timestamp of the result, item id…), so the same occurrence always
 * produces the same id and is counted once.
 */
import type { Adventure, GameState, ItemDef, SceneNode, AbilityKey } from '../types';
import { MINIGAME_TYPES, type AchEvent } from './achievements';
import { successChance } from './probability';

export interface DeriveCtx {
  adventure: Adventure;
  items: Record<string, ItemDef>;
  failureOnly: Set<string>;
  chapterLocations: Record<number, string[]>;
  homeLocation: string;
  /** in-memory: combat nodes where HP fell to 3 or below */
  brink: Set<string>;
}

/** Promises whose keeping costs the player something real (time, an item, a safer option). */
export const COSTLY_PROMISES = ['p_pell', 'p_elara'];

const nextsOf = (n: SceneNode) => {
  const ok: string[] = []; const bad: string[] = [];
  const any = n as unknown as Record<string, any>;
  if (n.next) ok.push(n.next);
  for (const c of n.choices ?? []) if (c.next) ok.push(c.next);
  if (any.success?.next) ok.push(any.success.next);
  if (any.failure?.next) bad.push(any.failure.next);
  if (any.tiers?.critical?.next) ok.push(any.tiers.critical.next);
  for (const t of ['partial', 'complication']) if (any.tiers?.[t]?.next) bad.push(any.tiers[t].next);
  if (any.save?.success?.next) ok.push(any.save.success.next);
  if (any.save?.failure?.next) bad.push(any.save.failure.next);
  if (any.combat) {
    for (const k of ['win', 'parley', 'escape']) if (any.combat[k]?.next) ok.push(any.combat[k].next);
    if (any.combat.alternative?.success?.next) ok.push(any.combat.alternative.success.next);
    if (any.combat.alternative?.failure?.next) bad.push(any.combat.alternative.failure.next);
    if (any.combat.lose?.next) bad.push(any.combat.lose.next);
  }
  for (const a of any.activity ? [any.activity] : []) { if (a.win?.next) ok.push(a.win.next); if (a.lose?.next) bad.push(a.lose.next); }
  return { ok, bad };
};

/** Scenes that can only be reached through a failed check — a branch that failure itself opens. */
export function failureOnlyNodes(adv: Adventure): Set<string> {
  const ok = new Set<string>(); const bad = new Set<string>();
  for (const n of Object.values(adv.nodes)) { const r = nextsOf(n); r.ok.forEach((x) => ok.add(x)); r.bad.forEach((x) => bad.add(x)); }
  return new Set([...bad].filter((x) => !ok.has(x) && adv.nodes[x]));
}

export function chapterLocations(adv: Adventure): Record<number, string[]> {
  const out: Record<number, Set<string>> = {};
  for (const n of Object.values(adv.nodes)) if (n.location && n.chapter) (out[n.chapter] ??= new Set()).add(n.location);
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, [...v]]));
}

export function makeCtx(adventure: Adventure, items: Record<string, ItemDef>): DeriveCtx {
  const first = Object.values(adventure.nodes)[0];
  return { adventure, items, failureOnly: failureOnlyNodes(adventure), chapterLocations: chapterLocations(adventure), homeLocation: first?.location ?? 'blackhollow', brink: new Set() };
}

export function skillsPresent(adv: Adventure): AbilityKey[] {
  return [...new Set(Object.values(adv.exercises).filter((e) => !MINIGAME_TYPES.includes(e.body.type)).map((e) => e.ability))];
}

const isPotion = (it?: ItemDef) => !!it && (/potion|elixir|tea|draught|antidote/i.test(it.name) || (it as unknown as { category?: string }).category === 'potion');

export function deriveEvents(prev: GameState | null, next: GameState, ctx: DeriveCtx): AchEvent[] {
  const pid = String(next.startedAt);
  const newRun = !prev || String(prev.startedAt) !== pid;
  const p: GameState | null = newRun ? null : prev;
  const out: AchEvent[] = [];
  const base = { playthrough: pid, chapter: next.chapter } as const;
  const now = Date.now();
  const adv = ctx.adventure;

  // ── language & puzzles: new results only (loading a save produces no history events) ──
  if (p) {
    for (const r of next.languageLog.slice(p.languageLog.length)) {
      const ex = adv.exercises[r.exerciseId];
      const type = ex?.body.type ?? 'unknown';
      const firstAttempt = (p.attempts[r.exerciseId] ?? 0) === 0;
      const common = { ...base, at: r.at, level: r.level, skill: r.ability, exerciseId: r.exerciseId, bodyType: type, accuracy: r.accuracy, hints: r.hintsUsed ?? 0, assisted: !!r.assisted, assessment: r.assessment ?? 'auto', firstAttempt };
      if (MINIGAME_TYPES.includes(type)) {
        out.push({ ...common, id: `pz:${pid}:${r.exerciseId}:${r.at}`, type: 'PUZZLE_COMPLETED' });
        if (r.hiddenFound) out.push({ ...common, id: `hid:${r.exerciseId}`, type: 'HIDDEN_OBJECT_FOUND', key: r.exerciseId });
        if (type === 'wordbuild' || type === 'builder') r.items.forEach((it, i) => { if (it.correct && it.expected) out.push({ ...common, id: `wf:${pid}:${r.exerciseId}:${r.at}:${i}`, type: 'WORD_FORMED', correct: true, key: it.expected.toLowerCase().trim() }); });
        continue;
      }
      const open = type === 'open' || r.provisional;
      if (!open) r.items.forEach((it, i) => out.push({ ...common, id: `q:${pid}:${r.exerciseId}:${r.at}:${i}`, type: 'LANGUAGE_QUESTION_ANSWERED', correct: it.correct, key: `${r.exerciseId}:${i}` }));
      out.push({ ...common, id: `c:${pid}:${r.exerciseId}:${r.at}`, type: 'LANGUAGE_CHALLENGE_COMPLETED' });
    }
    // an open task (writing / speaking) counts once the teacher has assessed it
    const n = Math.min(p.languageLog.length, next.languageLog.length);
    for (let i = 0; i < n; i++) {
      const r = next.languageLog[i]; const before = p.languageLog[i];
      if (r.assessment === 'teacher' && before.assessment !== 'teacher') out.push({ ...base, id: `ta:${pid}:${r.exerciseId}:${r.at}`, type: 'LANGUAGE_CHALLENGE_COMPLETED', at: now, level: r.level, skill: r.ability, exerciseId: r.exerciseId, bodyType: adv.exercises[r.exerciseId]?.body.type, accuracy: r.accuracy, hints: r.hintsUsed ?? 0, assisted: !!r.assisted, assessment: 'teacher', firstAttempt: false });
    }
  }

  // ── dice: only resolved, kept rolls ──
  if (p) {
    for (const c of next.checks.slice(p.checks.length)) {
      const b = c.breakdown;
      const probability = successChance(b.dc, b.total, b.mode, { autoNaturals: b.kind === 'attack' });
      out.push({ ...base, id: `ck:${pid}:${c.at}`, type: 'ABILITY_CHECK_RESOLVED', at: c.at, probability, success: c.success, natural: c.natural, checkKind: b.kind, key: `${next.nodeId}:${c.at}` });
    }
    if (next.checks.length === p.checks.length && next.checks.length) {
      const a = p.checks[p.checks.length - 1]; const c = next.checks[next.checks.length - 1];
      if (c.rerolled && !a.rerolled && !a.success) {
        const b = c.breakdown;
        out.push({ ...base, id: `rr:${pid}:${a.at}`, type: 'REROLL_RESOLVED', at: now, success: c.success, natural: c.natural, checkKind: b.kind, probability: successChance(b.dc, b.total, b.mode), key: `${next.nodeId}:${a.at}` });
      }
    }
  }

  // ── combat ──
  if (next.combat && next.hp <= 3) ctx.brink.add(next.nodeId);
  if (p) {
    const nodeId = p.nodeId;
    if (next.combatsWon.length > p.combatsWon.length) {
      next.combatsWon.slice(p.combatsWon.length).forEach((enemy, i) => out.push({ ...base, id: `cw:${pid}:${p.combatsWon.length + i}`, type: 'COMBAT_RESOLVED', at: now, outcome: 'win', key: enemy, tag: ctx.brink.has(nodeId) ? 'brink' : undefined }));
    }
    const ok = next.stage?.outcomeKey; const was = p.stage?.outcomeKey;
    const node = adv.nodes[next.stage?.nodeId ?? next.nodeId];
    if (node?.combat && ok !== was && (ok === 'parley' || ok === 'escape')) {
      if (ok === 'parley') out.push({ ...base, id: `pa:${pid}:${node.id}`, type: 'COMBAT_AVOIDED', at: now, outcome: 'parley', key: node.id, tag: ctx.brink.has(node.id) ? 'brink' : undefined });
      else out.push({ ...base, id: `es:${pid}:${node.id}`, type: 'COMBAT_RESOLVED', at: now, outcome: 'escape', key: node.id, tag: ctx.brink.has(node.id) ? 'brink' : undefined });
    }
    if (!next.combat && p.combat && next.hp <= 0) ctx.brink.delete(nodeId);
  }

  // ── items, equipment, gold ──
  const has = (g: GameState | null, id: string) => !!g && ((g.inventory[id] ?? 0) + (g.stash?.[id] ?? 0)) > 0;
  const starting = new Set(next.character.startingItems.map((i) => i.id));
  for (const id of new Set([...Object.keys(next.inventory), ...Object.keys(next.stash ?? {})])) {
    if (!has(next, id) || has(p, id)) continue;
    if (newRun && starting.has(id)) continue;              // starting kit is not "acquired"
    out.push({ ...base, id: `it:${pid}:${id}`, type: 'ITEM_ACQUIRED', at: now, key: id, rarity: ctx.items[id]?.rarity });
  }
  const slots = Object.values(next.slots ?? {}).filter(Boolean).length;
  if (!p || slots !== Object.values(p.slots ?? {}).filter(Boolean).length) out.push({ ...base, id: `eq:${pid}:${slots}`, type: 'EQUIPMENT_CHANGED', at: now, value: slots });
  if (!p || next.gold !== p.gold) out.push({ ...base, id: `gd:${pid}:${next.gold}`, type: 'GOLD_BALANCE_CHANGED', at: now, value: next.gold });

  // ── exploration ──
  for (const l of next.locationsDiscovered.filter((x) => !p?.locationsDiscovered.includes(x))) {
    if (newRun) continue;
    out.push({ ...base, id: `loc:${pid}:${l}`, type: 'LOCATION_DISCOVERED', at: now, key: l });
    const def = adv.locations.find((x) => x.id === l) as unknown as { secret?: boolean } | undefined;
    if (def?.secret) out.push({ ...base, id: `sec:${pid}:${l}`, type: 'SECRET_DISCOVERED', at: now, key: l });
  }
  if (p && next.location !== ctx.homeLocation && p.location === ctx.homeLocation) out.push({ ...base, id: `left:${pid}`, type: 'LOCATION_DISCOVERED', at: now, key: next.location, tag: 'left_home' });
  if (p) for (const n of next.npcsMet.filter((x) => !p.npcsMet.includes(x))) out.push({ ...base, id: `npc:${pid}:${n}`, type: 'NPC_INTERACTED', at: now, key: n });
  if (p) for (const q of next.objectivesDone.filter((x) => !p.objectivesDone.includes(x))) if (adv.quests[q] && !adv.quests[q].main) out.push({ ...base, id: `qd:${pid}:${q}`, type: 'QUEST_COMPLETED', at: now, key: q });
  if (p && next.visitedNodes.length !== p.visitedNodes.length) {
    const seenLocs = new Set(next.visitedNodes.map((id) => adv.nodes[id]?.location).filter(Boolean));
    for (const [ch, locs] of Object.entries(ctx.chapterLocations)) if (locs.length > 1 && locs.every((l) => seenLocs.has(l))) out.push({ ...base, id: `chx:${pid}:${ch}`, type: 'CHAPTER_EXPLORED', at: now, key: `ch${ch}` });
  }

  // ── narrative ──
  if (p) {
    for (const f of next.flags.filter((x) => !p.flags.includes(x))) out.push({ ...base, id: `fl:${pid}:${f}`, type: 'NARRATIVE_FLAG_CHANGED', at: now, key: f });
    for (const r of next.revelations.filter((x) => !p.revelations.includes(x))) out.push({ ...base, id: `rv:${pid}:${r}`, type: 'REVELATION', at: now, key: r });
    for (const pr of next.promises) {
      const before = p.promises.find((x) => x.id === pr.id);
      if (pr.status === 'kept' && before && before.status !== 'kept') out.push({ ...base, id: `pk:${pid}:${pr.id}`, type: 'PROMISE_KEPT', at: now, key: pr.id, tag: COSTLY_PROMISES.includes(pr.id) ? 'costly' : undefined });
    }
    if (next.nodeId !== p.nodeId && ctx.failureOnly.has(next.nodeId) && ['failure', 'partial', 'complication', 'lose'].includes(p.stage?.outcomeKey ?? '')) out.push({ ...base, id: `fb:${next.nodeId}`, type: 'FAILURE_BRANCH', at: now, key: next.nodeId });
    if (next.ending && !p.ending) {
      out.push({ ...base, id: `end:${pid}`, type: 'ENDING_DISCOVERED', at: now, key: next.ending });
      out.push({ ...base, id: `done:${pid}`, type: 'CAMPAIGN_COMPLETED', at: now, key: next.ending });
    }
  }
  void isPotion;
  return out;
}

export function craftEvent(next: GameState, recipeId: string, outputItem: string | undefined, items: Record<string, ItemDef>, serial: number): AchEvent {
  return { id: `cr:${next.startedAt}:${serial}`, type: 'ITEM_CRAFTED', at: Date.now(), playthrough: String(next.startedAt), chapter: next.chapter, key: `${next.startedAt}:${serial}`, tag: isPotion(outputItem ? items[outputItem] : undefined) ? 'potion' : recipeId };
}
