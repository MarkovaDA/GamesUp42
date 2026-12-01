import { useState } from 'react';
import '@/modules/SpaceShip/components/ControlHints.css';

/**
 * On-screen reminder of the ship controls, pinned to the top-left of the scene.
 * A side tab slides the panel in and out.
 * Подсказка по управлению кораблём в левом верхнем углу сцены.
 * Боковая закладка задвигает и выдвигает панель.
 *
 * DOM overlay. The scene places it outside the WebGL canvas.
 * DOM-оверлей. Сцена ставит его снаружи холста WebGL.
 */
export function ControlHints() {
  const [open, setOpen] = useState(true);

  return (
    <div className={open ? 'control-hints control-hints-open' : 'control-hints'}>
      <aside
        className="control-hints-panel"
        id="ship-controls"
        aria-label="Ship controls"
        aria-hidden={!open}
        inert={!open}
      >
        <p className="control-hints-title">Controls</p>
        <ul>
          <li>
            <span className="control-hints-keys">
              <kbd>↑</kbd>
            </span>
            <span>Accelerate</span>
          </li>
          <li>
            <span className="control-hints-keys">
              <kbd>←</kbd>
              <kbd>→</kbd>
            </span>
            <span>Turn the nose and aim at the sun</span>
          </li>
          <li>
            <span className="control-hints-keys">
              <kbd>Shift</kbd>
              <span className="control-hints-plus" aria-hidden="true">
                +
              </span>
              <kbd>↑</kbd>
              <kbd>↓</kbd>
              <kbd>←</kbd>
              <kbd>→</kbd>
            </span>
            <span>Spin the hull</span>
          </li>
        </ul>
      </aside>
      <button
        className="control-hints-tab"
        type="button"
        aria-expanded={open}
        aria-controls="ship-controls"
        onClick={() => setOpen((current) => !current)}
      >
        <span className="control-hints-chevron" aria-hidden="true">
          {open ? '‹' : '›'}
        </span>
        <span className="control-hints-tab-label">{open ? 'Hide' : 'Controls'}</span>
      </button>
    </div>
  );
}
