import React, { useEffect, useMemo, useState } from 'react';
import { useGame, nodeOf } from '../../stores/game';
import { ENEMIES, SPELLS, ITEMS, DEFS } from '../../content';
import { drawQuestions } from '../../content/pools';
import { enemyAC, enemyTurn, nextEnemyAttack, playerAC, playerWeapon, rollDamage, startCombat, damageEnemy } from '../../engine/combat';
import { buildBreakdown, resolveCheck } from '../../engine/checks';
import { rollD20 } from '../../engine/dice';
import { abilityModifier, performanceBonus, ABILITY_INFO } from '../../engine/abilities';
import { applyEffects, consumeItem, recordLanguage } from '../../engine/state';
import type { AbilityKey, Cefr, CheckResult, QuickQuestion, SpellDef, ChallengeResult, GameState } from '../../types';
import { Breakdown, RollResult } from '../dice/CheckPanel';
import { Portrait, seedOf } from '../art/Portrait';
import { speakLines } from '../../utils/audio';
import { ChoiceList } from '../exercises/Choices';
import { LEVEL_LABEL, LISTENING_ENABLED, hashStr, optionId, optionIndexById } from '../../engine/levels';
import { Die } from '../dice/Die';
import { localize } from '../../engine/narrative';

type ActionKind = 'attack' | 'spell' | 'persuade' | 'investigate' | 'escape';
interface Pending {
  kind: ActionKind;
  ability: AbilityKey;
  spell?: SpellDef;
  questions: QuickQuestion[];
  picks: (string | null)[];
  level?: Cefr;
  phase: 'questions' | 'preview' | 'rolled' | 'damage';
  perf?: number;
  result?: CheckResult;
  damage?: { dice: number[]; sides: number; total: number; key: string };
  note?: string;
}

export function CombatView() {
  const g = useGame((s) => s.game)!;
  const teacher = useGame((s) => s.teacher);
  const mutate = useGame((s) => s.mutate);
  const addRoll = useGame((s) => s.addRoll);
  const finish = useGame((s) => s.finishCombat);
  const toast = useGame((s) => s.toast);
  const node = nodeOf(g);
  const enemy = ENEMIES[node.combat!.enemy];
  const [pending, setPending] = useState<Pending | null>(null);
  const [enemyAct, setEnemyAct] = useState<{ lines: string[]; dice: number[]; key: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!g.combat || g.combat.nodeId !== node.id) mutate((s) => ({ ...s, combat: startCombat(enemy, node.id) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const c = g.combat;
  if (!c || c.nodeId !== node.id) return <p className="muted">The foe approaches…</p>;

  const known = g.character.spells.map((id) => SPELLS[id]).filter((s) => s?.combat);
  const nextAtk = nextEnemyAttack(enemy, c);
  const canParley = !!enemy.parley && c.round > enemy.parley.afterRound - 1;
  const seedBase = c.round * 101 + g.languageLog.length * 7;

  const begin = (kind: ActionKind, ability: AbilityKey, spell?: SpellDef) => {
    if (busy) return;
    if (spell) {
      if (g.mp < spell.mp) { toast('Not enough mana.', 'bad'); return; }
      if ((c.cooldowns[spell.id] ?? 0) > 0) { toast(`${spell.name} is recovering.`, 'bad'); return; }
    }
    const pool = spell ? spell.pool : kind === 'persuade' ? 'SPK' : kind === 'investigate' ? 'INF' : kind === 'escape' ? 'UND' : ability;
    const level = teacher.cefr;
    const questions = drawQuestions(pool, 2, seedBase + kind.length * 13 + (spell?.id.length ?? 0) + hashStr(String(g.seed ?? g.startedAt)) % 997, level);
    setPending({ kind, ability, spell, questions, picks: questions.map(() => null), phase: 'questions', level });
  };

  /** Records the mini challenge in the language log (mastery from answers only). */
  const submitQuestions = () => {
    if (!pending) return;
    const ok = (q: QuickQuestion, id: string | null) => id !== null && id === optionId(q.options[q.answer]);
    const score = pending.questions.reduce((s, q, i) => s + (ok(q, pending.picks[i]) ? 1 : 0), 0);
    const acc = score / pending.questions.length;
    const perf = performanceBonus(acc, teacher.bonusTable);
    const r: ChallengeResult = {
      exerciseId: `combat:${node.id}:${c.round}:${pending.kind}:${Date.now()}`, ability: pending.spell ? pending.spell.ability : pending.ability,
      score, total: pending.questions.length, accuracy: acc, bonus: perf, assessment: 'auto', skillTags: ['combat challenge'], at: Date.now(), chapter: g.chapter,
      level: pending.level,
      items: pending.questions.map((q, i) => ({ prompt: q.prompt, given: pending.picks[i] === null ? '—' : q.options[optionIndexById(q, pending.picks[i])] ?? '—', correct: ok(q, pending.picks[i]), expected: q.options[q.answer], explanation: q.explanation })),
    };
    mutate((s) => {
      let n = recordLanguage(s, r);
      if (pending.spell) n = { ...n, mp: n.mp - pending.spell.mp, combat: { ...n.combat!, cooldowns: { ...n.combat!.cooldowns, [pending.spell.id]: pending.spell.cooldown ?? 0 } } };
      return n;
    });
    setPending({ ...pending, perf, phase: 'preview', note: `${score}/${pending.questions.length} correct → language bonus +${perf}` });
  };

  const specFor = (p: Pending) => {
    const isAttack = p.kind === 'attack' || !!p.spell?.attackRoll;
    const dc = isAttack ? enemyAC(enemy, c) : p.kind === 'persuade' ? enemy.parley!.dc : p.spell?.combat?.kind === 'parley' ? (enemy.parley?.dc ?? 99) : p.kind === 'investigate' ? 12 : p.kind === 'escape' ? 12 : (p.spell?.difficultyDc ?? 12);
    const ability = p.spell ? p.spell.ability : p.ability;
    return { isAttack, dc, ability };
  };
  const weapon = playerWeapon(g, DEFS);
  const breakdown = (p: Pending) => {
    const { isAttack, dc, ability } = specFor(p);
    return buildBreakdown({ state: g, spec: { ability, dc }, defs: DEFS, performance: p.perf ?? 0, kind: isAttack ? 'attack' : 'ability', dcOverride: dc,
      extraAdvantage: isAttack && c.nextAttackAdvantage ? ['Weakness revealed'] : [],
      extraModifiers: isAttack && !p.spell && weapon.toHit ? [{ label: weapon.name, value: weapon.toHit }] : [] });
  };

  const doRoll = () => {
    if (!pending || pending.phase !== 'preview' || busy) return;
    const b = breakdown(pending);
    const roll = rollD20(b.mode);
    const res = resolveCheck(b, roll, `${pending.spell?.name ?? pending.kind} vs ${b.kind === 'attack' ? 'AC' : 'DC'} ${b.dc}`);
    addRoll({ die: 20, count: roll.dice.length, results: roll.dice, kept: roll.keptIndex, total: res.total, purpose: `Combat: ${res.label}` });
    mutate((s) => ({ ...s, checks: [...s.checks, res], combat: b.kind === 'attack' ? { ...s.combat!, nextAttackAdvantage: false } : s.combat }));
    setPending({ ...pending, phase: 'rolled', result: res });
  };

  const resolveAction = () => {
    if (!pending?.result) return;
    const res = pending.result;
    const p = pending;
    const lines: string[] = [];
    let after: GameState = JSON.parse(JSON.stringify(useGame.getState().game!));
    let cs = after.combat!;
    if (p.kind === 'attack' || p.spell?.attackRoll) {
      if (res.success) {
        const crit = res.nat20;
        const ability = p.spell ? p.spell.ability : p.ability;
        const expr = p.spell?.combat && 'dice' in p.spell.combat ? p.spell.combat.dice : `1d${weapon.die}`;
        const mod = Math.max(0, abilityModifier(g.character.abilities[ability])) + (p.spell ? 0 : weapon.damageBonus);
        const dmg = rollDamage(expr, mod, crit);
        let total = dmg.total;
        if (p.spell?.id === 'flame_of_syntax' && p.perf === teacher.bonusTable[3]) { const extra = rollDamage('1d6', 0, false); total += extra.total; lines.push(`Empowered by a perfect repair: +${extra.total}.`); }
        addRoll({ die: dmg.sides as 6, count: dmg.dice.length, results: dmg.dice, total, purpose: `Damage: ${p.spell?.name ?? 'attack'}` });
        after = { ...after, diceHistory: useGame.getState().game!.diceHistory };
        cs = damageEnemy(cs, total);
        lines.push(`${crit ? 'Critical hit! ' : ''}You deal ${total} damage (${dmg.dice.join('+')}${mod ? ` + ${mod}` : ''}).`);
      } else lines.push('Your attack misses.');
    } else if (p.kind === 'persuade' || p.spell?.combat?.kind === 'parley') {
      if (res.success && enemy.parley) { lines.push(enemy.parley.text); commit(after, cs, lines); setPending(null); finish('parley'); return; }
      lines.push(enemy.parley ? 'Your words do not reach them — not yet.' : 'This foe cannot be reasoned with.');
    } else if (p.kind === 'investigate') {
      if (res.success) { cs = { ...cs, revealed: true, nextAttackAdvantage: true }; lines.push(`You see it: ${enemy.weakness} Your next attack has advantage.`); }
      else lines.push('You cannot find a weakness yet.');
    } else if (p.kind === 'escape') {
      if (res.success) { lines.push('You break away and escape!'); commit(after, cs, lines); setPending(null); finish('escape'); return; }
      lines.push('You cannot get away!');
    } else if (p.spell?.combat) {
      const k = p.spell.combat;
      if (!res.success) lines.push(`${p.spell.name} fizzles.`);
      else if (k.kind === 'ward') { cs = { ...cs, playerWard: { ac: k.ac, rounds: k.rounds } }; lines.push(`${p.spell.name}: +${k.ac} AC for ${k.rounds} enemy turns.`); }
      else if (k.kind === 'veil') { cs = { ...cs, enemyDisadvantage: true }; lines.push('Veil of Meaning: the next enemy attack has disadvantage.'); }
      else if (k.kind === 'reveal') {
        if (p.spell.id === 'eye_of_the_seeker') { cs = { ...cs, revealed: true, acPenalty: 2, acPenaltyRounds: 2 }; lines.push(`Eye of the Seeker: weak point exposed — enemy AC −2 for 2 rounds.`); }
        else { cs = { ...cs, revealed: true, nextAttackAdvantage: true }; lines.push(`Echo of the Past: ${enemy.weakness} Next attack has advantage.`); }
      } else if (k.kind === 'heal') {
        const h = rollDamage(k.dice, k.addMod ? Math.max(0, abilityModifier(g.character.abilities[p.spell.ability])) : 0, false);
        addRoll({ die: h.sides as 4, count: h.dice.length, results: h.dice, total: h.total, purpose: `Healing: ${p.spell.name}` });
        after = { ...after, diceHistory: useGame.getState().game!.diceHistory, hp: Math.min(after.maxHp, after.hp + h.total) };
        lines.push(`${p.spell.name}: you recover ${h.total} HP.`);
      }
    }
    if (cs.enemyHp <= 0) {
      lines.push(`${enemy.name} is defeated!`);
      after = applyEffects(after, { xp: enemy.xp }, DEFS, `combat:${node.id}:xp`).state;
      commit(after, cs, lines);
      setPending(null);
      finish('win');
      return;
    }
    commit(after, cs, lines);
    setPending(null);
    runEnemy();
  };

  const commit = (after: GameState, cs: GameState['combat'], lines: string[]) => {
    mutate(() => ({ ...after, combat: cs ? { ...cs, log: [...cs.log, ...lines] } : null, log: [...after.log, ...lines.map((t) => ({ at: Date.now(), kind: 'combat' as const, text: t }))] }));
  };

  const runEnemy = () => {
    setBusy(true);
    setTimeout(() => {
      const st = useGame.getState().game!;
      if (!st.combat) { setBusy(false); return; }
      const t = enemyTurn(st, st.combat, enemy, DEFS);
      addRoll({ die: 20, count: t.roll.dice.length, results: t.roll.dice, kept: t.roll.keptIndex, total: t.attackTotal, purpose: `${enemy.name}: ${t.attack.name}` });
      const cur = useGame.getState().game!;
      let ng: GameState = { ...cur, combat: t.combat, hp: Math.max(0, cur.hp - t.damage), log: [...cur.log, ...t.lines.map((x) => ({ at: Date.now(), kind: 'combat' as const, text: x }))] };
      if (t.condition && !ng.conditions.includes(t.condition)) ng = { ...ng, conditions: [...ng.conditions, t.condition] };
      useGame.getState().mutate(() => ng);
      setEnemyAct({ lines: t.lines, dice: t.roll.dice, key: `${Date.now()}` });
      setBusy(false);
      if (ng.hp <= 0) setTimeout(() => finish('lose'), 900);
    }, 500);
  };

  const simple = (kind: 'defend' | 'item', itemId?: string) => {
    if (busy || pending) return;
    if (kind === 'defend') { mutate((s) => ({ ...s, combat: { ...s.combat!, defending: true, log: [...s.combat!.log, 'You raise your guard: +2 AC and half damage this turn.'] } })); }
    else if (itemId) { useGame.getState().useItem(itemId); }
    runEnemy();
  };

  const potions = Object.keys(g.inventory).filter((id) => ITEMS[id] && !ITEMS[id].restOnly && (ITEMS[id].use.kind === 'heal' || ITEMS[id].use.kind === 'mana'));
  const hpPct = Math.round((c.enemyHp / enemy.hp) * 100);

  return (
    <div className="combat">
      <div className="combat-top">
        <div className="foe">
          <Portrait tint={enemy.tint} seed={seedOf(enemy.id)} label={enemy.name} size={96} />
          <div>
            <h3>{enemy.name}</h3>
            <p className="muted small">{enemy.title}</p>
            <div className="bar hp" aria-label={`Enemy health ${c.enemyHp} of ${enemy.hp}`}><i style={{ width: `${hpPct}%` }} /><span>{c.enemyHp} / {enemy.hp} HP</span></div>
            <p className="small">AC <b>{enemyAC(enemy, c)}</b>{c.acPenaltyRounds > 0 && <span className="good"> (−{c.acPenalty} exposed)</span>} · Round <b>{c.round}</b></p>
          </div>
        </div>
        <div className="me">
          <p className="small">Your AC <b>{playerAC(g, c, DEFS)}</b>{c.playerWard && <span className="good"> (ward +{c.playerWard.ac})</span>}{c.defending && <span className="good"> (guarding)</span>}</p>
          <p className="small">HP <b>{g.hp}/{g.maxHp}</b> · MP <b>{g.mp}/{g.maxMp}</b></p>
          <p className="small muted">Next enemy move: <b>{nextAtk.name}</b> ({nextAtk.damage}){c.enemyDisadvantage ? ' — with disadvantage' : ''}</p>
        </div>
      </div>
      {nextAtk.telegraph && <p className="telegraph" role="alert">⚠ {nextAtk.telegraph}</p>}
      {c.revealed && <p className="small good">Weakness: {enemy.weakness}</p>}
      <p className="muted small">{enemy.description}</p>

      {enemyAct && !pending && (
        <div className="enemy-act">
          <Die sides={20} value={enemyAct.dice[enemyAct.dice.length > 1 ? (enemyAct.dice[0] <= enemyAct.dice[1] ? 0 : 1) : 0]} rollKey={enemyAct.key} size={70} />
          <div>{enemyAct.lines.map((l, i) => <p key={i} className="small">{l}</p>)}</div>
        </div>
      )}

      {!pending && !busy && g.hp > 0 && (
        <div className="actions" role="group" aria-label="Combat actions">
          <button className="act" onClick={() => begin('attack', 'VOC')}><b>Attack — Word-strike</b><span>Vocabulary · d{weapon.die}{weapon.damageBonus ? `+${weapon.damageBonus}` : ''} damage</span></button>
          <button className="act" onClick={() => begin('attack', 'GRM')}><b>Attack — Form-strike</b><span>Grammar · d{weapon.die}{weapon.damageBonus ? `+${weapon.damageBonus}` : ''} damage</span></button>
          <details className="act spells">
            <summary><b>Cast a spell</b><span>{known.length} known · {g.mp} MP</span></summary>
            {known.map((s) => (
              <button key={s.id} className="spell-btn" disabled={g.mp < s.mp || (c.cooldowns[s.id] ?? 0) > 0 || (s.combat?.kind === 'parley' && !enemy.parley)} onClick={() => begin('spell', s.ability, s)}>
                <b>{s.name}</b> <span>{s.mp} MP · {ABILITY_INFO[s.ability].name}</span><em>{s.effectText}</em>
              </button>
            ))}
          </details>
          <button className="act" onClick={() => simple('defend')}><b>Defend</b><span>+2 AC, halve damage</span></button>
          <details className="act">
            <summary><b>Use item</b><span>{potions.length} usable</span></summary>
            {potions.length === 0 && <p className="small muted">Nothing usable in combat.</p>}
            {potions.map((id) => <button key={id} className="spell-btn" onClick={() => simple('item', id)}><b>{ITEMS[id].name} ×{g.inventory[id]}</b><em>{ITEMS[id].effectText}</em></button>)}
          </details>
          <button className="act" disabled={!canParley} onClick={() => begin('persuade', 'SPK')}><b>Persuade</b><span>{enemy.parley ? (canParley ? `Speaking · DC ${enemy.parley.dc}` : `possible from round ${enemy.parley.afterRound}`) : 'cannot be reasoned with'}</span></button>
          <button className="act" onClick={() => begin('investigate', 'INF')}><b>Investigate</b><span>Inferencing · DC 12 · find a weakness</span></button>
          <button className="act" disabled={!enemy.canEscape} onClick={() => begin('escape', 'UND')}><b>Escape</b><span>{enemy.canEscape ? 'Understanding · DC 12' : 'no way out'}</span></button>
        </div>
      )}
      {busy && <p className="muted">{enemy.name} acts…</p>}

      {pending && (
        <div className="pending">
          <h4>{pending.spell ? `${pending.spell.name} — ${pending.spell.challenge}` : pending.kind === 'attack' ? `Attack with ${ABILITY_INFO[pending.ability].name}` : pending.kind[0].toUpperCase() + pending.kind.slice(1)}</h4>
          {pending.phase === 'questions' && (
            <QuickQs qs={pending.questions} picks={pending.picks} onPick={(i, v) => setPending({ ...pending, picks: pending.picks.map((x, j) => (j === i ? v : x)) })} onSubmit={submitQuestions} onCancel={() => setPending(null)} seed={seedBase + hashStr(pending.kind + pending.questions[0]?.prompt)} level={pending.level} />
          )}
          {pending.phase === 'preview' && (
            <>
              <p className="small good">{pending.note}</p>
              <Breakdown b={breakdown(pending)} attack={specFor(pending).isAttack} />
              <button className="btn primary" onClick={doRoll}>Roll the d20</button>
            </>
          )}
          {pending.phase === 'rolled' && pending.result && <RollResult r={pending.result} attack={pending.result.breakdown.kind === 'attack'} onAccept={resolveAction} />}
        </div>
      )}

      <details className="combat-log"><summary>Battle log ({c.log.length})</summary><ol>{c.log.map((l, i) => <li key={i}>{localize(l)}</li>)}</ol></details>
    </div>
  );
}

function QuickQs({ qs, picks, onPick, onSubmit, onCancel, seed, level }: { qs: QuickQuestion[]; picks: (string | null)[]; onPick: (i: number, v: string) => void; onSubmit: () => void; onCancel: () => void; seed: number; level?: Cefr }) {
  const voice = useGame((s) => s.settings.voice);
  const rate = useGame((s) => s.settings.speechRate);
  // listening is switched off: a spoken line is printed as a quotation instead
  const shown = useMemo(() => qs.map((q) => (q.audio && !LISTENING_ENABLED ? { ...q, prompt: `You hear: “${q.audio}” — ${q.prompt.replace(/^Listen\.\s*/, '')}` } : q)), [qs]);
  return (
    <div className="q-list">
      {level && <p className="small muted">English level: {LEVEL_LABEL[level]}</p>}
      {LISTENING_ENABLED && qs.some((q) => q.audio) && qs.map((q, i) => q.audio && <button key={i} className="btn ghost small" onClick={() => speakLines([{ speaker: 'Voice', text: q.audio! }], { rate, volume: voice })}>▶ Play line {i + 1} (synthetic voice)</button>)}
      <ChoiceList qs={shown} seed={seed} picks={picks} name="cq" onPick={onPick} />
      <div className="row gap">
        <button className="btn ghost" onClick={onCancel}>Choose another action</button>
        <button className="btn primary" disabled={picks.some((p) => p === null)} onClick={onSubmit}>Answer</button>
      </div>
    </div>
  );
}

export { consumeItem };
