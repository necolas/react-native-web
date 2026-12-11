/**
 * Copyright (c) Nicolas Gallagher.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {
  buttonType,
  buttonsType,
  defaultBrowserChromeSize,
  defaultPointerId,
  defaultPointerSize
} from './constants';
import type { FocusEventPayload, PointerEventPayload } from './domEvents';
import * as domEvents from './domEvents';
import type { TouchData } from './pointerStore';
import * as pointerStore from './pointerStore';

/**
 * Converts a PointerEvent payload to a Touch
 */
function createTouch(target: Node | Window, payload: PointerEventPayload) {
  const {
    height = defaultPointerSize,
    pageX,
    pageY,
    pointerId = defaultPointerId,
    pressure = 1,
    twist = 0,
    width = defaultPointerSize,
    x = 0,
    y = 0
  } = payload;

  return {
    clientX: x,
    clientY: y,
    force: pressure,
    identifier: pointerId,
    pageX: pageX || x,
    pageY: pageY || y,
    radiusX: width / 2,
    radiusY: height / 2,
    rotationAngle: twist,
    target,
    screenX: x,
    screenY: y + defaultBrowserChromeSize
  };
}

/**
 * Converts a PointerEvent to a TouchEvent
 */
function createTouchEventPayload(
  target: Node | Window,
  touch: TouchData,
  payload: PointerEventPayload
) {
  const {
    altKey = false,
    ctrlKey = false,
    metaKey = false,
    preventDefault,
    shiftKey = false,
    timeStamp
  } = payload;

  return {
    altKey,
    changedTouches: [touch],
    ctrlKey,
    metaKey,
    preventDefault,
    shiftKey,
    targetTouches: pointerStore.getTargetTouches(target),
    timeStamp,
    touches: pointerStore.getTouches()
  };
}

/**
 * Pointer events sequences.
 *
 * Creates representative browser event sequences for high-level gestures based on pointers.
 * This allows unit tests to be written in terms of simple pointer interactions while testing
 * that the responses to those interactions account for the complex sequence of events that
 * browsers produce as a result.
 *
 * Every time a new pointer touches the surface a 'touchstart' event should be dispatched.
 * - 'changedTouches' contains the new touch.
 * - 'targetTouches' contains all the active pointers for the target.
 * - 'touches' contains all the active pointers on the surface.
 *
 * Every time an existing pointer moves a 'touchmove' event should be dispatched.
 * - 'changedTouches' contains the updated touch.
 *
 * Every time an existing pointer leaves the surface a 'touchend' event should be dispatched.
 * - 'changedTouches' contains the released touch.
 * - 'targetTouches' contains any of the remaining active pointers for the target.
 */

export function contextmenu(
  target: Node | Window,
  defaultPayload: PointerEventPayload = {}
) {
  const dispatch = (arg: Event) => target.dispatchEvent(arg);
  const { pointerType = 'mouse' } = defaultPayload;

  const {
    ctrlKey,
    // oxlint-disable-next-line no-unused-vars
    pointerType: _,
    ...restPayload
  } = defaultPayload;

  const payload = {
    pointerId: defaultPointerId,
    ...restPayload,
    button: buttonType.primary,
    buttons: buttonsType.primary,
    pointerType
  };

  const preventDefault = payload.preventDefault;

  if (pointerType !== 'mouse') {
    dispatch(domEvents.pointerdown(payload));
    const touch = createTouch(target, payload);
    pointerStore.addTouch(touch);
    const touchEventPayload = createTouchEventPayload(target, touch, payload);
    dispatch(domEvents.touchstart(touchEventPayload));
    dispatch(
      domEvents.mousemove({
        ...payload,
        button: buttonType.primary,
        buttons: buttonsType.none
      })
    );
    dispatch(
      domEvents.contextmenu({
        ...payload,
        button: buttonType.primary,
        buttons: buttonsType.none,
        preventDefault
      })
    );
    pointerStore.markGesture();
  } else if (ctrlKey === true) {
    const { button, buttons } = payload;
    pointerStore.setMousePress(payload.pointerId, {
      button,
      contextMenu: navigator.platform === 'MacIntel'
    });
    dispatch(domEvents.pointerdown({ ...payload, ctrlKey }));
    dispatch(domEvents.mousedown({ ...payload, ctrlKey }));
    if (navigator.platform === 'MacIntel') {
      dispatch(
        domEvents.contextmenu({ button, buttons, ctrlKey, preventDefault })
      );
    }
  } else {
    const button = buttonType.secondary;
    const buttons = buttonsType.secondary;
    pointerStore.setMousePress(payload.pointerId, {
      button,
      contextMenu: true
    });
    dispatch(domEvents.pointerdown({ ...payload, button, buttons }));
    dispatch(domEvents.mousedown({ ...payload, button, buttons }));
    dispatch(
      domEvents.contextmenu({ ...payload, button, buttons, preventDefault })
    );
  }
}

export function blur(target: Node | Window, payload: FocusEventPayload = {}) {
  // A window dispatches only blur, and an element then dispatches focusout
  target.dispatchEvent(domEvents.blur(payload));
  if (target instanceof Node) {
    target.dispatchEvent(domEvents.focusout(payload));
  }
}

export function focus(
  target: Node | Window,
  defaultPayload: FocusEventPayload = {}
) {
  const dispatch = (arg: Event) => target.dispatchEvent(arg);
  const { relatedTarget, ...payload } = defaultPayload;
  const blurPayload = { ...payload, relatedTarget: target };
  const focusPayload = { ...payload, relatedTarget };
  // Same order as browsers: blur and focusout on the element losing focus,
  // then focus and focusin on the element gaining it
  if (relatedTarget) {
    relatedTarget.dispatchEvent(domEvents.blur(blurPayload));
    relatedTarget.dispatchEvent(domEvents.focusout(blurPayload));
  }
  dispatch(domEvents.focus(focusPayload));
  dispatch(domEvents.focusin(focusPayload));
}

export function pointercancel(
  target: Node | Window,
  defaultPayload: PointerEventPayload = {}
) {
  const dispatch = (arg: Event) => target.dispatchEvent(arg);
  const { pointerType = 'mouse' } = defaultPayload;

  const payload = {
    pointerId: defaultPointerId,
    ...defaultPayload,
    pointerType
  };

  dispatch(domEvents.pointercancel(payload));

  if (pointerType === 'mouse') {
    pointerStore.takeMousePress(payload.pointerId);
    dispatch(domEvents.dragstart(payload));
  } else {
    const touch = createTouch(target, payload);
    pointerStore.removeTouch(touch);
    const touchEventPayload = createTouchEventPayload(target, touch, payload);
    dispatch(domEvents.touchcancel(touchEventPayload));
  }
}

export function pointerdown(
  target: Node | Window,
  defaultPayload: PointerEventPayload = {}
) {
  const dispatch = (arg: Event) => target.dispatchEvent(arg);
  const { pointerType = 'mouse' } = defaultPayload;

  const payload = {
    button: buttonType.primary,
    buttons: buttonsType.primary,
    pointerId: defaultPointerId,
    ...defaultPayload,
    pointerType
  };

  if (pointerType === 'mouse') {
    pointerStore.setMousePress(payload.pointerId, {
      button: payload.button,
      contextMenu: navigator.platform === 'MacIntel' && payload.ctrlKey === true
    });
    dispatch(domEvents.pointerover(payload));
    dispatch(domEvents.pointerenter(payload));
    dispatch(domEvents.mouseover(payload));
    dispatch(domEvents.mouseenter(payload));
    dispatch(domEvents.pointerdown(payload));
    dispatch(domEvents.mousedown(payload));
    focus(target);
  } else {
    dispatch(domEvents.pointerover(payload));
    dispatch(domEvents.pointerenter(payload));
    dispatch(domEvents.pointerdown(payload));

    const touch = createTouch(target, payload);
    pointerStore.addTouch(touch);
    const touchEventPayload = createTouchEventPayload(target, touch, payload);
    dispatch(domEvents.touchstart(touchEventPayload));
    dispatch(domEvents.gotpointercapture(payload));
  }
}

export function pointerover(
  target: Node | Window,
  defaultPayload: PointerEventPayload = {}
) {
  const dispatch = (arg: Event) => target.dispatchEvent(arg);
  const { pointerType = 'mouse' } = defaultPayload;

  const payload = {
    pointerId: defaultPointerId,
    ...defaultPayload,
    pointerType
  };

  if (pointerType === 'mouse') {
    // Pointer must move before it can dispatch "over"
    dispatch(domEvents.pointermove());
    dispatch(domEvents.pointerover(payload));
    dispatch(domEvents.pointerenter(payload));
    dispatch(domEvents.mousemove());
    dispatch(domEvents.mouseover(payload));
    dispatch(domEvents.mouseenter(payload));
  } else {
    dispatch(domEvents.pointerover(payload));
    dispatch(domEvents.pointerenter(payload));
  }
}

export function pointerout(
  target: Node | Window,
  defaultPayload: PointerEventPayload = {}
) {
  const dispatch = (arg: Event) => target.dispatchEvent(arg);
  const { pointerType = 'mouse' } = defaultPayload;

  const payload = {
    pointerId: defaultPointerId,
    ...defaultPayload,
    pointerType
  };

  // Leave events only fire when the pointer exits the subtree
  const leavesSubtree = !(target as Node).contains(
    payload.relatedTarget as Node | null
  );

  dispatch(domEvents.pointerout(payload));
  if (leavesSubtree) {
    dispatch(domEvents.pointerleave(payload));
  }

  if (pointerType === 'mouse') {
    dispatch(domEvents.mouseout(payload));
    if (leavesSubtree) {
      dispatch(domEvents.mouseleave(payload));
    }
  }
}

export function pointermove(
  target: Node | Window,
  defaultPayload: PointerEventPayload = {}
) {
  const dispatch = (arg: Event) => target.dispatchEvent(arg);
  const { pointerType = 'mouse' } = defaultPayload;

  const payload: PointerEventPayload = {
    button: buttonType.primary,
    buttons: buttonsType.primary,
    pointerId: defaultPointerId,
    ...defaultPayload,
    pointerType
  };

  if (pointerType === 'mouse') {
    dispatch(domEvents.pointermove({ pressure: 0.5, button: -1, ...payload }));
    dispatch(domEvents.mousemove(payload));
  } else {
    dispatch(
      domEvents.pointermove({
        pressure: 1,
        button: -1,
        ...payload
      })
    );

    const touch = createTouch(target, payload);
    pointerStore.updateTouch(touch);
    const touchEventPayload = createTouchEventPayload(target, touch, payload);
    dispatch(domEvents.touchmove(touchEventPayload));
  }
}

export function pointerup(
  target: Node | Window,
  defaultPayload: PointerEventPayload = {}
) {
  const dispatch = (arg: Event) => target.dispatchEvent(arg);
  const { pointerType = 'mouse', pointerId = defaultPointerId } =
    defaultPayload;

  const press =
    pointerType === 'mouse' ? pointerStore.takeMousePress(pointerId) : null;

  const payload = {
    button: press?.button ?? buttonType.primary,
    pointerId,
    ...defaultPayload,
    pointerType
  };

  const isPrimaryButton = payload.button === buttonType.primary;
  const isContextMenuAction =
    press?.contextMenu === true ||
    (navigator.platform === 'MacIntel' && payload.ctrlKey === true);

  if (pointerType === 'mouse') {
    dispatch(domEvents.pointerup(payload));
    dispatch(domEvents.mouseup(payload));
    if (isPrimaryButton && !isContextMenuAction) {
      dispatch(domEvents.click(payload));
    }
  } else {
    dispatch(domEvents.pointerup(payload));
    dispatch(domEvents.lostpointercapture(payload));
    dispatch(domEvents.pointerout(payload));
    dispatch(domEvents.pointerleave(payload));

    const touch = createTouch(target, payload);
    const isGesture = pointerStore.removeTouch(touch);
    const touchEventPayload = createTouchEventPayload(target, touch, payload);
    dispatch(domEvents.touchend(touchEventPayload));
    // emulated mouse events and click only follow a single touch with no 'touchmove'
    if (!isGesture) {
      dispatch(domEvents.mouseover(payload));
      dispatch(domEvents.mousemove(payload));
      dispatch(domEvents.mousedown(payload));
    }
    focus(target);
    if (!isGesture) {
      dispatch(domEvents.mouseup(payload));
    }
    if (!isGesture && isPrimaryButton && !isContextMenuAction) {
      dispatch(domEvents.click(payload));
    }
  }
}
