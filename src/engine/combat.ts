import type { CombatState, EnemyAttack, EnemyDef, GameState, RollMode } from '../types';
import { parseDice, rollD20, rollDice, type D20Roll } from './dice';
import { equippedIds, type Defs } from './checks';
import { resolveMode } from './probability';

export function startCombat(enemy: EnemyDef, nodeId: string): CombatState {
  return {
    enemyId: enemy.id, nodeId, enemyHp: enemy.hp, round: 1, patternIndex: 0,
    log: [`${enemy.name} — ${enemy.title} — blocks your way.`],
    playerWard: null, defending: false, enemyDisadvantage: false, revealed: false,
    acPenalty: 0, acPenaltyRounds: 0, nextAttackAdvantage: false, cooldowns: {},
  };
}

export function enemyAC(enemy: EnemyDef, c: CombatState): number {
  return enemy.ac - (c.acPenaltyRounds > 0 ? c.acPenalty : 0);
}

export function playerAC(state: GameState, c: CombatState | null, defs: Defs): number {
  let ac = state.character.ac;
  for (const id of equippedIds(state)) {
    const it = defs.items[id];
    if (it?.use.kind === 'acBonus' && state.inventory[id] > 0) ac += it.use.value;
  }
  if (state.conditions.includes('protected')) ac += 2;
  if (c?.playerWard) ac += c.playerWard.ac;
  if (c?.defending) ac += 2;
  return ac;
}

/** The weapon in the weapon slot, or the character's own fighting style. */
export function playerWeapon(state: GameState, defs: Defs): { die: number; toHit: number; damageBonus: number; name: string } {
  const id = state.slots?.weapon;
  const it = id && state.inventory[id] > 0 ? defs.items[id] : undefined;
  if (it?.use.kind === 'weapon') return { die: it.use.die, toHit: it.use.toHit ?? 0, damageBonus: it.use.damageBonus ?? 0, name: it.name };
  return { die: state.character.weaponDie ?? 6, toHit: 0, damageBonus: 0, name: 'your own guard' };
}

export function nextEnemyAttack(enemy: EnemyDef, c: CombatState): EnemyAttack {
  return enemy.attacks[enemy.pattern[c.patternIndex % enemy.pattern.length]];
}

/** Damage roll; a critical hit doubles the number of dice. */
export function rollDamage(expr: string, mod: number, critical: boolean): { dice: number[]; sides: number; total: number } {
  const e = parseDice(expr);
  const count = critical ? e.count * 2 : e.count;
  const dice = rollDice(count, e.sides);
  const total = Math.max(1, dice.reduce((a, b) => a + b, 0) + e.bonus + mod);
  return { dice, sides: e.sides, total };
}

export interface EnemyTurnResult {
  combat: CombatState;
  damage: number;
  healed: number;
  roll: D20Roll;
  attackTotal: number;
  hit: boolean;
  critical: boolean;
  attack: EnemyAttack;
  damageDice: number[];
  damageSides: number;
  lines: string[];
  condition?: string;
}

/** The enemy acts on a predictable, configurable pattern. */
export function enemyTurn(state: GameState, combat: CombatState, enemy: EnemyDef, defs: Defs): EnemyTurnResult {
  const c: CombatState = JSON.parse(JSON.stringify(combat));
  const attack = nextEnemyAttack(enemy, c);
  const mode: RollMode = resolveMode(0, c.enemyDisadvantage ? 1 : 0);
  const roll = rollD20(mode);
  const ac = playerAC(state, c, defs);
  const attackTotal = roll.natural + attack.bonus;
  const critical = roll.natural === 20;
  const hit = roll.natural !== 1 && (critical || attackTotal >= ac);
  const lines: string[] = [];
  let damage = 0, healed = 0, damageDice: number[] = [], damageSides = 0;
  lines.push(`${enemy.name} uses ${attack.name}: ${roll.dice.join(' / ')}${mode !== 'normal' ? ` (${mode})` : ''} + ${attack.bonus} = ${attackTotal} vs your AC ${ac}.`);
  if (hit) {
    const d = rollDamage(attack.damage, 0, critical);
    damageDice = d.dice; damageSides = d.sides;
    damage = c.defending ? Math.floor(d.total / 2) : d.total;
    lines.push(`${critical ? 'Critical! ' : ''}${attack.text} You take ${damage} damage${c.defending ? ' (halved by your guard)' : ''}.`);
    if (attack.heals) {
      healed = Math.min(enemy.hp - c.enemyHp, damage);
      c.enemyHp += healed;
      if (healed > 0) lines.push(`${enemy.name} drinks the stolen time and recovers ${healed} HP.`);
    }
  } else {
    lines.push(`It misses.`);
  }
  // round bookkeeping
  c.enemyDisadvantage = false;
  c.defending = false;
  if (c.playerWard) { c.playerWard.rounds -= 1; if (c.playerWard.rounds <= 0) c.playerWard = null; }
  if (c.acPenaltyRounds > 0) c.acPenaltyRounds -= 1;
  for (const k of Object.keys(c.cooldowns)) c.cooldowns[k] = Math.max(0, c.cooldowns[k] - 1);
  c.patternIndex += 1;
  c.round += 1;
  const nxt = nextEnemyAttack(enemy, c);
  if (nxt.telegraph) lines.push(`⚠ ${nxt.telegraph}`);
  c.log.push(...lines);
  return { combat: c, damage, healed, roll, attackTotal, hit, critical, attack, damageDice, damageSides, lines, condition: hit ? attack.condition : undefined };
}

export function damageEnemy(c: CombatState, amount: number): CombatState {
  return { ...c, enemyHp: Math.max(0, c.enemyHp - amount) };
}
