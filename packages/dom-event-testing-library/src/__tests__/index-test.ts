/**
 * Copyright (c) Nicolas Gallagher.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {
  afterEach,
  assert,
  beforeEach,
  describe,
  expect,
  test,
  vi
} from 'vitest';

import { defaultBrowserChromeSize } from '../constants';
import { domEvent } from '../index';

describe('dom-event-testing-library', () => {
  let node: HTMLDivElement;

  beforeEach(() => {
    node = document.createElement('div');
  });

  afterEach(() => {
    node = null as never;
  });

  function listen<K extends keyof HTMLElementEventMap>(type: K) {
    const listener = vi.fn<(e: HTMLElementEventMap[K]) => void>();
    node.addEventListener(type, listener);
    return listener;
  }

  /**
   * Simple events
   */

  describe('.blur()', () => {
    test('default', () => {
      const listener = listen('blur');
      domEvent.blur(node);
      expect(listener).toHaveBeenCalledOnce();
      const e = listener.mock.calls[0]?.[0];
      assert(e != null);
      expect(e.relatedTarget).toBeNull();
    });

    test('custom payload', () => {
      const relatedTarget = document.createElement('div');
      const listener = listen('blur');
      domEvent.blur(node, { relatedTarget });
      expect(listener).toHaveBeenCalledOnce();
      const e = listener.mock.calls[0]?.[0];
      assert(e != null);
      expect(e.relatedTarget).toBe(relatedTarget);
    });

    test('dispatches blur before focusout on an element', () => {
      const types: string[] = [];
      node.addEventListener('focusout', (e) => types.push(e.type));
      node.addEventListener('blur', (e) => types.push(e.type));
      domEvent.blur(node);
      expect(types).toEqual(['blur', 'focusout']);
    });

    test('dispatches only blur on a window', () => {
      const types: string[] = [];
      window.addEventListener('focusout', (e) => types.push(e.type));
      window.addEventListener('blur', (e) => types.push(e.type));
      domEvent.blur(window);
      expect(types).toEqual(['blur']);
    });
  });

  describe('.click()', () => {
    test('default', () => {
      const listener = listen('click');
      domEvent.click(node);
      expect(listener).toHaveBeenCalledOnce();
      const e = listener.mock.calls[0]?.[0];
      assert(e != null);
      expect(e.altKey).toEqual(false);
      expect(e.button).toEqual(0);
      expect(e.buttons).toEqual(0);
      expect(e.clientX).toEqual(0);
      expect(e.clientY).toEqual(0);
      expect(e.ctrlKey).toEqual(false);
      expect(e.detail).toEqual(1);
      expect(e.getModifierState).toBeTypeOf('function');
      expect(e.metaKey).toEqual(false);
      expect(e.movementX).toEqual(0);
      expect(e.movementY).toEqual(0);
      expect(e.offsetX).toEqual(0);
      expect(e.offsetY).toEqual(0);
      expect(e.pageX).toEqual(0);
      expect(e.pageY).toEqual(0);
      expect(e.preventDefault).toBeTypeOf('function');
      expect(e.screenX).toEqual(0);
      expect(e.screenY).toEqual(defaultBrowserChromeSize);
      expect(e.shiftKey).toEqual(false);
      expect(e.timeStamp).toBeTypeOf('number');
    });

    test('custom payload', () => {
      const listener = listen('click');
      domEvent.click(node, {
        altKey: true,
        button: 1,
        buttons: 4,
        x: 10,
        y: 20,
        ctrlKey: true,
        metaKey: true,
        movementX: 1,
        movementY: 2,
        offsetX: 5,
        offsetY: 5,
        pageX: 50,
        pageY: 50,
        shiftKey: true
      });
      expect(listener).toHaveBeenCalledOnce();
      const e = listener.mock.calls[0]?.[0];
      assert(e != null);
      expect(e.altKey).toEqual(true);
      expect(e.button).toEqual(1);
      expect(e.buttons).toEqual(4);
      expect(e.clientX).toEqual(10);
      expect(e.clientY).toEqual(20);
      expect(e.ctrlKey).toEqual(true);
      expect(e.metaKey).toEqual(true);
      expect(e.movementX).toEqual(1);
      expect(e.movementY).toEqual(2);
      expect(e.offsetX).toEqual(5);
      expect(e.offsetY).toEqual(5);
      expect(e.pageX).toEqual(50);
      expect(e.pageY).toEqual(50);
      expect(e.screenX).toEqual(10);
      expect(e.screenY).toEqual(20 + defaultBrowserChromeSize);
      expect(e.shiftKey).toEqual(true);
    });
  });

  describe('.focus()', () => {
    test('default', () => {
      const listener = listen('focus');
      domEvent.focus(node);
      expect(listener).toHaveBeenCalledOnce();
      const e = listener.mock.calls[0]?.[0];
      assert(e != null);
      expect(e.relatedTarget).toBeNull();
    });

    test('custom payload', () => {
      const relatedTarget = document.createElement('div');
      const listener = listen('focus');
      domEvent.focus(node, { relatedTarget });
      expect(listener).toHaveBeenCalledOnce();
      const e = listener.mock.calls[0]?.[0];
      assert(e != null);
      expect(e.relatedTarget).toBe(relatedTarget);
    });

    test('dispatches events in browser order when moving focus', () => {
      const relatedTarget = document.createElement('div');
      const types: string[] = [];
      for (const [el, name] of [
        [relatedTarget, 'old'],
        [node, 'new']
      ] as const) {
        for (const type of ['blur', 'focusout', 'focus', 'focusin']) {
          el.addEventListener(type, () => types.push(`${name}:${type}`));
        }
      }
      domEvent.focus(node, { relatedTarget });
      expect(types).toEqual([
        'old:blur',
        'old:focusout',
        'new:focus',
        'new:focusin'
      ]);
    });
  });

  describe('.keydown()', () => {
    test('default', () => {
      const listener = listen('keydown');
      domEvent.keydown(node);
      expect(listener).toHaveBeenCalledOnce();
      const e = listener.mock.calls[0]?.[0];
      assert(e != null);
      expect(e.altKey).toEqual(false);
      expect(e.ctrlKey).toEqual(false);
      expect(e.getModifierState).toBeTypeOf('function');
      expect(e.key).toEqual('');
      expect(e.metaKey).toEqual(false);
      expect(e.preventDefault).toBeTypeOf('function');
      expect(e.shiftKey).toEqual(false);
      expect(e.timeStamp).toBeTypeOf('number');
    });

    test('custom payload', () => {
      const listener = listen('keydown');
      domEvent.keydown(node, {
        altKey: true,
        ctrlKey: true,
        isComposing: true,
        key: 'Enter',
        metaKey: true,
        shiftKey: true
      });
      expect(listener).toHaveBeenCalledOnce();
      const e = listener.mock.calls[0]?.[0];
      assert(e != null);
      expect(e.altKey).toEqual(true);
      expect(e.ctrlKey).toEqual(true);
      expect(e.isComposing).toEqual(true);
      expect(e.key).toEqual('Enter');
      expect(e.metaKey).toEqual(true);
      expect(e.shiftKey).toEqual(true);
    });
  });

  describe('.keyup()', () => {
    test('default', () => {
      const listener = listen('keyup');
      domEvent.keyup(node);
      expect(listener).toHaveBeenCalledOnce();
      const e = listener.mock.calls[0]?.[0];
      assert(e != null);
      expect(e.altKey).toEqual(false);
      expect(e.ctrlKey).toEqual(false);
      expect(e.getModifierState).toBeTypeOf('function');
      expect(e.key).toEqual('');
      expect(e.metaKey).toEqual(false);
      expect(e.preventDefault).toBeTypeOf('function');
      expect(e.shiftKey).toEqual(false);
      expect(e.timeStamp).toBeTypeOf('number');
    });

    test('custom payload', () => {
      const listener = listen('keyup');
      domEvent.keyup(node, {
        altKey: true,
        ctrlKey: true,
        isComposing: true,
        key: 'Enter',
        metaKey: true,
        shiftKey: true
      });
      expect(listener).toHaveBeenCalledOnce();
      const e = listener.mock.calls[0]?.[0];
      assert(e != null);
      expect(e.altKey).toEqual(true);
      expect(e.ctrlKey).toEqual(true);
      expect(e.isComposing).toEqual(true);
      expect(e.key).toEqual('Enter');
      expect(e.metaKey).toEqual(true);
      expect(e.shiftKey).toEqual(true);
    });
  });

  describe('.scroll()', () => {
    test('default', () => {
      const listener = listen('scroll');
      domEvent.scroll(node);
      expect(listener).toHaveBeenCalledOnce();
      const e = listener.mock.calls[0]?.[0];
      assert(e != null);
      expect(e.type).toEqual('scroll');
    });

    test('custom payload', () => {
      const listener = listen('scroll');
      domEvent.scroll(node, { bubbles: true });
      expect(listener).toHaveBeenCalledOnce();
      const e = listener.mock.calls[0]?.[0];
      assert(e != null);
      expect(e.bubbles).toBe(true);
    });
  });

  describe('.selectionchange()', () => {
    test('dispatches on the document by default', () => {
      const listener = vi.fn();
      document.addEventListener('selectionchange', listener);
      domEvent.selectionchange();
      document.removeEventListener('selectionchange', listener);
      expect(listener).toHaveBeenCalledOnce();
    });

    test('dispatches on a custom target', () => {
      const listener = listen('selectionchange');
      domEvent.selectionchange(node);
      expect(listener).toHaveBeenCalledOnce();
    });
  });

  describe('.pointerover() and .pointerout()', () => {
    test.for(['touch', 'pen'] as const)(
      'dispatch no mouse events: %s',
      (pointerType) => {
        const onMouseOver = listen('mouseover');
        const onMouseOut = listen('mouseout');
        const onPointerOver = listen('pointerover');
        const onPointerOut = listen('pointerout');
        domEvent.pointerover(node, { pointerType });
        domEvent.pointerout(node, { pointerType });
        expect(onPointerOver).toHaveBeenCalledOnce();
        expect(onPointerOut).toHaveBeenCalledOnce();
        expect(onMouseOver).not.toHaveBeenCalled();
        expect(onMouseOut).not.toHaveBeenCalled();
      }
    );
  });

  /**
   * Pointer sequences
   */

  describe('.press()', () => {
    test.for(['mouse', 'touch', 'pen'] as const)(
      'dispatches click with the primary button by default: %s',
      (pointerType) => {
        const onClick = vi.fn();
        node.addEventListener('click', onClick);
        domEvent.press(node, { pointerType });
        expect(onClick).toHaveBeenCalledOnce();
      }
    );

    test('dispatches emulated mouse events for touch taps on different targets', () => {
      const other = document.createElement('div');
      const onMouseDown = vi.fn();
      const onOtherMouseDown = vi.fn();
      node.addEventListener('mousedown', onMouseDown);
      other.addEventListener('mousedown', onOtherMouseDown);
      domEvent.press(node, { pointerType: 'touch' });
      domEvent.press(other, { pointerType: 'touch' });
      expect(onMouseDown).toHaveBeenCalledOnce();
      expect(onOtherMouseDown).toHaveBeenCalledOnce();
    });

    test('dispatches no click for multi-touch', () => {
      const onClick = vi.fn();
      node.addEventListener('click', onClick);
      domEvent.pointerdown(node, { pointerType: 'touch', pointerId: 1 });
      domEvent.pointerdown(node, { pointerType: 'touch', pointerId: 2 });
      domEvent.pointerup(node, { pointerType: 'touch', pointerId: 2 });
      domEvent.pointerup(node, { pointerType: 'touch', pointerId: 1 });
      expect(onClick).not.toHaveBeenCalled();
    });

    test('dispatches no click after a touch move', () => {
      const onClick = vi.fn();
      node.addEventListener('click', onClick);
      domEvent.pointerdown(node, { pointerType: 'touch' });
      domEvent.pointermove(node, { pointerType: 'touch' });
      domEvent.pointerup(node, { pointerType: 'touch' });
      expect(onClick).not.toHaveBeenCalled();
    });

    test('dispatches no click on pointerup after a mouse contextmenu', () => {
      const onClick = vi.fn();
      node.addEventListener('click', onClick);
      domEvent.contextmenu(node);
      domEvent.pointerup(node);
      expect(onClick).not.toHaveBeenCalled();
    });

    test('uses the primary button on pointerup after pointercancel', () => {
      const onPointerUp = listen('pointerup');
      domEvent.pointerdown(node, { button: 2, buttons: 2 });
      domEvent.pointercancel(node);
      domEvent.pointerup(node);
      expect(onPointerUp).toHaveBeenCalledOnce();
      const e = onPointerUp.mock.calls[0]?.[0];
      assert(e != null);
      expect(e.button).toBe(0);
    });

    test('dispatches no click when releasing a non-primary mouse button', () => {
      const onClick = vi.fn();
      node.addEventListener('click', onClick);
      domEvent.pointerdown(node, {
        pointerType: 'mouse',
        button: 2,
        buttons: 2
      });
      domEvent.pointerup(node, { pointerType: 'mouse' });
      expect(onClick).not.toHaveBeenCalled();
    });

    test('dispatches no emulated mouse events for multi-touch on one target', () => {
      const onMouseDown = vi.fn();
      node.addEventListener('mousedown', onMouseDown);
      domEvent.pointerdown(node, { pointerType: 'touch', pointerId: 1 });
      domEvent.pointerdown(node, { pointerType: 'touch', pointerId: 2 });
      domEvent.pointerup(node, { pointerType: 'touch', pointerId: 2 });
      domEvent.pointerup(node, { pointerType: 'touch', pointerId: 1 });
      expect(onMouseDown).not.toHaveBeenCalled();
    });
  });

  describe('touch sequences', () => {
    const pointerType = 'touch';

    test('ends a touch contextmenu with pointerup', () => {
      const onTouchEnd = listen('touchend');
      domEvent.contextmenu(node, { pointerType });
      domEvent.pointerup(node, { pointerType });
      expect(onTouchEnd).toHaveBeenCalledOnce();
    });

    test('dispatches no click on pointerup after a long-press', () => {
      const onClick = listen('click');
      const onMouseDown = listen('mousedown');
      domEvent.contextmenu(node, { pointerType });
      domEvent.pointerup(node, { pointerType });
      expect(onClick).not.toHaveBeenCalled();
      expect(onMouseDown).not.toHaveBeenCalled();
    });

    test('dispatches contextmenu for a pen long-press', () => {
      const onContextMenu = listen('contextmenu');
      const onTouchStart = listen('touchstart');
      domEvent.contextmenu(node, { pointerType: 'pen' });
      expect(onContextMenu).toHaveBeenCalledOnce();
      expect(onTouchStart).toHaveBeenCalledOnce();
    });

    test('throws on pointerup on another target', () => {
      const other = document.createElement('div');
      domEvent.pointerdown(node, { pointerType });
      expect(() => domEvent.pointerup(other, { pointerType })).toThrow(
        'does not exist on this target'
      );
    });

    test('throws on pointerup without pointerdown', () => {
      expect(() => domEvent.pointerup(node, { pointerType })).toThrow(
        'Cannot record touch end without a touch start'
      );
    });

    test('throws on repeated pointerup', () => {
      domEvent.press(node, { pointerType });
      expect(() => domEvent.pointerup(node, { pointerType })).toThrow(
        'Cannot record touch end without a touch start'
      );
    });

    test('throws on pointermove without pointerdown', () => {
      expect(() => domEvent.pointermove(node, { pointerType })).toThrow(
        'Cannot record touch move without a touch start'
      );
    });

    test('throws on pointermove with an unknown pointerId', () => {
      domEvent.pointerdown(node, { pointerType, pointerId: 1 });
      expect(() =>
        domEvent.pointermove(node, { pointerType, pointerId: 2 })
      ).toThrow('Cannot record touch move without a touch start');
    });

    test('throws on pointerdown with an active pointerId', () => {
      domEvent.pointerdown(node, { pointerType, pointerId: 1 });
      expect(() =>
        domEvent.pointerdown(node, { pointerType, pointerId: 1 })
      ).toThrow('already exists');
    });
  });

  describe('.contextmenu() with ctrlKey', () => {
    test('dispatches contextmenu on macOS', () => {
      vi.spyOn(navigator, 'platform', 'get').mockReturnValue('MacIntel');
      const onContextMenu = listen('contextmenu');
      domEvent.contextmenu(node, { ctrlKey: true });
      expect(onContextMenu).toHaveBeenCalledOnce();
    });

    test('dispatches no contextmenu on other platforms', () => {
      vi.spyOn(navigator, 'platform', 'get').mockReturnValue('Win32');
      const onContextMenu = listen('contextmenu');
      domEvent.contextmenu(node, { ctrlKey: true });
      expect(onContextMenu).not.toHaveBeenCalled();
    });

    test('dispatches no click on a plain pointerup after ctrl+click contextmenu on macOS', () => {
      vi.spyOn(navigator, 'platform', 'get').mockReturnValue('MacIntel');
      const onClick = listen('click');
      domEvent.contextmenu(node, { ctrlKey: true });
      domEvent.pointerup(node);
      expect(onClick).not.toHaveBeenCalled();
    });

    test('dispatches no click on a plain pointerup after ctrl+click pointerdown on macOS', () => {
      vi.spyOn(navigator, 'platform', 'get').mockReturnValue('MacIntel');
      const onClick = listen('click');
      domEvent.pointerdown(node, { ctrlKey: true });
      domEvent.pointerup(node);
      expect(onClick).not.toHaveBeenCalled();
    });

    test('dispatches no click on ctrl+click pointerup on macOS', () => {
      vi.spyOn(navigator, 'platform', 'get').mockReturnValue('MacIntel');
      const onClick = listen('click');
      domEvent.pointerdown(node, { ctrlKey: true });
      domEvent.pointerup(node, { ctrlKey: true });
      expect(onClick).not.toHaveBeenCalled();
    });
  });
});
