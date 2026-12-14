import { useGame } from '../src/stores/game';
import { CHARACTERS, ENEMIES } from '../src/content';
import { startCombat } from '../src/engine/combat';

describe('store: falling in combat fails forward', () => {
  it('first defeat returns to the checkpoint; second defeat moves the story on', () => {
    const st = useGame.getState();
    st.startAdventure(CHARACTERS[0]);
    useGame.getState().enterNode('c3_start');
    const lose = () => {
      useGame.getState().enterNode('c3_fight');
      useGame.getState().mutate((g) => ({ ...g, combat: startCombat(ENEMIES.ser_caddoc, 'c3_fight'), hp: 0 }));
      expect(useGame.getState().fallen).toBe(true);
      useGame.getState().acknowledgeFall();
    };
    lose();
    let g = useGame.getState().game!;
    expect(g.nodeId).toBe('c3_start');
    expect(g.hp).toBeGreaterThan(0);
    lose();
    g = useGame.getState().game!;
    expect(g.nodeId).toBe('c3_fight');
    expect(g.stage?.step).toBe('outcome');
    useGame.getState().continueOutcome();
    expect(useGame.getState().game!.nodeId).not.toBe('c3_start');
    // learning is kept, and a late combat timer cannot re-trigger the defeat
    useGame.getState().finishCombat('lose');
    expect(useGame.getState().fallen).toBe(false);
  });
});
