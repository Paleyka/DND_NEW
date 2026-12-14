import React, { useEffect, useRef, useState } from 'react';
import type { AudioLine } from '../../types';
import { useGame } from '../../stores/game';
import { audio, speakLines, speechAvailable } from '../../utils/audio';

/**
 * Listening player. Uses a real recording when `src` is supplied; otherwise
 * falls back to browser speech synthesis, clearly labelled as synthetic.
 * Replays are unlimited unless a teacher sets a limit; the accessibility
 * setting “unlimited replays” always overrides that limit.
 */
export function AudioPlayer({ title, lines, src, answered }: { title: string; lines: AudioLine[]; src?: string; answered: boolean }) {
  const settings = useGame((s) => s.settings);
  const teacher = useGame((s) => s.teacher);
  const hasEcho = useGame((s) => !!s.game && (s.game.slots?.accessory1 === 'echo_stone' || s.game.slots?.accessory2 === 'echo_stone'));
  const [plays, setPlays] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(settings.speechRate);
  const [srcFailed, setSrcFailed] = useState(false);
  const [showT, setShowT] = useState(false);
  const stopRef = useRef<() => void>(() => {});
  const el = useRef<HTMLAudioElement>(null);

  const limit = teacher.replayLimit > 0 && !settings.unlimitedReplays ? teacher.replayLimit + (hasEcho ? 1 : 0) : Infinity;
  const left = limit - plays;
  const useFile = !!src && !srcFailed;
  const transcriptAllowed = teacher.transcript === 'always' || (teacher.transcript === 'after' && answered);

  useEffect(() => () => { stopRef.current(); audio.setDuck(false); }, []);

  const play = () => {
    if (left <= 0 || playing) return;
    setPlays((p) => p + 1);
    setPlaying(true);
    audio.setDuck(true);
    const done = () => { setPlaying(false); setActive(null); audio.setDuck(false); };
    if (useFile && el.current) {
      el.current.playbackRate = rate; el.current.volume = settings.voice; el.current.currentTime = 0;
      el.current.onended = done;
      el.current.play().catch(() => { setSrcFailed(true); done(); });
      return;
    }
    stopRef.current = speakLines(lines, { rate, volume: settings.muted ? Math.min(0.9, settings.voice) : settings.voice, onLine: setActive, onEnd: done });
  };
  const stop = () => { stopRef.current(); el.current?.pause(); setPlaying(false); setActive(null); audio.setDuck(false); };

  return (
    <div className="audio-player">
      <div className="ap-head">
        <strong>{title}</strong>
        <span className={`badge ${useFile ? '' : 'warn'}`}>{useFile ? 'Recorded audio' : 'Synthetic voice (temporary placeholder)'}</span>
      </div>
      {useFile && <audio ref={el} src={src} preload="auto" onError={() => setSrcFailed(true)} />}
      {!useFile && !speechAvailable() && <p className="muted small">Speech is not available in this browser. Ask your teacher to read the lines aloud, or show the transcript.</p>}
      <div className="row gap wrap center">
        {!playing ? <button className="btn primary" onClick={play} disabled={left <= 0 || (!useFile && !speechAvailable())}>{plays ? 'Play again' : 'Play'}</button> : <button className="btn" onClick={stop}>Stop</button>}
        <label className="field inline">Speed
          <select value={rate} onChange={(e) => setRate(+e.target.value)}>
            {[0.7, 0.8, 0.9, 0.95, 1, 1.1].map((r) => <option key={r} value={r}>{r}×</option>)}
          </select>
        </label>
        <span className="muted small">{limit === Infinity ? `Played ${plays}×` : `${Math.max(0, left)} play${left === 1 ? '' : 's'} left${hasEcho ? ' (Echo Stone +1)' : ''}`}</span>
      </div>
      <ol className="speakers" aria-label="Speakers">
        {lines.map((l, i) => <li key={i} className={active === i ? 'speaking' : ''}><b>{l.speaker}</b>{transcriptAllowed && showT ? <span> — {l.text}</span> : <span className="muted"> {active === i ? 'speaking…' : ''}</span>}</li>)}
      </ol>
      {transcriptAllowed ? <button className="link" onClick={() => setShowT((s) => !s)}>{showT ? 'Hide transcript' : 'Show transcript'}</button>
        : <p className="muted small">{teacher.transcript === 'never' ? 'Transcript hidden by your teacher.' : 'The transcript appears after you answer.'}</p>}
    </div>
  );
}
