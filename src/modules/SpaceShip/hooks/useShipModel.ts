import { useLoader } from '@react-three/fiber';
import { useCallback, useEffect, useRef } from 'react';
import { Box3, Color, Mesh, Vector3, type Material, type Object3D } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import shipModelUrl from '@/modules/SpaceShip/model/spaceship.glb?url';

type HullMaterial = Material & {
  color?: Color;
  emissive?: Color;
  emissiveIntensity?: number;
};

type HullMaterialState = {
  material: HullMaterial;
  color: Color | null;
  emissive: Color | null;
  emissiveIntensity: number;
};

class HullMaterials {
  private readonly items: HullMaterialState[] = [];
  private readonly char = new Color(0.05, 0.012, 0.008);
  private readonly hot = new Color(1.2, 0.32, 0.04);
  private readonly white = new Color(1.65, 0.92, 0.48);
  private readonly glow = new Color();

  add(material: HullMaterial) {
    this.items.push({
      material,
      color: material.color ? material.color.clone() : null,
      emissive: material.emissive ? material.emissive.clone() : null,
      emissiveIntensity: material.emissiveIntensity ?? 0,
    });
  }

  dispose() {
    for (const item of this.items) {
      item.material.dispose();
    }
  }

  /**
   * Fades the hull and heats it. `heat` 0 restores the original colors.
   * Гасит корпус и раскаляет его. `heat` 0 возвращает исходные цвета.
   */
  setHull(opacity: number, heat: number) {
    this.glow.copy(this.hot).lerp(this.white, Math.min(1, heat * 1.35));

    for (const item of this.items) {
      const { material } = item;
      material.opacity = opacity;
      material.depthWrite = opacity > 0.45;

      if (item.color && material.color) {
        material.color.copy(item.color).lerp(this.char, heat);
      }

      if (item.emissive && material.emissive) {
        material.emissive.copy(item.emissive).lerp(this.glow, heat);
      }

      if (material.emissiveIntensity != null) {
        material.emissiveIntensity = item.emissiveIntensity + heat * 4.5;
      }
    }
  }
}

type PreparedShip = {
  model: Object3D;
  materials: HullMaterials;
};

function prepareShip(scene: Object3D): PreparedShip {
  const model = scene.clone();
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
 * StrictMode remounts once in development: cleanup must clear the prepared ship,
 * otherwise the remount reuses disposed materials and the hull stays invisible.
 * В development StrictMode один раз перемонтирует дерево: cleanup обязан сбросить
 * подготовленный корабль, иначе remount переиспользует disposed-материалы и корпус не виден.
 *
 * @returns The prepared model and `setHull` to fade and heat the whole hull at once.
 * Подготовленная модель и `setHull`, чтобы сразу менять прозрачность и нагрев всего корпуса.
 */
export function useShipModel() {
  const gltf = useLoader(GLTFLoader, shipModelUrl);
  const preparedRef = useRef<PreparedShip | null>(null);

  if (preparedRef.current == null) {
    preparedRef.current = prepareShip(gltf.scene);
  }

  useEffect(() => {
    return () => {
      preparedRef.current?.materials.dispose();
      preparedRef.current = null;
    };
  }, [gltf.scene]);

  const prepared = preparedRef.current;

  const setHull = useCallback((opacity: number, heat: number) => {
    preparedRef.current?.materials.setHull(opacity, heat);
  }, []);

  return { model: prepared.model, setHull };
}
