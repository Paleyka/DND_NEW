import React, { useEffect } from 'react';
import { useGame, nodeOf, adventureOf, breakdownFor, specFor, exerciseFor } from '../../stores/game';
import { evalCond, equippedIds, tierOf } from '../../engine/checks';
import { travelHours, hasRouteInsight } from '../../engine/world';
import { DEFS, ITEMS } from '../../content';
import { ABILITY_INFO, dcLabel } from '../../engine/abilities';
import { CONDITIONS, ENEMIES } from '../../content';
import { SceneArt } from '../art/SceneArt';
import { NpcPortrait, npcName } from '../art/Portrait';
import { RichText } from '../exercises/RichText';
import { localize } from '../../engine/narrative';
import { ExerciseView, Feedback } from '../exercises/ExerciseView';
import { Breakdown, ItemToggles, RollResult } from '../dice/CheckPanel';
import { CombatView } from '../combat/CombatView';
import { ChapterSummary } from './ChapterSummary';
import { DiceDuel, HubMap } from './Activities';
import { audio, bedForScene, speakLines, speechAvailable } from '../../utils/audio';

export function NodeView() {
  const g = useGame((s) => s.game)!;
  const st = useGame();
  const teacher = st.teacher;
  const adv = adventureOf(g);
  const node = nodeOf(g);
  const stage = g.stage ?? { nodeId: node.id, step: 'text' as const, usedItems: [] };
  const npc = node.speaker ? adv.npcs[node.speaker] : undefined;
  const loc = adv.locations.find((l) => l.id === node.location);
  const chapter = adv.chapters.find((c) => c.number === node.chapter);

  const stop = React.useRef<null | (() => void)>(null);
  const [reading, setReading] = React.useState(false);
  useEffect(() => {
    setReading(false);
    return () => { stop.current?.(); stop.current = null; };
  }, [node.id, stage.step, st.settings.muted, teacher.cefr]);
  function readScene() {
    if (reading) {
      stop.current?.();
      stop.current = null;
      setReading(false);
      return;
    }
    const paragraphs = node.text.filter(t => t.trim());
    if (!paragraphs.length) return;
    setReading(true);
    stop.current = speakLines(paragraphs.map(t => ({
      speaker: npc?.name ?? 'Narrator', voiceHint: npc?.voice,
      text: t.replace(/\[\[|\]\]/g, '')
    })), {
      rate: st.settings.speechRate, volume: st.settings.voice,
      onEnd: () => { stop.current = null; setReading(false); }
    });
  }

  const prevBed = React.useRef<string | null>(null);
  useEffect(() => {
    const bed = bedForScene(node.scene);
    const indoor = (b: string | null) => b === 'inn' || b === 'archive';
    if (prevBed.current !== null && indoor(bed) !== indoor(prevBed.current)) audio.play(indoor(bed) ? 'doorOpen' : 'doorClose') || audio.page();
    else audio.page();
    prevBed.current = bed;
    audio.setBed(bed);
  }, [node.id, node.scene]);
  useEffect(() => { document.getElementById('story-title')?.focus({ preventScroll: true }); }, [node.id]);

  const spec = specFor(node, stage.kind);
  const exId = exerciseFor(node, stage.kind ?? 'check');
  const previous = exId ? g.completedExercises[exId] : undefined;
  const present = (node.present ?? []).filter((id) => id !== node.speaker && adv.npcs[id]).map((id) => adv.npcs[id]);
  const worn = equippedIds(g);
  const canDice = worn.includes('dice_of_the_trickster') && !g.itemUsage[`dice_of_the_trickster:ch${g.chapter}`];

  return (
    <article className="story" aria-labelledby="story-title">
      <SceneArt scene={node.scene} className="story-art" label={`${loc?.name ?? ''}: ${node.title}`} />
      <div className="story-body">
        <p className="story-loc">{chapter && <>Chapter {['I', 'II', 'III', 'IV', 'V'][chapter.number - 1]} · </>}{loc?.name}{node.side && <span className="badge">Side trip</span>}</p>
        <h1 id="story-title" tabIndex={-1}>{node.title}</h1>
        {stage.step === 'text' && speechAvailable() && node.text.length > 0 &&
          <button className="btn small" disabled={st.settings.muted || !st.settings.voice}
            onClick={readScene}>{reading ? 'Stop reading' : 'Listen to scene'}</button>}
        {npc ? (
          <div className="dialogue">
            <NpcPortrait npc={npc} g={g} size={112} />
            <div>
              <p className="speaker">{npcName(npc, g)} {npcName(npc, g) === npc.name && <span className="muted">· {npc.title}</span>}</p>
              {node.text.map((p, i) => <p key={i}><RichText text={p} /></p>)}
            </div>
          </div>
        ) : node.text.map((p, i) => <p key={i} className="prose"><RichText text={p} /></p>)}

        {present.length > 0 && (
          <ul className="present" aria-label="Also here">
            {present.map((n) => <li key={n.id}><NpcPortrait npc={n} g={g} size={56} /><span className="small">{npcName(n, g)}</span></li>)}
          </ul>
        )}
        {stage.step === 'text' && <TextActions />}

        {(stage.step === 'exercise' || stage.step === 'recovery') && stage.exerciseId && (
          <div className="stage-box">
            {stage.step === 'recovery' && <p className="notice">Recovery challenge — one short task. You will not be asked to do more than one in this encounter.</p>}
            <ExerciseView key={stage.exerciseId + stage.step} exerciseId={stage.exerciseId} onSubmit={st.submitExercise} />
          </div>
        )}
        {stage.step === 'feedback' && stage.result && <div className="stage-box"><Feedback r={stage.result} onContinue={st.afterFeedback} cta={spec ? 'See your chances' : 'Continue'} /></div>}
        {stage.step === 'recoveryDone' && stage.recoveryResult && <div className="stage-box"><Feedback r={stage.recoveryResult} onContinue={st.afterFeedback} /></div>}

        {stage.step === 'preview' && spec && (
          <div className="stage-box check-box">
            <h3>{spec.label ?? `${ABILITY_INFO[spec.ability].name} ${stage.kind === 'save' ? 'saving throw' : 'check'}`}</h3>
            {spec.hidden ? <p className="muted">{spec.hiddenReason ?? 'Some things you cannot measure in advance.'}</p> : <Breakdown b={breakdownFor(g, teacher, node, stage)!} />}
            <ItemToggles g={g} ability={spec.ability} used={stage.usedItems} onToggle={st.toggleUseItem} />
            <button className="btn primary big" onClick={st.rollCheck}>Roll the d20</button>
          </div>
        )}
        {stage.step === 'rolled' && stage.check && (
          <div className="stage-box">
            <RollResult r={stage.check} canInspire={g.inspiration > 0} canWard={stage.kind === 'save' && spec?.ability === 'GRM' && (g.inventory.syntax_ward ?? 0) > 0}
              canScroll={stage.kind !== 'save' && (g.inventory.scroll_of_second_chances ?? 0) > 0} canDice={canDice}
              tier={node.tiers && stage.kind !== 'save' ? tierOf(stage.check) : undefined}
              onReroll={st.reroll} onAccept={st.acceptRoll} />
          </div>
        )}
        {stage.step === 'saveFailed' && node.save && (
          <div className="stage-box">
            {stage.messages?.map((m, i) => <p key={i} className="small">{localize(m)}</p>)}
            <p><b>The saving throw failed.</b> Choose how to face the consequence:</p>
            <div className="choices">
              {node.save.recovery && <button className="choice" onClick={st.takeRecovery}><b>Take the Recovery Challenge</b><span>One short task. Do well and you shake off the worst of it.</span></button>}
              {node.save.failCondition && <button className="choice" onClick={st.acceptCondition}><b>Accept the condition: {CONDITIONS[node.save.failCondition]?.name}</b><span>{CONDITIONS[node.save.failCondition]?.description}</span></button>}
            </div>
          </div>
        )}
        {stage.step === 'outcome' && (
          <div className="stage-box outcome">
            {stage.tier && stage.tier !== 'success' && stage.tier !== 'failure' && <p className={`tier tier-${stage.tier}`}>{{ critical: 'Critical success', partial: 'Partial success', complication: 'Complication' }[stage.tier]}</p>}
            {stage.messages?.map((m, i) => <p key={i} className="prose"><RichText text={localize(m)} /></p>)}
            <button className="btn primary" onClick={st.continueOutcome} autoFocus>Continue</button>
          </div>
        )}
        {stage.step === 'combat' && <div className="stage-box"><CombatView /></div>}
      </div>
    </article>
  );

  function TextActions() {
    if (node.chapterEnd) return <ChapterSummary chapter={node.chapter} onContinue={() => st.enterNode(node.next!)} />;
    const restBox = node.rest ? <RestBox /> : null;
    if (node.combat) {
      const e = ENEMIES[node.combat.enemy];
      return (
        <div className="stage-box">
          {restBox}
          <p className="small muted">{teacher.combatEnabled ? `Encounter: ${e.name} (AC ${e.ac}, ${e.hp} HP). Combat uses short English challenges for every action.` : 'Combat is turned off by your teacher: this encounter is resolved by a language challenge and one check.'}</p>
          <button className="btn primary" onClick={st.startCombatOrAlt}>{teacher.combatEnabled ? `Face ${e.name}` : 'Face the challenge'}</button>
        </div>
      );
    }
    if (node.activity) return <DiceDuel node={node} />;
    if (node.exercise) {
      return (
        <div className="stage-box">
          {restBox}
          {node.check && <p className="upcoming">Upcoming: <b>{ABILITY_INFO[node.check.ability].name}</b> check · DC {node.check.dc + teacher.dcOffset} ({dcLabel(node.check.dc + teacher.dcOffset)}). Your English answers set your language bonus before you roll.</p>}
          <div className="row gap wrap">
            <button className="btn primary" onClick={() => st.beginExercise('check')}>Begin the challenge</button>
            {previous && <button className="btn ghost" onClick={st.reusePrevious}>Use your earlier result ({Math.round(previous.accuracy * 100)}%)</button>}
          </div>
        </div>
      );
    }
    if (node.check) return <div className="stage-box">{restBox}<p className="upcoming">{ABILITY_INFO[node.check.ability].name} check · DC {node.check.dc + teacher.dcOffset}. No language task here — this one is your character’s own skill.</p><button className="btn primary" onClick={() => st.beginExercise('check')}>Make the check</button></div>;
    if (node.save) return <div className="stage-box">{restBox}<p className="upcoming">{ABILITY_INFO[node.save.ability].name} saving throw · DC {node.save.dc + teacher.dcOffset}</p><button className="btn primary" onClick={() => st.beginExercise('save')}>Face the danger</button></div>;
    const choices = (node.choices ?? []).filter((c) => evalCond(c.when, g) || c.showLocked);
    const shop = node.shop ? adv.shops?.[node.shop] : undefined;
    const insight = hasRouteInsight(g, DEFS);
    return (
      <div className="stage-box">
        {restBox}
        {(shop || node.craft) && (
          <div className="row gap wrap trade-row">
            {shop && <button className="btn" onClick={() => st.openPanel('shop')}>Trade with {adv.npcs[shop.npc] ? npcName(adv.npcs[shop.npc], g) : shop.name}{!evalCond(shop.open, g) ? ' (closed)' : ''}</button>}
            {node.craft && <button className="btn" onClick={() => st.openPanel('craft')}>Workbench — craft items</button>}
          </div>
        )}
        {node.hub && <HubMap node={node} onPick={(c) => st.choose(c)} />}
        {choices.length > 0 ? (
          <div className={`choices ${node.hub ? 'hub-list' : ''}`}>
            {choices.map((c) => {
              const costOk = !c.cost || ((c.cost.gold ?? 0) <= g.gold && (c.cost.mp ?? 0) <= g.mp && (c.cost.items ?? []).every((x) => (g.inventory[x.id] ?? 0) >= (x.qty ?? 1)));
              const ok = evalCond(c.when, g) && costOk;
              const r = c.route;
              const hidden = r?.hiddenNotes?.filter((h) => insight || evalCond(h.when, g)) ?? [];
              return (
                <button key={c.id} className={`choice ${r ? 'route' : ''}`} disabled={!ok} onClick={() => st.choose(c)}>
                  <b>{c.label}</b>
                  {c.intent && <span>{c.intent}</span>}
                  {r && (
                    <span className="route-info">
                      <em className="chip">⧗ {travelHours(g, r.hours, DEFS)} h</em>
                      <em className={`chip risk-${r.risk}`}>{r.risk} risk</em>
                      {r.notes.map((n, i) => <small key={i}>{n}</small>)}
                      {hidden.map((h, i) => <small key={`h${i}`} className="insight">✧ {h.text}</small>)}
                    </span>
                  )}
                  {c.cost && <em className="chip cost">Costs {[c.cost.gold ? `${c.cost.gold} gold` : '', c.cost.mp ? `${c.cost.mp} MP` : '', ...(c.cost.items ?? []).map((x) => `${ITEMS[x.id]?.name ?? x.id}${(x.qty ?? 1) > 1 ? ` ×${x.qty}` : ''}`)].filter(Boolean).join(', ')}</em>}
                  {c.ability && <em className="ab-chip">{ABILITY_INFO[c.ability].name}</em>}
                  {!ok && c.lockedHint && <em className="locked">{c.lockedHint}</em>}
                </button>
              );
            })}
          </div>
        ) : node.next ? <button className="btn primary" onClick={() => st.enterNode(node.next!)} autoFocus>Continue</button> : null}
      </div>
    );
  }

  function RestBox() {
    const rested = g.shortRests[node.id];
    const longDone = g.shortRests[`${node.id}:long`];
    const hasRations = (g.inventory.rations ?? 0) > 0;
    return (
      <div className="rest">
        <h3>{node.rest === 'long' ? 'A safe place to sleep' : 'A moment to rest'}</h3>
        {node.rest === 'long' && <button className="btn" disabled={longDone} onClick={st.doLongRest}>{longDone ? 'Rested' : 'Long rest — restore HP & MP, clear conditions, save'}</button>}
        {node.rest === 'short' && (
          <div className="row gap wrap">
            <button className="btn" disabled={rested} onClick={() => st.shortRest(false)}>{rested ? 'Rested' : 'Short rest (1d6 + level HP, +2 MP)'}</button>
            {!rested && <VocabReview onDone={(ok) => st.shortRest(ok)} />}
          </div>
        )}
        {hasRations && <button className="btn ghost" onClick={() => st.useItem('rations')}>Eat Traveller’s Rations (1d4 HP)</button>}
      </div>
    );
  }
}

/** Optional 3-card vocabulary review during a short rest: +1 Prepared on the next check if all correct. */
function VocabReview({ onDone }: { onDone: (ok: boolean) => void }) {
  const g = useGame((s) => s.game)!;
  const adv = adventureOf(g);
  const seen = Object.values(g.completedExercises).flatMap((r) => adv.exercises[r.exerciseId]?.vocabulary ?? []);
  const words = [...new Set(seen)].filter((w) => adv.glossary[w]).slice(-3);
  const [open, setOpen] = React.useState(false);
  const [picks, setPicks] = React.useState<Record<string, string>>({});
  if (words.length < 3) return null;
  const all = Object.keys(adv.glossary);
  if (!open) return <button className="btn ghost" onClick={() => setOpen(true)}>Short rest + vocabulary review (optional)</button>;
  const options = (w: string) => { const others = all.filter((x) => x !== w).slice(0, 2); return [w, ...others].sort(); };
  return (
    <div className="vocab-review">
      {words.map((w) => (
        <label key={w} className="field">“{adv.glossary[w]}”
          <select value={picks[w] ?? ''} onChange={(e) => setPicks({ ...picks, [w]: e.target.value })}>
            <option value="">— which word? —</option>{options(w).map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
      ))}
      <button className="btn" disabled={words.some((w) => !picks[w])} onClick={() => onDone(words.every((w) => picks[w] === w))}>Finish review and rest</button>
    </div>
  );
}
