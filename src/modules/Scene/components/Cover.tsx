import { useEffect, useRef, useState, type CSSProperties } from 'react';
import '@/modules/Scene/components/Cover.css';
import { CoverPhase } from '@/modules/Scene/types';

const coverHoldMs = 3000;
const coverOpenMs = 1200;

const coverStyle = {
  '--cover-open-ms': `${coverOpenMs}ms`,
} as CSSProperties;

/**
 * Title cover: a black screen with Galaxy in a decorative face.
 * The word drops into place, then the screen splits and two curtains slide apart.
 * Заставка: чёрный экран и слово Galaxy декоративным шрифтом.
 * Слово падает на место, затем экран делится надвое и шторки разъезжаются.
 */
export function Cover({ onFinished }: { onFinished: () => void }) {
  const [phase, setPhase] = useState<CoverPhase>(CoverPhase.Hold);
  const onFinishedRef = useRef(onFinished);
  onFinishedRef.current = onFinished;

  useEffect(() => {
    const hold = window.setTimeout(() => setPhase(CoverPhase.Leaving), coverHoldMs);
    return () => window.clearTimeout(hold);
  }, []);

  useEffect(() => {
    if (phase !== CoverPhase.Leaving) {
      return;
    }

    const opening = window.setTimeout(() => {
      setPhase(CoverPhase.Gone);
      onFinishedRef.current();
    }, coverOpenMs);
    return () => window.clearTimeout(opening);
  }, [phase]);

  if (phase === CoverPhase.Gone) {
    return null;
  }

  const open = phase === CoverPhase.Leaving;

  return (
    <div className={open ? 'cover cover-open' : 'cover'} style={coverStyle}>
      <div className="cover-curtain cover-curtain-left">
        <h1 className="cover-title">Galaxy</h1>
      </div>
      <div className="cover-curtain cover-curtain-right" aria-hidden="true">
        <span className="cover-title">Galaxy</span>
      </div>
    </div>
  );
}
