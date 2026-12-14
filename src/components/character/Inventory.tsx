import React, { useMemo, useState } from 'react';
import type { ItemDef } from '../../types';
import { useGame, adventureOf, nodeOf } from '../../stores/game';
import { ITEMS, DEFS } from '../../content';
import { RECIPES } from '../../content/items';
import { capacity, slotsUsed, SLOT_KEYS, SLOT_LABEL, isQuest, priceOf, sellPriceOf, sortItems, roomFor, canCraft, type SortKey } from '../../engine/inventory';
import { evalCond } from '../../engine/checks';
import { canUseItem } from '../../engine/state';
import { LOOT_LABEL, LOOT_TABLES } from '../../engine/loot';
import { ItemArt } from '../art/ItemIcon';
import { MinigameView } from '../minigames/Minigames';
import { resolveLevel } from '../../engine/levels';
import { bus } from '../../engine/bus';

type Filter = 'all' | 'equipment' | 'consumable' | 'scroll' | 'material' | 'quest';
const FILTERS: [Filter, string][] = [['all', 'All'], ['equipment', 'Gear'], ['consumable', 'Potions'], ['scroll', 'Scrolls'], ['material', 'Materials'], ['quest', 'Quest']];
const matches = (it: ItemDef, f: Filter) => f === 'all' || (f === 'equipment' ? !!it.slot : f === 'consumable' ? it.category === 'consumable' : f === 'scroll' ? it.category === 'scroll' : f === 'material' ? it.category === 'material' : isQuest(it));

const USE_KINDS = new Set(['heal', 'mana', 'cure', 'condition', 'inspiration']);

export function InventoryView() {
  const g = useGame((s) => s.game)!;
  const st = useGame();
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<SortKey>('rarity');
  const [sel, setSel] = useState<string | null>(null);
  const node = nodeOf(g);
  const shopHere = !!node.shop;
  const cap = capacity(g, DEFS);
  const used = slotsUsed(g, DEFS);
  const ids = sortItems(Object.keys(g.inventory).filter((id) => ITEMS[id] && matches(ITEMS[id], filter)), sort, DEFS);
  const stash = Object.keys(g.stash ?? {}).filter((id) => ITEMS[id]);
  const it = sel ? ITEMS[sel] : undefined;
  const inStash = !!sel && !(g.inventory[sel] > 0) && (g.stash?.[sel] ?? 0) > 0;
  const equippedIn = sel ? SLOT_KEYS.find((k) => g.slots?.[k] === sel) : undefined;
  return (
    <div className="inventory v2">
      <section className="equip-slots" aria-label="Equipment">
        {SLOT_KEYS.map((k) => {
          const id = g.slots?.[k];
          const item = id ? ITEMS[id] : undefined;
          return (
            <button key={k} className={`slot ${item ? 'filled' : ''} ${sel === id && id ? 'sel' : ''}`} onClick={() => id && setSel(id)} aria-label={`${SLOT_LABEL[k]}: ${item?.name ?? 'empty'}`}>
              {item ? <ItemArt item={item} size={54} /> : <span className="slot-empty" aria-hidden="true">{SLOT_LABEL[k][0]}</span>}
              <span className="slot-label">{SLOT_LABEL[k]}</span>
            </button>
          );
        })}
      </section>
      <div className="cap-row">
        <span>Pack <b>{used}/{cap}</b> slots</span>
        <div className={`meter ${used >= cap ? 'full' : ''}`}><i style={{ width: `${Math.min(100, (used / cap) * 100)}%` }} /></div>
        <span>Gold <b>{g.gold}</b></span>
      </div>
      <p className="small muted">Worn gear and quest items do not use pack slots. Potions and scrolls stack. When the pack is full, new finds go to your stash — nothing is ever thrown away.</p>
      <div className="inv-tools">
        <div className="seg" role="tablist" aria-label="Filter">{FILTERS.map(([f, l]) => <button key={f} role="tab" aria-selected={filter === f} className={`btn tiny ${filter === f ? 'on' : ''}`} onClick={() => setFilter(f)}>{l}</button>)}</div>
        <label className="field inline">Sort <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}><option value="rarity">Rarity</option><option value="name">Name</option><option value="category">Type</option><option value="value">Value</option></select></label>
      </div>
      <div className="inv-main">
        <ul className="item-grid" aria-label="Items in your pack">
          {ids.length === 0 && <li className="muted small">Nothing here.</li>}
          {ids.map((id) => {
            const item = ITEMS[id];
            const worn = SLOT_KEYS.some((k) => g.slots?.[k] === id);
            return (
              <li key={id}><button className={`cell r-${item.rarity} ${sel === id ? 'sel' : ''}`} onClick={() => setSel(id)} aria-label={`${item.name}${g.inventory[id] > 1 ? `, ${g.inventory[id]}` : ''}${worn ? ', equipped' : ''}`}>
                <ItemArt item={item} size={56} />
                {g.inventory[id] > 1 && <span className="qty">{g.inventory[id]}</span>}
                {worn && <span className="worn" aria-hidden="true">E</span>}
              </button></li>
            );
          })}
        </ul>
        <aside className="item-detail" aria-live="polite">
          {it ? (
            <>
              <div className="row gap"><ItemArt item={it} size={84} /><div><h3>{it.name}</h3><p><span className={`rar ${it.rarity}`}>{it.rarity}</span> <span className="muted small">{it.category}{it.slot ? ` · ${it.slot}` : ''}</span></p></div></div>
              <p className="small"><b>{it.effectText}</b></p>
              <p className="small muted">{it.description}</p>
              {it.perChapter && <p className="small">{g.itemUsage[`${it.id}:ch${g.chapter}`] ? 'Used this chapter.' : 'Ready this chapter.'}</p>}
              <div className="row gap wrap">
                {inStash && <button className="btn small" onClick={() => st.unstashItem(it.id, 1)}>Take from stash</button>}
                {!inStash && USE_KINDS.has(it.use.kind) && <button className="btn small" disabled={!canUseItem(g, it).ok} title={canUseItem(g, it).reason} onClick={() => st.useItem(it.id)}>Use</button>}
                {!inStash && it.slot && !equippedIn && (it.slot === 'accessory'
                  ? <><button className="btn small" onClick={() => st.equip(it.id, 'accessory1')}>Equip (slot 1)</button><button className="btn small" onClick={() => st.equip(it.id, 'accessory2')}>Equip (slot 2)</button></>
                  : <button className="btn small" onClick={() => st.equip(it.id)}>Equip</button>)}
                {equippedIn && <button className="btn ghost small" onClick={() => st.unequip(equippedIn)}>Unequip</button>}
                {!inStash && !isQuest(it) && <button className="btn ghost small" onClick={() => st.stashItem(it.id, 1)}>Move to stash</button>}
                {!inStash && shopHere && !isQuest(it) && <button className="btn ghost small" onClick={() => st.sell(it.id)}>Sell ({sellPriceOf(it)} g)</button>}
              </div>
              {isQuest(it) && <p className="small muted">Quest items cannot be sold, dropped or lost.</p>}
            </>
          ) : <p className="muted small">Select an item to see what it does.</p>}
        </aside>
      </div>
      <details className="stash" open={stash.length > 0}>
        <summary>Stash ({stash.reduce((a, id) => a + (g.stash[id] ?? 0), 0)} items)</summary>
        {stash.length === 0 ? <p className="small muted">Empty. Items that do not fit in your pack are kept here — at the inn, with friends, or on a mule (the story does not say which).</p> : (
          <ul className="item-grid small">{stash.map((id) => (
            <li key={id}><button className={`cell r-${ITEMS[id].rarity} ${sel === id ? 'sel' : ''}`} onClick={() => setSel(id)} aria-label={`${ITEMS[id].name} in stash`}><ItemArt item={ITEMS[id]} size={44} />{g.stash[id] > 1 && <span className="qty">{g.stash[id]}</span>}</button></li>
          ))}</ul>
        )}
      </details>
      {(shopHere || node.craft) && <div className="row gap"><>{shopHere && <button className="btn" onClick={() => st.openPanel('shop')}>Open the shop</button>}</>{node.craft && <button className="btn" onClick={() => st.openPanel('craft')}>Use the workbench</button>}</div>}
    </div>
  );
}

export function ShopView() {
  const g = useGame((s) => s.game)!;
  const st = useGame();
  const adv = adventureOf(g);
  const shop = adv.shops?.[nodeOf(g).shop ?? ''];
  if (!shop) return <p className="muted">There is nobody to trade with here.</p>;
  const open = evalCond(shop.open, g);
  const npc = adv.npcs[shop.npc];
  const deals = (shop.discounts ?? []).filter((d) => evalCond(d.when, g));
  const pct = Math.min(50, deals.reduce((a, d) => a + d.pct, 0));
  const bought = (id: string) => g.appliedEffects.filter((k) => k.startsWith(`sold:${shop.id}:${id}:`)).length;
  return (
    <div className="shop">
      <p className="small">{npc?.name}: “{open ? 'Have a look. Prices are fair; arguments are extra.' : 'Sorry — I’m packing up.'}” · Your gold: <b>{g.gold}</b></p>
      {!open && <p className="notice">The shop is closed now.</p>}
      {open && deals.length > 0 && <p className="notice good">Discount: {deals.map((d) => `${d.label} (−${d.pct}%)`).join(', ')}</p>}
      <ul className="shop-list">
        {shop.stock.filter((s) => evalCond(s.when, g)).map((s) => {
          const it = ITEMS[s.item];
          if (!it) return null;
          const price = Math.max(1, Math.round((s.price ?? priceOf(it)) * (100 - pct) / 100));
          const left = (s.qty ?? 99) - bought(s.item);
          return (
            <li key={s.item} className={`r-${it.rarity}`}>
              <ItemArt item={it} size={48} />
              <div><b>{it.name}</b> <span className={`rar ${it.rarity}`}>{it.rarity}</span><p className="small">{it.effectText}</p></div>
              <button className="btn small" disabled={!open || left <= 0 || g.gold < price || roomFor(g, it.id, DEFS) < 1} onClick={() => st.buyFrom(shop.id, s.item, price)}>{left <= 0 ? 'Sold out' : `Buy · ${price} g`}</button>
            </li>
          );
        })}
      </ul>
      <p className="small muted">To sell, open your pack and choose an item: you get half its value. Quest items cannot be sold.</p>
    </div>
  );
}

/** Crafting: every recipe needs a short Word Building round at the workbench. */
export function CraftView() {
  const g = useGame((s) => s.game)!;
  const st = useGame();
  const adv = adventureOf(g);
  const [working, setWorking] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const level = useGame((s) => s.teacher.cefr);
  const rec = RECIPES.find((r) => r.id === working);
  const ex = useMemo(() => {
    const base = adv.exercises.mg_craft;
    // the level is fixed when the recipe is started, like any other challenge
    const wb = base ? resolveLevel(base, level).ex : undefined;
    if (!rec || !wb || wb.body.type !== 'wordbuild') return null;
    // a different slice of the machine for each recipe; `challenge` = number of words
    const start = (RECIPES.indexOf(rec) * 2) % wb.body.items.length;
    const items = Array.from({ length: rec.challenge }, (_, i) => wb.body.type === 'wordbuild' ? wb.body.items[(start + i) % wb.body.items.length] : null).filter(Boolean) as typeof wb.body.items;
    return { ...wb, id: `craft_${rec.id}`, title: 'Workbench', narrativeFrame: `${wb.narrativeFrame} ${rec.hint}`, body: { ...wb.body, items } };
  }, [rec?.id]);
  if (!nodeOf(g).craft) return <p className="muted">You need a workbench to craft.</p>;
  if (rec && ex) return (
    <div className="craft-run">
      <p><b>Crafting {ITEMS[rec.output.id]?.name}.</b> Build every word correctly to finish the item. (Practice only — this is not added to your language report.)</p>
      <MinigameView ex={ex} level={level} chapter={g.chapter} table={st.teacher.bonusTable} onSubmit={(r) => {
        // correctly built words count towards The Wordsmith (distinct words only)
        const at = Date.now();
        bus.emit(r.items.map((it, i) => ({ id: `wf:craft:${g.startedAt}:${at}:${i}`, type: 'WORD_FORMED' as const, at, playthrough: String(g.startedAt), level, correct: it.correct, key: it.expected?.toLowerCase().trim() })).filter((e) => e.correct && e.key));
        if (r.accuracy >= 0.99) { st.craft(rec.id); setMsg(`You crafted ${ITEMS[rec.output.id]?.name}.`); }
        else setMsg('The workbench jams — the materials are safe. Try again when you are ready.');
        setWorking(null);
      }} />
    </div>
  );
  return (
    <div className="craft">
      {msg && <p className="notice" role="status">{msg}</p>}
      <ul className="recipes">
        {RECIPES.map((r) => {
          const out = ITEMS[r.output.id];
          const ok = canCraft(g, r);
          return (
            <li key={r.id} className={ok ? 'ok' : 'missing'}>
              <ItemArt item={out} size={48} />
              <div><b>{out.name}{((r.output as { qty?: number }).qty ?? 1) > 1 ? ` ×${(r.output as { qty?: number }).qty}` : ''}</b><p className="small">{r.inputs.map((i) => `${ITEMS[i.id].name} ×${i.qty} (${g.inventory[i.id] ?? 0})`).join(' + ')}</p><p className="small muted">{r.challenge} word{r.challenge > 1 ? 's' : ''} to build · {r.hint}</p></div>
              <button className="btn small" disabled={!ok} onClick={() => { setMsg(''); setWorking(r.id); }}>Craft</button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Loot reveal: shows what was found, its rarity and the table it came from. */
export function LootReveal() {
  const loot = useGame((s) => s.lootReveal);
  const dismiss = useGame((s) => s.dismissLoot);
  const open = useGame((s) => s.openPanel);
  if (!loot?.length) return null;
  return (
    <div className="modal-back" role="dialog" aria-modal="true" aria-labelledby="loot-t">
      <div className="modal small loot">
        <h2 id="loot-t">You found something</h2>
        <ul className="loot-list">
          {loot.map((l, i) => {
            const it = l.item ? ITEMS[l.item] : undefined;
            const src = l.source as keyof typeof LOOT_TABLES;
            return (
              <li key={i} className={`r-${l.rarity} reveal`} style={{ animationDelay: `${i * 160}ms` }}>
                {it ? <ItemArt item={it} size={72} /> : <span className="gold-pile" aria-hidden="true">✦</span>}
                <div>
                  <b>{it ? it.name : `${l.gold} gold`}</b> <span className={`rar ${l.rarity}`}>{l.rarity}</span>
                  {it && <p className="small">{it.effectText}</p>}
                  <p className="small muted">{LOOT_LABEL[src]} · chance of {l.rarity}: {LOOT_TABLES[src][l.rarity as 'common']}%{l.stashed ? ' · pack full: sent to your stash' : ''}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="row gap"><button className="btn primary" autoFocus onClick={dismiss}>Take it</button><button className="btn ghost" onClick={() => { dismiss(); open('inventory'); }}>Open pack</button></div>
      </div>
    </div>
  );
}
