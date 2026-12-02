import { useEffect, useRef, useState, type CSSProperties } from 'react';
import '@/modules/Scene/components/Cover.css';
import { CoverPhase } from '@/modules/Scene/types';

const coverHoldMs = 3000;
const coverOpenMs = 1200;
const coverFont = "700 16px 'Cinzel Decorative'";
const coverFontWaitMs = 4000;

const coverStyle = {
  '--cover-open-ms': `${coverOpenMs}ms`,
} as CSSProperties;

/**
 * Title cover: a black screen with Galaxy in a decorative face.
 * The word stays hidden until that face has loaded, then drops into place.
 * The screen splits and two curtains slide apart.
 * Заставка: чёрный экран и слово Galaxy декоративным шрифтом.
 * Надпись скрыта, пока шрифт не загрузился, затем падает на место.
 * Экран делится надвое и шторки разъезжаются.
 */
export function Cover({ onFinished }: { onFinished: () => void }) {
  const [phase, setPhase] = useState<CoverPhase>(CoverPhase.Hold);
  const [fontReady, setFontReady] = useState(false);
  const onFinishedRef = useRef(onFinished);
  onFinishedRef.current = onFinished;

  useEffect(() => {
    const fonts = document.fonts;

    if (!fonts) {
      setFontReady(true);
      return;
    }

    let cancelled = false;
    const reveal = () => {
      if (!cancelled) {
        setFontReady(true);
      }
    };
    const giveUp = window.setTimeout(reveal, coverFontWaitMs);
    const attempt = () => {
      void fonts.load(coverFont).then(() => {
        if (fonts.check(coverFont)) {
          reveal();
        }
      });
    };

    fonts.addEventListener('loadingdone', attempt);
    attempt();

    return () => {
      cancelled = true;
      window.clearTimeout(giveUp);
      fonts.removeEventListener('loadingdone', attempt);
    };
  }, []);

  useEffect(() => {
    if (!fontReady) {
      return;
    }

    const hold = window.setTimeout(() => setPhase(CoverPhase.Leaving), coverHoldMs);
    return () => window.clearTimeout(hold);
  }, [fontReady]);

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
        {fontReady ? <h1 className="cover-title">Galaxy</h1> : null}
      </div>
      <div className="cover-curtain cover-curtain-right" aria-hidden="true">
        {fontReady ? <span className="cover-title">Galaxy</span> : null}
      </div>
    </div>
  );
}
