import { useGame } from '../../stores/game';
import { LEVELS, LEVEL_BLURB, LEVEL_LABEL } from '../../engine/levels';

/**
 * The English level selector: A1–A2 | B1–B2 | C1. Shown on the new-game screen, character selection,
 * settings and the Teacher panel. It changes the language of challenges only — never dice, DCs or enemies.
 */
export function LevelSelector({ compact, note = true }: { compact?: boolean; note?: boolean }) {
  const level = useGame((s) => s.teacher.cefr);
  const set = useGame((s) => s.setTeacher);
  const inGame = useGame((s) => !!s.game);
  return (
    <div className={`level-selector ${compact ? 'compact' : ''}`}>
      <div className="seg" role="radiogroup" aria-label="English level">
        {LEVELS.map((l) => (
          <button key={l} type="button" role="radio" aria-checked={level === l} className={`seg-btn ${level === l ? 'on' : ''}`} onClick={() => level !== l && set({ cefr: l })}>
            {LEVEL_LABEL[l]}
          </button>
        ))}
      </div>
      {note && <p className="small muted level-note">{LEVEL_BLURB[level]}{inGame ? ' Story text switches at once; challenges switch from the next one. Progress, quests and rewards are kept.' : ''} The level changes the English, not the dice.</p>}
    </div>
  );
}
