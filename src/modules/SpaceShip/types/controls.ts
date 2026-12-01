import type { RefObject } from 'react';

/** Hull direction a held arrow maps to. / Направление корпуса, которому соответствует зажатая стрелка. */
export const HullKey = {
  Up: 'up',
  Down: 'down',
  Left: 'left',
  Right: 'right',
} as const;

export type HullKey = (typeof HullKey)[keyof typeof HullKey];

/** Keyboard codes that steer the hull. / Коды клавиш, которые управляют корпусом. */
export const HullKeyCode = {
  ArrowUp: 'ArrowUp',
  Up: 'Up',
  ArrowDown: 'ArrowDown',
  Down: 'Down',
  ArrowLeft: 'ArrowLeft',
  Left: 'Left',
  ArrowRight: 'ArrowRight',
  Right: 'Right',
} as const;

export type HullKeyCode = (typeof HullKeyCode)[keyof typeof HullKeyCode];

/** Shift keys that switch into free spin. / Клавиши Shift, которые включают свободную прокрутку. */
export const ShiftKey = {
  Shift: 'Shift',
  ShiftLeft: 'ShiftLeft',
  ShiftRight: 'ShiftRight',
} as const;

export type ShiftKey = (typeof ShiftKey)[keyof typeof ShiftKey];

/** Fields where arrow keys must keep typing. / Поля, в которых стрелки должны продолжать ввод. */
export const EditableTag = {
  Input: 'INPUT',
  TextArea: 'TEXTAREA',
  Select: 'SELECT',
} as const;

export type EditableTag = (typeof EditableTag)[keyof typeof EditableTag];

export type HeldControls = Record<HullKey, boolean>;

export type ShipControls = {
  held: RefObject<HeldControls>;
  shift: RefObject<boolean>;
};
