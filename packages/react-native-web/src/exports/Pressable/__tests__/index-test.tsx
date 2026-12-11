/**
 * Copyright (c) Nicolas Gallagher.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { act, render } from '@testing-library/react';
import { domEvent } from 'dom-event-testing-library';
import { Profiler, createRef, useState } from 'react';
import { describe, expect, test, vi } from 'vitest';

import Pressable from '../';
import type { HostNode } from '../../../types';
import Switch from '../../Switch';
import TextInput from '../../TextInput';
import View from '../../View';

describe('components/Pressable', () => {
  test('default', () => {
    const { container } = render(<Pressable />);
    expect(container.firstChild).toMatchSnapshot();
  });

  describe('prop "aria-label"', () => {
    test('value is set', () => {
      const { container } = render(<Pressable aria-label="label" />);
      expect(container.firstChild).toMatchSnapshot();
    });
  });

  describe('prop "aria-live"', () => {
    test('value is set', () => {
      const { container } = render(<Pressable aria-live="polite" />);
      expect(container.firstChild).toMatchSnapshot();
    });
  });

  describe('prop "role"', () => {
    test('value is set', () => {
      const { container } = render(<Pressable role="none" />);
      expect(container.firstChild).toMatchSnapshot();
    });

    test('value is "button"', () => {
      const { container } = render(<Pressable role="button" />);
      expect(container.firstChild).toMatchSnapshot();
    });

    test('value alters HTML element', () => {
      const { container } = render(<Pressable role="article" />);
      expect(container.firstChild).toMatchSnapshot();
    });
  });

  test('prop "disabled"', () => {
    const { container } = render(<Pressable disabled={true} />);
    expect(container.firstChild).toMatchSnapshot();
  });

  test('prop "disabled" takes precedence over "aria-disabled"', () => {
    const { container } = render(
      <Pressable aria-disabled={true} disabled={false} />
    );
    expect(
      (container.firstChild as HTMLElement).getAttribute('aria-disabled')
    ).toBeNull();
  });

  test('prop "disabled" disables native button', () => {
    const { container } = render(<Pressable disabled={true} role="button" />);
    expect((container.firstChild as HTMLElement).tagName).toBe('BUTTON');
    expect((container.firstChild as HTMLButtonElement).disabled).toBe(true);
  });

  test('prop "href"', () => {
    const { container } = render(<Pressable href="#href" />);
    expect(container.firstChild).toMatchSnapshot();
  });

  describe('prop "nativeID"', () => {
    test('value is set', () => {
      const { container } = render(<Pressable nativeID="nativeID" />);
      expect(container.firstChild).toMatchSnapshot();
    });
  });

  test('focus interaction', () => {
    const onBlur = vi.fn();
    const onFocus = vi.fn();
    const ref = createRef<HostNode>();
    const { container } = render(
      <Pressable
        children={({ focused }) =>
          focused ? <div data-testid="focus-content" /> : null
        }
        onBlur={onBlur}
        onFocus={onFocus}
        ref={ref}
        style={({ focused }) => [focused && { outlineColor: 'red' }]}
      />
    );
    expect(container.firstChild).toMatchSnapshot();
    domEvent.focus(ref.current);
    expect(onFocus).toHaveBeenCalled();
    expect(container.firstChild).toMatchSnapshot();
    domEvent.focus(document.body, { relatedTarget: ref.current });
    expect(onBlur).toHaveBeenCalled();
    expect(container.firstChild).toMatchSnapshot();
  });

  test('focus interaction (disabled)', () => {
    const onBlur = vi.fn();
    const onFocus = vi.fn();
    const ref = createRef<HostNode>();
    render(
      <Pressable disabled={true} onBlur={onBlur} onFocus={onFocus} ref={ref} />
    );
    domEvent.focus(ref.current);
    expect(onFocus).toHaveBeenCalled();
    domEvent.focus(document.body, { relatedTarget: ref.current });
    expect(onBlur).toHaveBeenCalled();
  });

  test('hover interaction', () => {
    const onHoverIn = vi.fn();
    const onHoverOut = vi.fn();
    const ref = createRef<HostNode>();
    const { container } = render(
      <Pressable
        children={({ hovered }) =>
          hovered ? <div data-testid="hover-content" /> : null
        }
        onHoverIn={onHoverIn}
        onHoverOut={onHoverOut}
        ref={ref}
        style={({ hovered }) => [hovered && { outlineColor: 'green' }]}
      />
    );
    expect(container.firstChild).toMatchSnapshot();
    domEvent.pointerover(ref.current);
    expect(onHoverIn).toHaveBeenCalled();
    expect(container.firstChild).toMatchSnapshot();
    domEvent.pointerout(ref.current);
    expect(onHoverOut).toHaveBeenCalled();
    expect(container.firstChild).toMatchSnapshot();
  });

  test('hover interaction (no state callback)', () => {
    const onHoverIn = vi.fn();
    const onHoverOut = vi.fn();
    const onRender = vi.fn();
    const ref = createRef<HostNode>();

    render(
      <Profiler id="pressable" onRender={onRender}>
        <Pressable onHoverIn={onHoverIn} onHoverOut={onHoverOut} ref={ref} />
      </Profiler>
    );

    onRender.mockClear();

    domEvent.pointerover(ref.current);
    domEvent.pointerout(ref.current);

    expect(onHoverIn).toHaveBeenCalled();
    expect(onHoverOut).toHaveBeenCalled();
    expect(onRender).not.toHaveBeenCalled();
  });

  test('press interaction (pointer)', () => {
    const onContextMenu = vi.fn();
    const onPress = vi.fn();
    const onPressIn = vi.fn();
    const onPressOut = vi.fn();
    const ref = createRef<HostNode>();
    const { container } = render(
      <Pressable
        children={({ pressed }) =>
          pressed ? <div data-testid="press-content" /> : null
        }
        onContextMenu={onContextMenu}
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        ref={ref}
        style={({ pressed }) => [pressed && { outlineColor: 'blue' }]}
      />
    );
    expect(container.firstChild).toMatchSnapshot();
    act(() => {
      domEvent.pointerdown(ref.current);
      vi.runAllTimers();
    });
    expect(onPressIn).toHaveBeenCalled();
    expect(container.firstChild).toMatchSnapshot();
    act(() => {
      domEvent.pointerup(ref.current);
      vi.runAllTimers();
    });
    expect(onPressOut).toHaveBeenCalled();
    expect(onPress).toHaveBeenCalled();
    expect(container.firstChild).toMatchSnapshot();
    domEvent.contextmenu(ref.current);
    expect(onContextMenu).toHaveBeenCalled();
  });

  test('press interaction terminated by a parent responder (pointer)', () => {
    const onPress = vi.fn();
    const onResponderGrant = vi.fn();
    const ref = createRef<HostNode>();
    render(
      <View
        onMoveShouldSetResponder={() => true}
        onResponderGrant={onResponderGrant}
      >
        <Pressable onPress={onPress} ref={ref} />
      </View>
    );
    act(() => {
      domEvent.pointerdown(ref.current);
      domEvent.pointermove(ref.current);
      vi.runAllTimers();
    });
    // the parent takes the responder, so the press is cancelled
    expect(onResponderGrant).toHaveBeenCalled();
    act(() => {
      domEvent.pointerup(ref.current);
      vi.runAllTimers();
    });
    expect(onPress).not.toHaveBeenCalled();
    // a later press still works
    act(() => {
      domEvent.pointerdown(ref.current);
      domEvent.pointerup(ref.current);
      vi.runAllTimers();
    });
    expect(onPress).toHaveBeenCalledOnce();
  });

  test('press interaction that moves focus on press in (pointer)', () => {
    const onPress = vi.fn();
    const ref = createRef<HostNode>();
    const inputRef = createRef<HostNode>();
    render(
      <View>
        <Pressable
          onPress={onPress}
          onPressIn={() => inputRef.current?.focus()}
          ref={ref}
        />
        <TextInput ref={inputRef} />
      </View>
    );
    act(() => {
      domEvent.pointerdown(ref.current);
      vi.runAllTimers();
    });
    // the pressable is blurred, which terminates the press
    act(() => {
      domEvent.blur(ref.current, { relatedTarget: inputRef.current });
      domEvent.pointerup(ref.current);
      vi.runAllTimers();
    });
    // focus changes do not cancel the click
    expect(onPress).toHaveBeenCalledOnce();
  });

  describe('press interaction (keyboard)', () => {
    test('trigger press when keyup is on the same element', () => {
      const onPress = vi.fn();
      const onPressIn = vi.fn();
      const onPressOut = vi.fn();
      const ref = createRef<HostNode>();

      function TestCase() {
        const [shown, setShown] = useState(true);
        return shown ? (
          <Pressable
            children={({ pressed }) =>
              pressed ? <div data-testid="press-content" /> : null
            }
            onPress={(e) => {
              onPress(e);
              setShown(false);
            }}
            onPressIn={onPressIn}
            onPressOut={onPressOut}
            ref={ref}
            style={({ pressed }) => [pressed && { outlineColor: 'blue' }]}
          />
        ) : null;
      }

      const { container } = render(<TestCase />);
      expect(container.firstChild).toMatchSnapshot();
      act(() => {
        domEvent.keydown(ref.current, { key: 'Enter' });
        vi.runAllTimers();
      });
      expect(onPressIn).toHaveBeenCalled();
      expect(container.firstChild).toMatchSnapshot();
      act(() => {
        domEvent.keyup(ref.current, { key: 'Enter' });
        vi.runAllTimers();
      });
      expect(onPressOut).toHaveBeenCalled();
      expect(onPress).toHaveBeenCalled();
      expect(container.firstChild).toMatchSnapshot();
    });

    test('ignore press when keyup is on a different element', () => {
      const onPress = vi.fn();
      const firstRef = createRef<HostNode>();

      function TestCase() {
        return (
          <Pressable
            onPress={(e) => {
              onPress(e);
            }}
            ref={firstRef}
          />
        );
      }

      render(<TestCase />);
      act(() => {
        domEvent.keydown(firstRef.current, { key: 'Enter' });
        domEvent.keyup(document.body, { key: 'Enter' });
        vi.runAllTimers();
      });
      expect(onPress).not.toHaveBeenCalled();
    });

    test('trigger press when role is "link"', () => {
      const onPress = vi.fn();
      const ref = createRef<HostNode>();

      render(<Pressable onPress={onPress} ref={ref} role="link" />);

      act(() => {
        domEvent.keydown(ref.current, { key: 'Enter' });
        domEvent.keyup(ref.current, { key: 'Enter' });
        vi.runAllTimers();
      });

      expect(onPress).toHaveBeenCalledOnce();
    });

    test('ignore press when role is "link" and href is set', () => {
      // The browser dispatches a native 'click' for anchors
      const onPress = vi.fn();
      const ref = createRef<HostNode>();

      render(
        <Pressable
          href="https://example.com"
          onPress={onPress}
          ref={ref}
          role="link"
        />
      );

      expect(ref.current?.tagName).toBe('A');

      act(() => {
        domEvent.keydown(ref.current, { key: 'Enter' });
        domEvent.keyup(ref.current, { key: 'Enter' });
        vi.runAllTimers();
      });

      expect(onPress).not.toHaveBeenCalled();
    });

    test.each(['checkbox', 'radio', 'switch', 'tab'] as const)(
      'trigger press with Space when role is "%s"',
      (role) => {
        const onPress = vi.fn();
        const preventDefault = vi.fn();
        const ref = createRef<HostNode>();

        render(<Pressable onPress={onPress} ref={ref} role={role} />);

        act(() => {
          domEvent.keydown(ref.current, { key: ' ', preventDefault });
          domEvent.keyup(ref.current, { key: ' ' });
          vi.runAllTimers();
        });

        expect(onPress).toHaveBeenCalledOnce();
        expect(preventDefault).toHaveBeenCalledOnce();
      }
    );

    test('ignore Space from a nested Switch', () => {
      const onPress = vi.fn();
      const onPressIn = vi.fn();
      const preventDefault = vi.fn();
      const ref = createRef<HostNode>();

      render(
        <Pressable onPress={onPress} onPressIn={onPressIn}>
          <Switch ref={ref} />
        </Pressable>
      );

      act(() => {
        domEvent.keydown(ref.current, { key: ' ', preventDefault });
        domEvent.keyup(ref.current, { key: ' ' });
        vi.runAllTimers();
      });

      expect(preventDefault).not.toHaveBeenCalled();
      expect(onPressIn).not.toHaveBeenCalled();
      expect(onPress).not.toHaveBeenCalled();
    });
  });

  test('press interaction as button (keyboard)', () => {
    const onPress = vi.fn();
    const preventDefault = vi.fn();
    const ref = createRef<HostNode>();

    function TestCase() {
      return (
        <Pressable
          onPress={(e) => {
            onPress(e);
          }}
          ref={ref}
          role="button"
        />
      );
    }

    render(<TestCase />);
    act(() => {
      domEvent.keydown(ref.current, { key: ' ', preventDefault });
      vi.runAllTimers();
    });
    // Calling preventDefault prevents native 'click' event dispatch
    expect(preventDefault).not.toHaveBeenCalled();
  });

  test('ignore keyboard press from a nested text input', () => {
    const onKeyDown = vi.fn();
    const onPress = vi.fn();
    const onPressIn = vi.fn();
    const inputRef = createRef<HostNode>();
    const textAreaRef = createRef<HostNode>();

    function TestCase() {
      return (
        <Pressable
          onKeyDown={onKeyDown}
          onPress={onPress}
          onPressIn={onPressIn}
        >
          <TextInput ref={inputRef} />
          <TextInput multiline={true} ref={textAreaRef} />
        </Pressable>
      );
    }

    render(<TestCase />);

    act(() => {
      domEvent.keydown(inputRef.current, { key: 'Enter' });
      domEvent.keyup(inputRef.current, { key: 'Enter' });
      domEvent.keydown(inputRef.current, { key: ' ' });
      domEvent.keyup(inputRef.current, { key: ' ' });
      domEvent.keydown(textAreaRef.current, { key: 'Enter' });
      domEvent.keyup(textAreaRef.current, { key: 'Enter' });
      vi.runAllTimers();
    });

    expect(onKeyDown).toHaveBeenCalledTimes(3);
    expect(onPressIn).not.toHaveBeenCalled();
    expect(onPress).not.toHaveBeenCalled();
  });

  describe('prop "ref"', () => {
    test('value is set', () => {
      const ref = vi.fn();
      render(<Pressable ref={ref} />);
      expect(ref).toHaveBeenCalled();
    });

    test('node has imperative methods', () => {
      const ref = createRef<HostNode>();
      render(<Pressable ref={ref} />);
      const node = ref.current;
      expect(node?.measure).toBeTypeOf('function');
      expect(node?.measureLayout).toBeTypeOf('function');
      expect(node?.measureInWindow).toBeTypeOf('function');
      expect(node?.setNativeProps).toBeTypeOf('function');
    });
  });

  test('prop "pointerEvents"', () => {
    const { container } = render(<Pressable pointerEvents="box-only" />);
    expect(container.firstChild).toMatchSnapshot();
  });

  describe('prop "style"', () => {
    test('value is set', () => {
      const { container } = render(<Pressable style={{ borderWidth: 5 }} />);
      expect(container.firstChild).toMatchSnapshot();
    });
  });

  describe('prop "testID"', () => {
    test('value is set', () => {
      const { container } = render(<Pressable testID="123" />);
      expect(container.firstChild).toMatchSnapshot();
    });
  });

  describe('prop "title"', () => {
    test('value is set', () => {
      const { container } = render(<Pressable title="123" />);
      expect(container.firstChild).toHaveProperty('title', '123');
    });
  });

  describe('prop "type"', () => {
    test('value is set', () => {
      const { container } = render(<Pressable type="submit" />);
      const element = container.firstChild as HTMLElement;
      expect(element.getAttribute('type')).toBe('submit');
    });
  });
});
