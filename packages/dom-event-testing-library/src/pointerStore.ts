/**
 * Copyright (c) Nicolas Gallagher.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

/**
 * Pointer state.
 *
 * Keeps track of the active touches, so they can be reflected in touch events,
 * and of the press of each mouse pointer that is down.
 */

export type TouchData = {
  clientX: number;
  clientY: number;
  force: number;
  identifier: number | undefined;
  pageX: number;
  pageY: number;
  radiusX: number;
  radiusY: number;
  rotationAngle: number;
  target: Node | Window;
  screenX: number;
  screenY: number;
};

let isGesture = false;

const activeTouches = new Map<
  Node | Window,
  Map<number | undefined, TouchData>
>();

export function addTouch(touch: TouchData) {
  const identifier = touch.identifier;
  const target = touch.target;
  let targetTouches = activeTouches.get(target);
  if (targetTouches == null) {
    targetTouches = new Map();
    activeTouches.set(target, targetTouches);
  }
  if (targetTouches.has(identifier)) {
    throw new Error(
      `Touch with identifier ${identifier} already exists on this target. Did not record touch start.`
    );
  }
  targetTouches.set(identifier, touch);
  isGesture = getTouches().length > 1;
}

export function updateTouch(touch: TouchData) {
  const identifier = touch.identifier;
  const target = touch.target;
  const targetTouches = activeTouches.get(target);
  if (targetTouches == null || !targetTouches.has(identifier)) {
    throw new Error(
      `Touch with identifier ${identifier} does not exist on this target. Cannot record touch move without a touch start on the same target.`
    );
  }
  targetTouches.set(identifier, touch);
  isGesture = true;
}

// Marks the current touch gesture, e.g., after a long-press opens a context menu
export function markGesture() {
  isGesture = true;
}

export function removeTouch(touch: TouchData) {
  const identifier = touch.identifier;
  const target = touch.target;
  const targetTouches = activeTouches.get(target);
  if (targetTouches == null || !targetTouches.has(identifier)) {
    throw new Error(
      `Touch with identifier ${identifier} does not exist on this target. Cannot record touch end without a touch start on the same target.`
    );
  }
  targetTouches.delete(identifier);
  if (targetTouches.size === 0) {
    activeTouches.delete(target);
  }
  return isGesture;
}

export function getTouches() {
  const touches: TouchData[] = [];
  activeTouches.forEach((_, target) => {
    touches.push(...getTargetTouches(target));
  });
  return touches;
}

export function getTargetTouches(target: Node | Window) {
  const targetTouches = activeTouches.get(target);
  if (targetTouches != null) {
    return Array.from(targetTouches.values());
  }
  return [];
}

export type MousePress = {
  button: number;
  // The press opened a context menu, so its pointerup dispatches no click
  contextMenu: boolean;
};

// Press of each mouse pointer that is down, read by pointerup
const mousePresses = new Map<number, MousePress>();

export function setMousePress(pointerId: number, press: MousePress) {
  mousePresses.set(pointerId, press);
}

export function takeMousePress(pointerId: number) {
  const press = mousePresses.get(pointerId);
  mousePresses.delete(pointerId);
  return press;
}

export function clear() {
  activeTouches.clear();
  mousePresses.clear();
}
