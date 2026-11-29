import { useLoader } from '@react-three/fiber';
import { useCallback, useEffect, useMemo } from 'react';
import { Box3, Mesh, Vector3, type Material } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import shipModelUrl from '@/components/SpaceShip/model/spaceship.glb?url';

class HullMaterials {
  private readonly items: Material[] = [];

  add(material: Material) {
    this.items.push(material);
  }

  dispose() {
    for (const material of this.items) {
      material.dispose();
    }
  }

  setOpacity(opacity: number) {
    for (const material of this.items) {
      material.opacity = opacity;
    }
  }
}

/**
 * Loads the ship GLB model, centers it, and prepares its materials for fading.
 * Загружает GLB-модель корабля, центрирует её и готовит материалы к плавному исчезновению.
 *
 * Suspends while loading, so it must be rendered inside `<Suspense>`.
 * Materials are cloned because the loader caches the model: changing opacity
 * on the originals would affect every other use of the same file.
 * Во время загрузки приостанавливает рендер, поэтому должен находиться внутри `<Suspense>`.
 * Материалы копируются, потому что загрузчик кеширует модель: изменение прозрачности
 * у оригиналов затронуло бы все остальные места, где используется этот файл.
 *
 * @returns The prepared model and `setOpacity` to fade the whole hull at once.
 * Подготовленная модель и `setOpacity`, чтобы менять прозрачность всего корпуса сразу.
 */
export function useShipModel() {
  const gltf = useLoader(GLTFLoader, shipModelUrl);

  const prepared = useMemo(() => {
    const model = gltf.scene.clone();
    const center = new Box3().setFromObject(model).getCenter(new Vector3());
    const materials = new HullMaterials();

    model.position.sub(center);
    model.traverse((node) => {
      if (!(node instanceof Mesh)) {
        return;
      }

      node.renderOrder = 10;
      const source = Array.isArray(node.material) ? node.material : [node.material];
      const clones = source.map((material) => {
        const clone = material.clone();
        clone.transparent = true;
        clone.depthWrite = true;
        clone.opacity = 1;
        materials.add(clone);
        return clone;
      });

      node.material = Array.isArray(node.material) ? clones : clones[0];
    });

    return { model, materials };
  }, [gltf.scene]);

  useEffect(() => () => prepared.materials.dispose(), [prepared]);

  const setOpacity = useCallback(
    (opacity: number) => prepared.materials.setOpacity(opacity),
    [prepared],
  );

  return { model: prepared.model, setOpacity };
}
