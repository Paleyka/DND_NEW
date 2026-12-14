import React, { useEffect, useRef, useState } from 'react';
import { useGame, adventureOf, type Panel } from '../stores/game';
import { NodeView } from '../components/adventure/NodeView';
import { CharacterPanel, WorldPanel, CharacterSheet, Spellbook, Bars } from '../components/character/CharacterPanels';
import { InventoryView, ShopView, CraftView, LootReveal } from '../components/character/Inventory';
import { PeopleView } from '../components/journal/Journal';
import { formatClock, phaseLabel, hoursUntil } from '../engine/world';
import { Journal } from '../components/journal/Journal';
import { WorldMap } from '../components/map/WorldMap';
import { DiceRoller, ProbabilityCalculator } from '../components/dice/DiceRoller';
import { localize } from '../engine/narrative';
import { LevelSelector } from '../components/ui/LevelSelector';
import { LexiconButton } from '../components/lexicon/Lexicon';

const PANEL_TITLES: Record<Exclude<Panel, null>, string> = {
  sheet: 'Character sheet', map: 'Map of Ashenmoor', journal: 'Journal', inventory: 'Inventory', spellbook: 'Spellbook', dice: 'Dice tray', shop: 'Trader', craft: 'Workbench', people: 'People you have met',
};

export function PanelModal() {
  const st = useGame();
  const p = st.panel;
  useEffect(() => {
    if (!p) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') st.openPanel(null); };
    window.addEventListener('keydown', k);
    document.getElementById('panel-title')?.focus();
    return () => window.removeEventListener('keydown', k);
  }, [p]);
  if (!p || !st.game) return null;
  return (
    <div className="modal-back" onClick={(e) => e.target === e.currentTarget && st.openPanel(null)}>
      <div className="modal drawer" role="dialog" aria-modal="true" aria-labelledby="panel-title">
        <header className="modal-head">
          <h2 id="panel-title" tabIndex={-1}>{PANEL_TITLES[p]}</h2>
          <button className="icon-btn close" aria-label="Close" onClick={() => st.openPanel(null)}>✕</button>
        </header>
        <div className="modal-body">
          {p === 'sheet' && <CharacterSheet />}
          {p === 'map' && <WorldMap />}
          {p === 'journal' && <Journal />}
          {p === 'inventory' && <InventoryView />}
          {p === 'spellbook' && <Spellbook />}
          {p === 'shop' && <ShopView />}
          {p === 'craft' && <CraftView />}
          {p === 'people' && <PeopleView />}
          {p === 'dice' && <><DiceRoller /><ProbabilityCalculator /></>}
        </div>
      </div>
    </div>
  );
}

function ChapterCard() {
  const st = useGame();
  const g = st.game!;
  const ch = adventureOf(g).chapters.find((c) => c.number === st.chapterCard);
  useEffect(() => {
    if (!ch) return;
    const t = setTimeout(st.dismissChapterCard, st.settings.reducedMotion ? 6000 : 4500);
    return () => clearTimeout(t);
  }, [ch?.number]);
  if (!ch) return null;
  return (
    <div className="chapter-card" role="dialog" aria-label={`Chapter ${ch.number}`} onClick={st.dismissChapterCard}>
      <p className="story-loc">Chapter {['I', 'II', 'III', 'IV', 'V'][ch.number - 1]}</p>
      <h2>{ch.title}</h2>
      <p>{ch.summary}</p>
      <button className="btn" onClick={st.dismissChapterCard} autoFocus>Begin</button>
    </div>
  );
}

function Fallen() {
  const st = useGame();
  if (!st.fallen) return null;
  return (
    <div className="modal-back" role="alertdialog" aria-modal="true" aria-labelledby="fall-t">
      <div className="modal small fallen">
        <h2 id="fall-t">You fall…</h2>
        <p>The world goes grey. When you open your eyes, friendly hands have carried you back to the last safe place. You have lost a little gold and some supplies, but everything you have learned stays with you.</p>
        <button className="btn primary" autoFocus onClick={st.acknowledgeFall}>Rise again</button>
      </div>
    </div>
  );
}

export function Toasts() {
  const toasts = useGame((s) => s.toasts);
  const dismiss = useGame((s) => s.dismissToast);
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => <button key={t.id} className={`toast ${t.tone}`} onClick={() => dismiss(t.id)}>{localize(t.text)}</button>)}
    </div>
  );
}

function Clock() {
  const g = useGame((s) => s.game)!;
  const adv = adventureOf(g);
  const left = adv.deadline ? hoursUntil(g.clock, adv.deadline.hour) : null;
  const urgent = left !== null && left <= 12;
  return (
    <div className={`clock-chip ph-${phaseLabel(g.clock).toLowerCase()} ${urgent ? 'urgent' : ''}`} title={adv.deadline ? `${adv.deadline.label}: ${left! > 0 ? `${left} hours left` : 'the hour has come'}` : undefined} aria-label={`World time ${formatClock(g.clock)}${left !== null ? `, ${Math.max(0, left)} hours until ${adv.deadline!.label}` : ''}`}>
      <span className="clock-t">{formatClock(g.clock)}</span>
      {left !== null && <span className="clock-left">{left > 0 ? `${left} h left` : 'now'}</span>}
    </div>
  );
}

type MobileTab = 'story' | 'character' | 'journal' | 'inventory' | 'map';

/** Side-panel layout survives reloads and new sessions. */
const PANELS_KEY = 'hollow-crown:panels';
function loadPanels(): { left: boolean; right: boolean } {
  try { const o = JSON.parse(globalThis.localStorage?.getItem(PANELS_KEY) ?? 'null'); if (o && typeof o === 'object') return { left: o.left !== false, right: o.right !== false }; } catch { /* default layout */ }
  return { left: true, right: true };
}
function savePanels(p: { left: boolean; right: boolean }) { try { globalThis.localStorage?.setItem(PANELS_KEY, JSON.stringify(p)); } catch { /* preference stays for this session */ } }

/** The strip a collapsed panel leaves behind: always visible, the whole strip opens the panel. */
function PanelRail({ side, label, onOpen }: { side: 'left' | 'right'; label: string; onOpen: () => void }) {
  return (
    <button className={`panel-rail ${side}`} onClick={onOpen} aria-expanded={false} aria-label={`Show ${label.toLowerCase()} panel`} title={`Show ${label.toLowerCase()} panel`}>
      <span className="rail-arrow" aria-hidden="true">{side === 'left' ? '›' : '‹'}</span>
      <span className="rail-label" aria-hidden="true">{label}</span>
    </button>
  );
}

export function GameScreen() {
  const st = useGame();
  const g = st.game;
  const [tab, setTab] = useState<MobileTab>('story');
  const [panels, setPanels] = useState(loadPanels);
  const leftOpen = panels.left, rightOpen = panels.right;
  const togglePanel = (side: 'left' | 'right') => setPanels((p) => { const n = { ...p, [side]: !p[side] }; savePanels(n); return n; });
  useEffect(() => { setTab('story'); }, [g?.nodeId]);
  // side columns stick right under the top bar, whose height changes when its menu wraps
  const gameRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = gameRef.current; const bar = root?.querySelector<HTMLElement>('.topbar');
    if (!root || !bar) return;
    const apply = () => root.style.setProperty('--topbar-h', `${Math.ceil(bar.getBoundingClientRect().height)}px`);
    apply();
    if (typeof ResizeObserver === 'undefined') { window.addEventListener('resize', apply); return () => window.removeEventListener('resize', apply); }
    const ro = new ResizeObserver(apply); ro.observe(bar);
    return () => ro.disconnect();
  }, [!!g]);
  if (!g) return null;
  const pendingN = g.pending.filter((p) => p.teacherScore === undefined).length;
  return (
    <div ref={gameRef} className={`game ${leftOpen ? '' : 'no-left'} ${rightOpen ? '' : 'no-right'}`}>
      <header className="topbar">
        <button className="brand" onClick={() => st.go('title')} title="Title screen">The Hollow Crown</button>
        <div className="top-bars"><Bars /></div>
        <Clock />
        <div className="top-level" title="English level: changes the story text now and challenges from the next one"><LevelSelector compact note={false} /></div>
        <nav className="top-actions" aria-label="Game menu">
          <LexiconButton compact />
          <button className="icon-btn" onClick={st.saveManual} title="Save">Save</button>
          <button className="icon-btn" onClick={() => st.openPanel('map')} title="Map">Map</button>
          <button className="icon-btn" onClick={() => st.openPanel('journal')} title="Journal">Journal</button>
          <button className="icon-btn" onClick={() => st.openPanel('inventory')} title="Inventory">Bag</button>
          <button className="icon-btn" onClick={() => st.openPanel('spellbook')} title="Spellbook">Spells</button>
          <button className="icon-btn" onClick={() => st.openPanel('dice')} title="Dice">Dice</button>
          <button className="icon-btn" onClick={() => st.go('achievements')} title="Achievements" aria-label="Achievements"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 4h10v4a5 5 0 01-10 0zM7 6H4a3 3 0 003 4M17 6h3a3 3 0 01-3 4M12 13v4M8 20h8M9 17h6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg></button>
          <button className="icon-btn" onClick={() => st.go('report')} title="Reports">Report</button>
          <button className="icon-btn" onClick={() => st.go('howto')} title="How to play">Rules</button>
          <button className="icon-btn" onClick={() => st.go('settings')} title="Settings">Settings</button>
          <button className="icon-btn" onClick={() => st.go('teacher')} title="Teacher panel">Teacher{pendingN ? ` (${pendingN})` : ''}</button>
        </nav>
      </header>
      <div className="layout">
        <div className={`col-left ${tab === 'character' ? 'm-show' : ''}`}>
          {leftOpen ? <button className="collapse" onClick={() => togglePanel('left')} aria-expanded aria-controls="panel-character" aria-label="Hide character panel" title="Hide character panel">‹</button>
            : <PanelRail side="left" label="Character" onOpen={() => togglePanel('left')} />}
          <div id="panel-character" className="side-body" key={String(leftOpen)}><CharacterPanel /></div>
        </div>
        <main className={`col-main ${tab === 'story' ? 'm-show' : ''}`} id="main">
          <NodeView />
        </main>
        <div className={`col-right ${tab === 'journal' ? 'm-show' : ''}`}>
          {rightOpen ? <button className="collapse" onClick={() => togglePanel('right')} aria-expanded aria-controls="panel-world" aria-label="Hide journal and map panel" title="Hide journal and map panel">›</button>
            : <PanelRail side="right" label="Journal & Map" onOpen={() => togglePanel('right')} />}
          <div id="panel-world" className="side-body" key={String(rightOpen)}><WorldPanel /></div>
        </div>
        <div className={`col-mobile ${tab === 'inventory' ? 'm-show' : ''}`}>{tab === 'inventory' && <section className="panel"><h2>Inventory</h2><InventoryView /></section>}</div>
        <div className={`col-mobile ${tab === 'map' ? 'm-show' : ''}`}>{tab === 'map' && <section className="panel"><h2>Map</h2><WorldMap /></section>}</div>
      </div>
      <nav className="mobile-tabs" aria-label="Sections">
        {([['story', 'Story'], ['character', 'Character'], ['journal', 'Journal'], ['inventory', 'Inventory'], ['map', 'Map']] as [MobileTab, string][]).map(([k, l]) => (
          <button key={k} className={tab === k ? 'on' : ''} aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>
        ))}
      </nav>
      <PanelModal />
      {st.chapterCard && <ChapterCard />}
      <Fallen />
      {!st.chapterCard && !st.fallen && <LootReveal />}
    </div>
  );
}
