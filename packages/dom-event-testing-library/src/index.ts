/**
 * Copyright (c) Nicolas Gallagher.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { act } from 'react';

import type { EventPayload } from './createEvent';
import type {
  FocusEventPayload,
  KeyboardEventPayload,
  MouseEventPayload,
  PointerEventPayload
} from './domEvents';
import * as domEvents from './domEvents';
import * as domEventSequences from './domEventSequences';
import * as pointerStore from './pointerStore';

type Target = Node | Window | null | undefined;

function dispatch(target: Target, fn: (node: Node | Window) => void) {
  if (target == null) {
    throw new Error('dom-event-testing-library: target is null or undefined');
  }
  act(() => {
    fn(target);
  });
}

function blur(target: Target, payload?: FocusEventPayload) {
  dispatch(target, (node) => domEventSequences.blur(node, payload));
}

function click(target: Target, payload?: MouseEventPayload) {
  dispatch(target, (node) => node.dispatchEvent(domEvents.click(payload)));
}

function contextmenu(target: Target, payload?: PointerEventPayload) {
  dispatch(target, (node) => domEventSequences.contextmenu(node, payload));
}

// Dispatches the complete sequence of focus-related events
function focus(target: Target, payload?: FocusEventPayload) {
  dispatch(target, (node) => domEventSequences.focus(node, payload));
}

function keydown(target: Target, payload?: KeyboardEventPayload) {
  dispatch(target, (node) => node.dispatchEvent(domEvents.keydown(payload)));
}

function keyup(target: Target, payload?: KeyboardEventPayload) {
  dispatch(target, (node) => node.dispatchEvent(domEvents.keyup(payload)));
}

/**
 * The pointer functions dispatch the sequence of PointerEvents, MouseEvents
 * and TouchEvents that browsers produce for the given pointer type.
 */

// Target no longer receives events for the pointer
function pointercancel(target: Target, payload?: PointerEventPayload) {
  dispatch(target, (node) => domEventSequences.pointercancel(node, payload));
}

function pointerdown(target: Target, payload?: PointerEventPayload) {
  dispatch(target, (node) => domEventSequences.pointerdown(node, payload));
}

// Moves while the pointer is down
function pointermove(target: Target, payload?: PointerEventPayload) {
  dispatch(target, (node) => domEventSequences.pointermove(node, payload));
}

// Dispatches enter and over events
function pointerover(target: Target, payload?: PointerEventPayload) {
  dispatch(target, (node) => domEventSequences.pointerover(node, payload));
}

// Dispatches out and leave events
function pointerout(target: Target, payload?: PointerEventPayload) {
  dispatch(target, (node) => domEventSequences.pointerout(node, payload));
}

function pointerup(target: Target, payload?: PointerEventPayload) {
  dispatch(target, (node) => domEventSequences.pointerup(node, payload));
}

function press(target: Target, payload?: PointerEventPayload) {
  dispatch(target, (node) => domEventSequences.pointerdown(node, payload));
  dispatch(target, (node) => domEventSequences.pointerup(node, payload));
}

function scroll(target: Target, payload?: EventPayload) {
  dispatch(target, (node) => node.dispatchEvent(domEvents.scroll(payload)));
}

function select(target: Target, payload?: EventPayload) {
  dispatch(target, (node) => node.dispatchEvent(domEvents.select(payload)));
}

// Browsers dispatch selectionchange on the document
function selectionchange(target: Target = document, payload?: EventPayload) {
  dispatch(target, (node) =>
    node.dispatchEvent(domEvents.selectionchange(payload))
  );
}

export const domEvent = {
  blur,
  click,
  contextmenu,
  focus,
  keydown,
  keyup,
  pointercancel,
  pointerdown,
  pointermove,
  pointerover,
  pointerout,
  pointerup,
  press,
  scroll,
  select,
  selectionchange
};

// Releases the pointers a test left down, e.g., after a failure or a partial gesture
export const releasePointers = pointerStore.clear;
