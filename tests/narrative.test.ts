import { describe, it, expect, afterEach } from 'vitest';
import { DEFAULT_ADVENTURE, CHARACTERS, ITEMS } from '../src/content';
import { applyNarrativeLevel, localize, narrativeLevel, narrativeSlots, validateNarrative } from '../src/engine/narrative';
import { INTRO, HOWTO } from '../src/content/ui_text';
import { LEVELS } from '../src/engine/levels';
import { useGame } from '../src/stores/game';

const adv = DEFAULT_ADVENTURE;
const names = Object.values(adv.npcs).map((n) => n.name);
const firstNode = () => Object.values(adv.nodes)[0];

afterEach(() => applyNarrativeLevel('B1-B2'));

describe('CEFR narrative layer', () => {
  it('every narrative slot has an A1–A2 and a C1 version, no stale keys, no information drift', () => {
    const r = validateNarrative(names);
    // a readable report for the run log
    console.log(`NARRATIVE: ${r.total} slots · missing ${r.missing.length} · stale ${r.stale.length} · problems ${r.problems.length}`);
    expect(r.missing.map((m) => m.key)).toEqual([]);
    expect(r.stale).toEqual([]);
    expect(r.problems).toEqual([]);
    expect(r.total).toBeGreaterThan(1000);
  });

  it('reports how many slots actually differ from B1–B2 at each level', () => {
    const slots = narrativeSlots();
    const diff: Record<string, number> = {};
    for (const lv of ['A1-A2', 'C1'] as const) {
      applyNarrativeLevel(lv);
      diff[lv] = narrativeSlots().filter((s) => s.text !== s.base).length;
    }
    console.log(`DIFFERS FROM B1: A1–A2 ${diff['A1-A2']}/${slots.length} · C1 ${diff.C1}/${slots.length}`);
    expect(diff['A1-A2']).toBeGreaterThan(slots.length * 0.6);
  });

  it('switching level swaps scene text, choices, quests, NPC lines and items in place, and back', () => {
    const node = firstNode();
    const b1 = { text: [...node.text], choice: node.choices?.[0]?.label, quest: Object.values(adv.quests)[0].text, item: Object.values(ITEMS)[0].description, bio: CHARACTERS[0].biography };
    applyNarrativeLevel('A1-A2');
    expect(narrativeLevel()).toBe('A1-A2');
    expect(node.text.join(' ')).not.toBe(b1.text.join(' '));
    expect(Object.values(adv.quests)[0].text).not.toBe(b1.quest);
    applyNarrativeLevel('C1');
    expect(node.text.join(' ')).not.toBe(b1.text.join(' '));
    applyNarrativeLevel('B1-B2');
    expect(node.text).toEqual(b1.text);
    expect(node.choices?.[0]?.label).toBe(b1.choice);
    expect(Object.values(adv.quests)[0].text).toBe(b1.quest);
    expect(Object.values(ITEMS)[0].description).toBe(b1.item);
    expect(CHARACTERS[0].biography).toBe(b1.bio);
  });

  it('only text changes: ids, conditions, links, rewards and numbers stay identical', () => {
    const TEXT = new Set(['text', 'label', 'intent', 'lockedHint', 'message', 'title', 'journal', 'description', 'summary', 'hint', 'telegraph']);
    const strip = (_k: string, v: unknown) => (TEXT.has(_k) ? undefined : v);
    const shape = () => JSON.stringify(Object.values(adv.nodes).map((n) => ({ ...n, text: undefined, title: undefined })), strip);
    const before = shape();
    for (const lv of LEVELS) { applyNarrativeLevel(lv); expect(shape()).toBe(before); }
  });

  it('a level change during play leaves game state, quests and the save untouched', () => {
    const st = useGame.getState();
    st.startAdventure(CHARACTERS[0]);
    // the only permitted difference is the teacher-log line recording the change
    const snap = () => JSON.stringify({ ...useGame.getState().game, log: undefined, updatedAt: undefined });
    const g0 = snap();
    for (const lv of ['A1-A2', 'C1', 'B1-B2'] as const) {
      useGame.getState().setTeacher({ cefr: lv });
      applyNarrativeLevel(lv);
      expect(snap()).toBe(g0);
      expect(useGame.getState().game!.log.at(-1)?.kind).toBe('teacher');
    }
    useGame.getState().setTeacher({ cefr: 'B1-B2' });
  });

  it('copied text (log lines, outcome messages) is re-expressed at the current level', () => {
    const quest = Object.values(adv.quests)[0];
    const b1 = quest.text;
    applyNarrativeLevel('A1-A2');
    const a1 = quest.text;
    expect(localize(b1)).toBe(a1);
    expect(localize(`Quest updated: ${b1}`)).toBe(`Quest updated: ${a1}`);
    applyNarrativeLevel('C1');
    expect(localize(a1)).toBe(quest.text);
    applyNarrativeLevel('B1-B2');
    expect(localize(a1)).toBe(b1);
    expect(localize('Unrelated text stays as it is.')).toBe('Unrelated text stays as it is.');
  });

  it('glossary definitions and examples exist at every level', () => {
    const keys = Object.keys(adv.glossary);
    for (const lv of LEVELS) {
      applyNarrativeLevel(lv);
      for (const k of keys) expect(adv.glossary[k], `${k}@${lv}`).toBeTruthy();
      for (const k of Object.keys(adv.glossaryExamples ?? {})) expect(adv.glossaryExamples![k].toLowerCase(), `${k}@${lv}`).toContain(k.split(' ')[0].slice(0, 4));
    }
  });

  it('intro and how-to-play text exist at every level with the same facts', () => {
    const nums = (s: string) => (s.match(/\d+/g) ?? []).join(',');
    for (const lv of LEVELS) {
      expect(INTRO[lv].paras).toHaveLength(INTRO['B1-B2'].paras.length);
      expect(INTRO[lv].pillars).toHaveLength(4);
      expect(nums(INTRO[lv].paras.join(' '))).toBe(nums(INTRO['B1-B2'].paras.join(' ')));
      expect(HOWTO[lv].sections.map((s) => nums(s.p.join(' ')))).toEqual(HOWTO['B1-B2'].sections.map((s) => nums(s.p.join(' '))));
    }
  });
});
