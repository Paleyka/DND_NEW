import React, { useEffect } from 'react';
import { useGame } from '../stores/game';
import { audio } from '../utils/audio';
import { TitleScreen, IntroScreen, CharacterSelect, HowToPlay, SettingsScreen, Compendium, EndingScreen } from './Screens';
import { ReportScreen, ArchiveScreen } from './Reports';
import { TeacherScreen } from './Teacher';
import { GameScreen, Toasts } from './GameScreen';
import { applyNarrativeLevel } from '../engine/narrative';
import { DiceRoller, ProbabilityCalculator } from '../components/dice/DiceRoller';
import { AchievementsScreen, AchievementToast } from '../components/achievements/Achievements';
import { LexiconBook, SelectionMenu, useLexiconHotkey } from '../components/lexicon/Lexicon';

function DiceScreen() {
  const go = useGame((s) => s.go);
  const g = useGame((s) => s.game);
  return (
    <main className="page-screen"><div className="wide-col">
      <h1>Dice & probability</h1>
      <DiceRoller />
      <ProbabilityCalculator />
      <button className="btn primary" onClick={() => go(g && !g.ending ? 'game' : 'title')}>Back</button>
    </div></main>
  );
}

export function App() {
  const screen = useGame((s) => s.screen);
  const settings = useGame((s) => s.settings);
  const game = useGame((s) => s.game);
  // One selector drives both layers: challenges (read per challenge) and narrative text (swapped here, before any child renders).
  const cefr = useGame((s) => s.teacher.cefr);
  applyNarrativeLevel(cefr);
  useLexiconHotkey();

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.text = settings.textSize;
    root.classList.toggle('reduce-motion', settings.reducedMotion);
    audio.apply(settings);
  }, [settings]);

  useEffect(() => { window.scrollTo?.(0, 0); }, [screen]);

  useEffect(() => {
    const unlock = () => { audio.ensure(); audio.apply(useGame.getState().settings); audio.startMusic(); audio.resumeMusic(); audio.preloadSfx(); };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => { window.removeEventListener('pointerdown', unlock); window.removeEventListener('keydown', unlock); };
  }, []);

  if (screen === 'game' && !game) return <><TitleScreen /><Toasts /><AchievementToast /><LexiconBook /></>;
  const view = (() => {
    switch (screen) {
      case 'title': return <TitleScreen />;
      case 'intro': return <IntroScreen />;
      case 'select': return <CharacterSelect />;
      case 'howto': return <HowToPlay />;
      case 'settings': return <SettingsScreen />;
      case 'compendium': return <Compendium />;
      case 'ending': return game?.ending ? <EndingScreen /> : <TitleScreen />;
      case 'report': return <ReportScreen />;
      case 'archive': return <ArchiveScreen />;
      case 'teacher': return <TeacherScreen />;
      case 'dice': return <DiceScreen />;
      case 'achievements': return <AchievementsScreen />;
      case 'game': return <GameScreen />;
    }
  })();
  return <><a className="sr-only skip" href="#main">Skip to the story</a>{view}<SelectionMenu /><LexiconBook /><Toasts /><AchievementToast /></>;
}
