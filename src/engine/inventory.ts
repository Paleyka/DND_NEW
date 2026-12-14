import type { EquipSlot, GameState, ItemDef, Rarity } from '../types';
import type { Defs } from './checks';

/** Inventory rules (v2): capacity, stacking, slots, stash, trading. All functions are pure. */

export const BASE_CAPACITY = 10;
export type SlotKey = 'weapon' | 'armour' | 'accessory1' | 'accessory2' | 'backpack';
export const SLOT_KEYS: SlotKey[] = ['weapon', 'armour', 'accessory1', 'accessory2', 'backpack'];
export const SLOT_LABEL: Record<SlotKey, string> = { weapon: 'Weapon', armour: 'Armour', accessory1: 'Accessory', accessory2: 'Accessory', backpack: 'Backpack' };

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

export const stackOf = (it?: ItemDef) => it?.stack ?? (it?.consumable ? 9 : 1);
export const isQuest = (it?: ItemDef) => it?.category === 'quest' || it?.use.kind === 'quest';

export function capacity(s: GameState, defs: Defs): number {
  const bag = s.slots?.backpack ? defs.items[s.slots.backpack] : undefined;
  return BASE_CAPACITY + (bag?.use.kind === 'backpack' ? bag.use.slots : 0);
}

export function isEquipped(s: GameState, id: string): boolean {
  return Object.values(s.slots ?? {}).includes(id);
}

/** Slots used: quest items and worn gear are free; each started stack takes one slot. */
export function slotsUsed(s: GameState, defs: Defs): number {
  let n = 0;
  for (const [id, q] of Object.entries(s.inventory)) {
    const it = defs.items[id];
    if (!it || isQuest(it)) continue;
    const loose = q - (isEquipped(s, id) ? 1 : 0);
    if (loose > 0) n += Math.ceil(loose / stackOf(it));
  }
  return n;
}

/** How many of `id` can be added without exceeding capacity. */
export function roomFor(s: GameState, id: string, defs: Defs): number {
  const it = defs.items[id];
  if (!it) return 0;
  if (isQuest(it)) return Infinity;
  const stack = stackOf(it);
  const have = Math.max(0, (s.inventory[id] ?? 0) - (isEquipped(s, id) ? 1 : 0));
  const freeInStack = have > 0 && have % stack !== 0 ? stack - (have % stack) : 0;
  const freeSlots = Math.max(0, capacity(s, defs) - slotsUsed(s, defs));
  return freeInStack + freeSlots * stack;
}

/**
 * Adds items. Whatever does not fit goes to the stash — loot is never deleted.
 * Mutates `s` (call on a copy).
 */
export function addItem(s: GameState, id: string, qty: number, defs: Defs): { added: number; stashed: number } {
  const fit = Math.min(qty, roomFor(s, id, defs));
  if (fit > 0) s.inventory[id] = (s.inventory[id] ?? 0) + fit;
  const over = qty - fit;
  if (over > 0) { s.stash ??= {}; s.stash[id] = (s.stash[id] ?? 0) + over; }
  return { added: fit, stashed: over };
}

export function removeItem(s: GameState, id: string, qty: number): number {
  const have = s.inventory[id] ?? 0;
  const take = Math.min(have, qty);
  if (take <= 0) return 0;
  if (have - take <= 0) {
    delete s.inventory[id];
    for (const k of SLOT_KEYS) if (s.slots?.[k] === id) delete s.slots[k];
    s.equipped = s.equipped.filter((e) => e !== id);
  } else s.inventory[id] = have - take;
  syncEquipped(s);
  return take;
}

export function syncEquipped(s: GameState) {
  s.equipped = Object.values(s.slots ?? {}).filter((x): x is string => !!x);
}

function slotFor(s: GameState, it: ItemDef, prefer?: SlotKey): SlotKey | undefined {
  if (!it.slot) return undefined;
  if (it.slot !== 'accessory') return it.slot;
  if (prefer === 'accessory1' || prefer === 'accessory2') return prefer;
  if (!s.slots.accessory1) return 'accessory1';
  if (!s.slots.accessory2) return 'accessory2';
  return 'accessory1';
}

function applyPassiveStats(s: GameState, it: ItemDef | undefined, sign: 1 | -1) {
  if (!it?.passives) return;
  if (it.passives.maxHp) { s.maxHp += sign * it.passives.maxHp; s.hp = Math.max(1, Math.min(s.maxHp, s.hp + (sign > 0 ? it.passives.maxHp : 0))); }
  if (it.passives.maxMp) { s.maxMp += sign * it.passives.maxMp; s.mp = Math.max(0, Math.min(s.maxMp, s.mp + (sign > 0 ? it.passives.maxMp : 0))); }
}

export interface EquipResult { state: GameState; ok: boolean; message: string }

/** Equips into the right slot; the replaced item returns to the pack (or the stash if the pack is full). */
export function equip(state: GameState, id: string, defs: Defs, prefer?: SlotKey): EquipResult {
  const it = defs.items[id];
  if (!it?.slot || !(state.inventory[id] > 0)) return { state, ok: false, message: 'That cannot be equipped.' };
  if (isEquipped(state, id)) return { state, ok: false, message: `${it.name} is already equipped.` };
  const s = clone(state);
  s.slots ??= {};
  const slot = slotFor(s, it, prefer)!;
  const old = s.slots[slot];
  // a backpack can only be swapped if the smaller pack still holds everything
  if (slot === 'backpack') {
    const after = clone(s); after.slots.backpack = id; syncEquipped(after);
    if (slotsUsed(after, defs) > capacity(after, defs)) return { state, ok: false, message: 'Your things would not fit in that pack. Move some to the stash first.' };
  }
  if (old) applyPassiveStats(s, defs.items[old], -1);
  s.slots[slot] = id;
  applyPassiveStats(s, it, 1);
  syncEquipped(s);
  // the old item is still in inventory; if it no longer fits (rare), move it to the stash
  if (old && slotsUsed(s, defs) > capacity(s, defs)) { removeItem(s, old, 1); s.stash[old] = (s.stash[old] ?? 0) + 1; }
  return { state: s, ok: true, message: old ? `Equipped ${it.name} (replacing ${defs.items[old]?.name}).` : `Equipped ${it.name}.` };
}

export function unequip(state: GameState, slot: SlotKey, defs: Defs): EquipResult {
  const id = state.slots?.[slot];
  if (!id) return { state, ok: false, message: 'Nothing there.' };
  const s = clone(state);
  delete s.slots[slot];
  applyPassiveStats(s, defs.items[id], -1);
  syncEquipped(s);
  if (slot === 'backpack' && slotsUsed(s, defs) > capacity(s, defs)) return { state, ok: false, message: 'Without that pack your things will not fit. Move some to the stash first.' };
  if (slotsUsed(s, defs) > capacity(s, defs)) { removeItem(s, id, 1); s.stash[id] = (s.stash[id] ?? 0) + 1; return { state: s, ok: true, message: `${defs.items[id]?.name} went to your stash (pack full).` }; }
  return { state: s, ok: true, message: `Unequipped ${defs.items[id]?.name}.` };
}

export function toStash(state: GameState, id: string, qty: number, defs: Defs): EquipResult {
  const it = defs.items[id];
  if (isQuest(it)) return { state, ok: false, message: 'Quest items stay with you.' };
  const s = clone(state);
  const loose = (s.inventory[id] ?? 0) - (isEquipped(s, id) ? 1 : 0);
  const n = removeItem(s, id, Math.min(qty, Math.max(0, loose)));
  if (!n) return { state, ok: false, message: 'Unequip it first.' };
  s.stash[id] = (s.stash[id] ?? 0) + n;
  return { state: s, ok: true, message: `Moved ${it?.name} ×${n} to the stash.` };
}

export function fromStash(state: GameState, id: string, qty: number, defs: Defs): EquipResult {
  const have = state.stash?.[id] ?? 0;
  if (!have) return { state, ok: false, message: 'Not in the stash.' };
  const s = clone(state);
  const room = roomFor(s, id, defs);
  const n = Math.min(have, qty, room);
  if (n <= 0) return { state, ok: false, message: 'Your pack is full. Stash or use something first.' };
  s.inventory[id] = (s.inventory[id] ?? 0) + n;
  s.stash[id] = have - n;
  if (!s.stash[id]) delete s.stash[id];
  return { state: s, ok: true, message: `Took ${defs.items[id]?.name} ×${n}.` };
}

export const RARITY_ORDER: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
export const priceOf = (it: ItemDef) => it.value ?? [5, 15, 40, 90, 200][RARITY_ORDER.indexOf(it.rarity)];
export const sellPriceOf = (it: ItemDef) => Math.max(1, Math.floor(priceOf(it) / 2));

export function buy(state: GameState, id: string, price: number, defs: Defs): EquipResult {
  const it = defs.items[id];
  if (!it) return { state, ok: false, message: 'Unknown item.' };
  if (state.gold < price) return { state, ok: false, message: 'Not enough gold.' };
  if (roomFor(state, id, defs) < 1) return { state, ok: false, message: 'Your pack is full.' };
  const s = clone(state);
  s.gold -= price;
  addItem(s, id, 1, defs);
  return { state: s, ok: true, message: `Bought ${it.name} for ${price} gold.` };
}

export function sell(state: GameState, id: string, defs: Defs): EquipResult {
  const it = defs.items[id];
  if (!it || isQuest(it)) return { state, ok: false, message: 'That cannot be sold.' };
  const loose = (state.inventory[id] ?? 0) - (isEquipped(state, id) ? 1 : 0);
  if (loose <= 0) return { state, ok: false, message: 'Unequip it first.' };
  const s = clone(state);
  removeItem(s, id, 1);
  s.gold += sellPriceOf(it);
  return { state: s, ok: true, message: `Sold ${it.name} for ${sellPriceOf(it)} gold.` };
}

export interface RecipeLike { id: string; output: { id: string; qty?: number }; inputs: readonly { id: string; qty: number }[] }
export function canCraft(s: GameState, r: RecipeLike): boolean {
  return r.inputs.every((i) => (s.inventory[i.id] ?? 0) >= i.qty);
}
export function craft(state: GameState, r: RecipeLike, defs: Defs): EquipResult {
  if (!canCraft(state, r)) return { state, ok: false, message: 'You are missing materials.' };
  const s = clone(state);
  for (const i of r.inputs) removeItem(s, i.id, i.qty);
  const res = addItem(s, r.output.id, r.output.qty ?? 1, defs);
  return { state: s, ok: true, message: `Crafted ${defs.items[r.output.id]?.name}${res.stashed ? ' (sent to stash: pack full)' : ''}.` };
}

export type SortKey = 'rarity' | 'name' | 'category' | 'value';
export function sortItems(ids: string[], key: SortKey, defs: Defs): string[] {
  const d = (id: string) => defs.items[id];
  return [...ids].sort((a, b) => {
    const A = d(a), B = d(b);
    if (!A || !B) return 0;
    if (key === 'rarity') return RARITY_ORDER.indexOf(B.rarity) - RARITY_ORDER.indexOf(A.rarity) || A.name.localeCompare(B.name);
    if (key === 'value') return priceOf(B) - priceOf(A);
    if (key === 'category') return (A.category ?? '').localeCompare(B.category ?? '') || A.name.localeCompare(B.name);
    return A.name.localeCompare(B.name);
  });
}
