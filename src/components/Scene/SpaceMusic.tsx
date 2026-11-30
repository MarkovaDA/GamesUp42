import { useEffect, useRef } from 'react';
import artificialDevilUrl from '@/assets/audio/artificial-devil.ogg';

const spaceMusicVolume = 0.1;

/**
 * Looping rock piece. Starts when the flight begins, after the cover.
 * Artificial Devil by Ragnar Random, CC0: https://opengameart.org/content/rock-music-pack
 * Рок-композиция по кругу. Включается с начала полёта, после заставки.
 * Artificial Devil, Ragnar Random, CC0.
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

  return <audio ref={audioRef} src={artificialDevilUrl} loop preload="auto" />;
}
