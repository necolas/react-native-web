import { act, render } from '@testing-library/react';
import { domEvent } from 'dom-event-testing-library';
import { type ComponentRef, createRef } from 'react';
import { describe, expect, test, vi } from 'vitest';

import ScrollView, { type ScrollViewNode } from '../';
import TextInput from '../../TextInput';
import View from '../../View';

describe('components/ScrollView', () => {
  describe('prop "centerContent"', () => {
    test('without', () => {
      const { container } = render(
        <ScrollView style={{ backgroundColor: 'blue' }} />
      );
      expect(container.firstChild).toMatchSnapshot();
    });

    test('with', () => {
      const { container } = render(
        <ScrollView centerContent style={{ backgroundColor: 'blue' }} />
      );
      expect(container.firstChild).toMatchSnapshot();
    });
  });

  describe('prop "keyboardShouldPersistTaps"', () => {
    // Touch and release while a scroll is in progress
    function releaseTouchDuringScroll(
      keyboardShouldPersistTaps?: 'always' | 'handled' | 'never' | boolean
    ) {
      const inputRef = createRef<ComponentRef<typeof TextInput>>();
      const contentRef = createRef<ComponentRef<typeof View>>();
      const scrollRef = createRef<ScrollViewNode>();

      render(
        <ScrollView
          keyboardShouldPersistTaps={keyboardShouldPersistTaps}
          ref={scrollRef}
        >
          <TextInput ref={inputRef} />
          <View ref={contentRef} />
        </ScrollView>
      );

      act(() => {
        inputRef.current?.focus();
      });

      domEvent.scroll(scrollRef.current);
      domEvent.pointerdown(contentRef.current, { pointerType: 'touch' });
      domEvent.scroll(scrollRef.current);
      domEvent.pointerup(contentRef.current, { pointerType: 'touch' });

      return document.activeElement === inputRef.current;
    }

    test('blurs the focused input by default', () => {
      expect(releaseTouchDuringScroll()).toBe(false);
    });

    test('blurs the focused input with "never"', () => {
      expect(releaseTouchDuringScroll('never')).toBe(false);
    });

    test('keeps the focused input with "always"', () => {
      expect(releaseTouchDuringScroll('always')).toBe(true);
    });
  });

  describe('prop "onScroll"', () => {
    test('is called when element scrolls', () => {
      const onScroll = vi.fn();
      const ref = createRef<ScrollViewNode>();
      render(
        <ScrollView onScroll={onScroll} ref={ref} scrollEventThrottle={16} />
      );
      domEvent.scroll(ref.current);
      domEvent.scroll(ref.current);
      expect(onScroll).toHaveBeenCalled();
    });

    test('is called when scrolling ends', () => {
      const onScroll = vi.fn();
      const ref = createRef<ScrollViewNode>();
      render(
        <ScrollView onScroll={onScroll} ref={ref} scrollEventThrottle={16} />
      );
      domEvent.scroll(ref.current);
      expect(onScroll).toHaveBeenCalledTimes(1);
      act(() => {
        vi.advanceTimersByTime(100);
      });
      expect(onScroll).toHaveBeenCalledTimes(2);
    });

    test('is not called after unmount', () => {
      const onScroll = vi.fn();
      const ref = createRef<ScrollViewNode>();
      const { unmount } = render(
        <ScrollView onScroll={onScroll} ref={ref} scrollEventThrottle={16} />
      );
      domEvent.scroll(ref.current);
      expect(onScroll).toHaveBeenCalledTimes(1);
      unmount();
      act(() => {
        vi.advanceTimersByTime(100);
      });
      expect(onScroll).toHaveBeenCalledTimes(1);
    });

    test('is not called when descendant scrolls', () => {
      const onScroll = vi.fn();
      const ref = createRef<HTMLDivElement>();
      render(
        <ScrollView onScroll={onScroll} scrollEventThrottle={16}>
          <div ref={ref} />
        </ScrollView>
      );
      domEvent.scroll(ref.current);
      expect(onScroll).not.toHaveBeenCalled();
    });
  });

  describe('prop "ref"', () => {
    test('value is set', () => {
      const ref = vi.fn();
      render(<ScrollView ref={ref} />);
      expect(ref).toHaveBeenCalled();
    });

    test('is not called for prop changes', () => {
      const ref = vi.fn();
      const { rerender } = render(
        <ScrollView id="123" ref={ref} style={{ borderWidth: 5 }} />
      );
      expect(ref).toHaveBeenCalledOnce();
      rerender(<ScrollView id="1234" ref={ref} style={{ borderWidth: 6 }} />);
      expect(ref).toHaveBeenCalledOnce();
    });

    test('node has imperative methods', () => {
      const ref = createRef<ScrollViewNode>();
      render(<ScrollView ref={ref} />);
      const node = ref.current;

      // Did we get an HTMLElement?
      expect(node?.tagName === 'DIV').toBe(true);
      // Does it have the "platform" methods?
      expect(node?.measure).toBeTypeOf('function');
      expect(node?.measureLayout).toBeTypeOf('function');
      expect(node?.measureInWindow).toBeTypeOf('function');
      expect(node?.setNativeProps).toBeTypeOf('function');
      // Does it have the scrollview methods?
      expect(node?.getScrollResponder).toBeTypeOf('function');
      expect(node?.getScrollableNode).toBeTypeOf('function');
      expect(node?.getInnerViewNode).toBeTypeOf('function');
      expect(node?.getInnerViewRef).toBeTypeOf('function');
      expect(node?.getNativeScrollRef).toBeTypeOf('function');
      expect(node?.scrollTo).toBeTypeOf('function');
      expect(node?.scrollToEnd).toBeTypeOf('function');
      expect(node?.flashScrollIndicators).toBeTypeOf('function');
      expect(node?.scrollResponderZoomTo).toBeTypeOf('function');
      expect(node?.scrollResponderScrollNativeHandleToKeyboard).toBeTypeOf(
        'function'
      );
    });
  });

  describe('prop "refreshControl"', () => {
    test('without', () => {
      const { container } = render(
        <ScrollView style={{ backgroundColor: 'red' }} />
      );
      expect(container.firstChild).toMatchSnapshot();
    });

    test('with', () => {
      const { container } = render(
        <ScrollView
          refreshControl={<div id="refresh-control" />}
          style={{ backgroundColor: 'red' }}
        />
      );
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});
