/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { act, render } from '@testing-library/react';
import { type ComponentRef, createRef } from 'react';
import { assert, describe, expect, test, vi } from 'vitest';

import Animated from '..';
import AnimatedImplementation, {
  type CompositeAnimation
} from '../../../vendor/react-native/Animated/AnimatedImplementation';
import type { EndCallback } from '../../../vendor/react-native/Animated/animations/Animation';
import Easing from '../../Easing';

const AnimatedInterpolation = Animated.Interpolation;

function createMockAnimation() {
  return {
    start: vi.fn<(callback?: EndCallback | null) => void>(),
    stop: vi.fn(),
    reset: vi.fn(),
    _startNativeLoop: vi.fn(),
    _isUsingNativeDriver: vi.fn(() => false)
  } satisfies CompositeAnimation;
}

describe('Animated', () => {
  describe('Interpolation', () => {
    describe('color value', () => {
      test.each([[['#1E1E1E', '#1E1E1F']], [[0x1e1e1e, 0x1e1e1f]]])(
        'can interpolate %s',
        (outputRange) => {
          const config = {
            inputRange: [0, 1],
            outputRange
          };
          const animVal = new Animated.Value(0);
          const result = animVal.interpolate<string | number>(config);
          expect(result).toBeInstanceOf(Animated.Interpolation);
        }
      );
    });

    test('should work with defaults', () => {
      const interpolation = AnimatedInterpolation.__createInterpolation({
        inputRange: [0, 1],
        outputRange: [0, 1]
      });

      expect(interpolation(0)).toBe(0);
      expect(interpolation(0.5)).toBe(0.5);
      expect(interpolation(0.8)).toBe(0.8);
      expect(interpolation(1)).toBe(1);
    });

    test('should work with output range', () => {
      const interpolation = AnimatedInterpolation.__createInterpolation({
        inputRange: [0, 1],
        outputRange: [100, 200]
      });

      expect(interpolation(0)).toBe(100);
      expect(interpolation(0.5)).toBe(150);
      expect(interpolation(0.8)).toBe(180);
      expect(interpolation(1)).toBe(200);
    });

    test('should work with input range', () => {
      const interpolation = AnimatedInterpolation.__createInterpolation({
        inputRange: [100, 200],
        outputRange: [0, 1]
      });

      expect(interpolation(100)).toBe(0);
      expect(interpolation(150)).toBe(0.5);
      expect(interpolation(180)).toBe(0.8);
      expect(interpolation(200)).toBe(1);
    });

    test('should throw for non monotonic input ranges', () => {
      expect(() =>
        AnimatedInterpolation.__createInterpolation({
          inputRange: [0, 2, 1],
          outputRange: [0, 1, 2]
        })
      ).toThrow();

      expect(() =>
        AnimatedInterpolation.__createInterpolation({
          inputRange: [0, 1, 2],
          outputRange: [0, 3, 1]
        })
      ).not.toThrow();
    });

    test('should work with empty input range', () => {
      const interpolation = AnimatedInterpolation.__createInterpolation({
        inputRange: [0, 10, 10],
        outputRange: [1, 2, 3],
        extrapolate: 'extend'
      });

      expect(interpolation(0)).toBe(1);
      expect(interpolation(5)).toBe(1.5);
      expect(interpolation(10)).toBe(2);
      expect(interpolation(10.1)).toBe(3);
      expect(interpolation(15)).toBe(3);
    });

    test('should work with empty output range', () => {
      const interpolation = AnimatedInterpolation.__createInterpolation({
        inputRange: [1, 2, 3],
        outputRange: [0, 10, 10],
        extrapolate: 'extend'
      });

      expect(interpolation(0)).toBe(-10);
      expect(interpolation(1.5)).toBe(5);
      expect(interpolation(2)).toBe(10);
      expect(interpolation(2.5)).toBe(10);
      expect(interpolation(3)).toBe(10);
      expect(interpolation(4)).toBe(10);
    });

    test('should work with easing', () => {
      const interpolation = AnimatedInterpolation.__createInterpolation({
        inputRange: [0, 1],
        outputRange: [0, 1],
        easing: Easing.quad
      });

      expect(interpolation(0)).toBe(0);
      expect(interpolation(0.5)).toBe(0.25);
      expect(interpolation(0.9)).toBe(0.81);
      expect(interpolation(1)).toBe(1);
    });

    test('should work with extrapolate', () => {
      let interpolation = AnimatedInterpolation.__createInterpolation({
        inputRange: [0, 1],
        outputRange: [0, 1],
        extrapolate: 'extend',
        easing: Easing.quad
      });

      expect(interpolation(-2)).toBe(4);
      expect(interpolation(2)).toBe(4);

      interpolation = AnimatedInterpolation.__createInterpolation({
        inputRange: [0, 1],
        outputRange: [0, 1],
        extrapolate: 'clamp',
        easing: Easing.quad
      });

      expect(interpolation(-2)).toBe(0);
      expect(interpolation(2)).toBe(1);

      interpolation = AnimatedInterpolation.__createInterpolation({
        inputRange: [0, 1],
        outputRange: [0, 1],
        extrapolate: 'identity',
        easing: Easing.quad
      });

      expect(interpolation(-2)).toBe(-2);
      expect(interpolation(2)).toBe(2);
    });

    test('should work with keyframes with extrapolate', () => {
      const interpolation = AnimatedInterpolation.__createInterpolation({
        inputRange: [0, 10, 100, 1000],
        outputRange: [0, 5, 50, 500],
        // @ts-expect-error
        extrapolate: true
      });

      expect(interpolation(-5)).toBe(-2.5);
      expect(interpolation(0)).toBe(0);
      expect(interpolation(5)).toBe(2.5);
      expect(interpolation(10)).toBe(5);
      expect(interpolation(50)).toBe(25);
      expect(interpolation(100)).toBe(50);
      expect(interpolation(500)).toBe(250);
      expect(interpolation(1000)).toBe(500);
      expect(interpolation(2000)).toBe(1000);
    });

    test('should work with keyframes without extrapolate', () => {
      const interpolation = AnimatedInterpolation.__createInterpolation({
        inputRange: [0, 1, 2],
        outputRange: [0.2, 1, 0.2],
        extrapolate: 'clamp'
      });

      expect(interpolation(5)).toBeCloseTo(0.2);
    });

    test('should throw for an infinite input range', () => {
      expect(() =>
        AnimatedInterpolation.__createInterpolation({
          inputRange: [-Infinity, Infinity],
          outputRange: [0, 1]
        })
      ).toThrow();

      expect(() =>
        AnimatedInterpolation.__createInterpolation({
          inputRange: [-Infinity, 0, Infinity],
          outputRange: [1, 2, 3]
        })
      ).not.toThrow();
    });

    test('should work with negative infinite', () => {
      const interpolation = AnimatedInterpolation.__createInterpolation({
        inputRange: [-Infinity, 0],
        outputRange: [-Infinity, 0],
        easing: Easing.quad,
        extrapolate: 'identity'
      });

      expect(interpolation(-Infinity)).toBe(-Infinity);
      expect(interpolation(-100)).toBeCloseTo(-10000);
      expect(interpolation(-10)).toBeCloseTo(-100);
      expect(interpolation(0)).toBeCloseTo(0);
      expect(interpolation(1)).toBeCloseTo(1);
      expect(interpolation(100)).toBeCloseTo(100);
    });

    test('should work with positive infinite', () => {
      const interpolation = AnimatedInterpolation.__createInterpolation({
        inputRange: [5, Infinity],
        outputRange: [5, Infinity],
        easing: Easing.quad,
        extrapolate: 'identity'
      });

      expect(interpolation(-100)).toBeCloseTo(-100);
      expect(interpolation(-10)).toBeCloseTo(-10);
      expect(interpolation(0)).toBeCloseTo(0);
      expect(interpolation(5)).toBeCloseTo(5);
      expect(interpolation(6)).toBeCloseTo(5 + 1);
      expect(interpolation(10)).toBeCloseTo(5 + 25);
      expect(interpolation(100)).toBeCloseTo(5 + 95 * 95);
      expect(interpolation(Infinity)).toBe(Infinity);
    });

    test('should work with output ranges as string', () => {
      const interpolation = AnimatedInterpolation.__createInterpolation({
        inputRange: [0, 1],
        outputRange: ['rgba(0, 100, 200, 0)', 'rgba(50, 150, 250, 0.4)']
      });

      expect(interpolation(0)).toBe('rgba(0, 100, 200, 0)');
      expect(interpolation(0.5)).toBe('rgba(25, 125, 225, 0.2)');
      expect(interpolation(1)).toBe('rgba(50, 150, 250, 0.4)');
    });

    test('should work with output ranges as short hex string', () => {
      const interpolation = AnimatedInterpolation.__createInterpolation({
        inputRange: [0, 1],
        outputRange: ['#024', '#9BF']
      });

      expect(interpolation(0)).toBe('rgba(0, 34, 68, 1)');
      expect(interpolation(0.5)).toBe('rgba(77, 111, 162, 1)');
      expect(interpolation(1)).toBe('rgba(153, 187, 255, 1)');
    });

    test('should work with output ranges as long hex string', () => {
      const interpolation = AnimatedInterpolation.__createInterpolation({
        inputRange: [0, 1],
        outputRange: ['#FF9500', '#87FC70']
      });

      expect(interpolation(0)).toBe('rgba(255, 149, 0, 1)');
      expect(interpolation(0.5)).toBe('rgba(195, 201, 56, 1)');
      expect(interpolation(1)).toBe('rgba(135, 252, 112, 1)');
    });

    test('should work with output ranges with mixed hex and rgba strings', () => {
      const interpolation = AnimatedInterpolation.__createInterpolation({
        inputRange: [0, 1],
        outputRange: ['rgba(100, 120, 140, .4)', '#87FC70']
      });

      expect(interpolation(0)).toBe('rgba(100, 120, 140, 0.4)');
      expect(interpolation(0.5)).toBe('rgba(118, 186, 126, 0.7)');
      expect(interpolation(1)).toBe('rgba(135, 252, 112, 1)');
    });

    test('should work with negative and decimal values in string ranges', () => {
      const interpolation = AnimatedInterpolation.__createInterpolation({
        inputRange: [0, 1],
        outputRange: ['-100.5deg', '100deg']
      });

      expect(interpolation(0)).toBe('-100.5deg');
      expect(interpolation(0.5)).toBe('-0.25deg');
      expect(interpolation(1)).toBe('100deg');
    });

    test('should crash when chaining an interpolation that returns a string', () => {
      const interpolation = AnimatedInterpolation.__createInterpolation({
        inputRange: [0, 1],
        outputRange: [0, 1]
      });
      expect(() => {
        // @ts-expect-error
        interpolation('45rad');
      }).toThrow();
    });

    test('should support a mix of color patterns', () => {
      const interpolation = AnimatedInterpolation.__createInterpolation({
        inputRange: [0, 1, 2],
        outputRange: ['rgba(0, 100, 200, 0)', 'rgb(50, 150, 250)', 'red']
      });

      expect(interpolation(0)).toBe('rgba(0, 100, 200, 0)');
      expect(interpolation(0.5)).toBe('rgba(25, 125, 225, 0.5)');
      expect(interpolation(1.5)).toBe('rgba(153, 75, 125, 1)');
      expect(interpolation(2)).toBe('rgba(255, 0, 0, 1)');
    });

    test('should crash when defining output range with different pattern', () => {
      expect(() =>
        AnimatedInterpolation.__createInterpolation({
          inputRange: [0, 1],
          outputRange: ['20deg', '30rad']
        })
      ).toThrow();
    });

    test('should round the alpha channel of a color to the nearest thousandth', () => {
      const interpolation = AnimatedInterpolation.__createInterpolation({
        inputRange: [0, 1],
        outputRange: ['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 1)']
      });

      expect(interpolation(1e-12)).toBe('rgba(0, 0, 0, 0)');
      expect(interpolation(2 / 3)).toBe('rgba(0, 0, 0, 0.667)');
    });
  });

  describe('sequence and loop', () => {
    test('supports restarting sequence after it was stopped during execution', () => {
      const anim1 = createMockAnimation();
      const anim2 = createMockAnimation();
      const cb = vi.fn();

      const seq = AnimatedImplementation.sequence([anim1, anim2]);

      seq.start(cb);

      const callback1 = anim1.start.mock.calls[0]?.[0];
      assert(callback1 != null);
      callback1({ finished: true });

      seq.stop();

      // anim1 should be finished so anim2 should also start
      expect(anim1.start).toHaveBeenCalledOnce();
      expect(anim2.start).toHaveBeenCalledOnce();

      seq.start(cb);

      // after restart the sequence should resume from the anim2
      expect(anim1.start).toHaveBeenCalledOnce();
      expect(anim2.start).toHaveBeenCalledTimes(2);
    });

    test('supports restarting sequence after it was finished without a reset', () => {
      const anim1 = createMockAnimation();
      const anim2 = createMockAnimation();
      const cb = vi.fn();

      const seq = AnimatedImplementation.sequence([anim1, anim2]);

      seq.start(cb);
      const callback1 = anim1.start.mock.calls[0]?.[0];
      assert(callback1 != null);
      callback1({ finished: true });

      const callback2 = anim2.start.mock.calls[0]?.[0];
      assert(callback2 != null);
      callback2({ finished: true });

      // sequence should be finished
      expect(cb).toHaveBeenCalledWith({ finished: true });

      seq.start(cb);

      // sequence should successfully restart from the anim1
      expect(anim1.start).toHaveBeenCalledTimes(2);
      expect(anim2.start).toHaveBeenCalledOnce();
    });

    test('restarts sequence normally in a loop if resetBeforeIteration is false', () => {
      const anim1 = createMockAnimation();
      const anim2 = createMockAnimation();
      const seq = AnimatedImplementation.sequence([anim1, anim2]);

      const loop = AnimatedImplementation.loop(seq, {
        resetBeforeIteration: false
      });

      loop.start();

      expect(anim1.start).toHaveBeenCalledOnce();

      const callback1 = anim1.start.mock.calls[0]?.[0];
      assert(callback1 != null);
      callback1({ finished: true });

      expect(anim2.start).toHaveBeenCalledOnce();

      const callback2 = anim2.start.mock.calls[0]?.[0];
      assert(callback2 != null);
      callback2({ finished: true });

      // after anim2 is finished, the sequence is finished,
      // hence the loop iteration is finished, so the next iteration starts
      expect(anim1.start).toHaveBeenCalledTimes(2);
    });
  });

  describe('createAnimatedComponent', () => {
    test('keeps the same animated nodes when a value updates', () => {
      const value = new Animated.Value(0);
      const ref = createRef<ComponentRef<typeof Animated.View>>();

      const { container } = render(
        <Animated.View ref={ref} style={{ opacity: value }} />
      );

      const children = [...value.__getChildren()];
      expect(children).toHaveLength(1);

      act(() => {
        value.setValue(0.5);
      });

      expect((container.firstChild as HTMLElement).style.opacity).toBe('0.5');
      expect(value.__getChildren()).toEqual(children);
      expect(value.__getChildren()[0]).toBe(children[0]);
      expect(ref.current).toBe(container.firstChild);
    });
  });
});
