import { useLoader } from '@react-three/fiber';
import { useMemo } from 'react';
import { SRGBColorSpace, TextureLoader, type ColorSpace } from 'three';

/**
 * Loads an image texture and marks its color space.
 * Color images default to sRGB, so they stay as painted in the file.
 * Загружает текстуру и помечает её цветовое пространство.
 * Цветные картинки по умолчанию sRGB, поэтому остаются как в файле.
 *
 * Suspends while the file loads, so the caller must sit inside `<Suspense>`.
 * Приостанавливает рендер, пока файл грузится, поэтому вызывается внутри `<Suspense>`.
 */
export function useTexture(url: string, colorSpace: ColorSpace = SRGBColorSpace) {
  const texture = useLoader(TextureLoader, url);

  return useMemo(() => {
    texture.colorSpace = colorSpace;
    return texture;
  }, [texture, colorSpace]);
}
