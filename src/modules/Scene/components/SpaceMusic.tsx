import { useEffect, useRef } from 'react';
import untitledMetalUrl from '@/assets/audio/untitled-metal.ogg';

const spaceMusicVolume = 0.1;

/**
 * Looping rock piece. Starts when the flight begins, after the cover.
 * Untitled Metal Track by Kistol, CC0: https://opengameart.org/content/untitled-metal-track
 * Рок-композиция по кругу. Включается с начала полёта, после заставки.
 * Untitled Metal Track, Kistol, CC0.
 */
export function SpaceMusic({ playing }: { playing: boolean }) {
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;

    if (!audio || !playing) {
      return;
    }

    audio.volume = spaceMusicVolume;

    const start = () => {
      void audio.play().then(() => {
        window.removeEventListener('pointerdown', start);
        window.removeEventListener('keydown', start);
      }).catch(() => {
        // Browsers hold sound until the first click or key.
      });
    };

    start();
    window.addEventListener('pointerdown', start);
    window.addEventListener('keydown', start);

    return () => {
      audio.pause();
      window.removeEventListener('pointerdown', start);
      window.removeEventListener('keydown', start);
    };
  }, [playing]);

  return <audio ref={audioRef} src={untitledMetalUrl} loop preload="auto" />;
}
