/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { renderHook } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

import useAnimatedColor from '..';
import Animated from '../../Animated';

describe('useAnimatedColor', () => {
  test('returns an Animated.Color with the initial value', () => {
    const { result } = renderHook(() =>
      useAnimatedColor({ r: 255, g: 0, b: 0, a: 1 })
    );
    expect(result.current).toBeInstanceOf(Animated.Color);
    expect(result.current.__getValue()).toBe('rgba(255, 0, 0, 1)');
  });

  test('accepts a color string', () => {
    const { result } = renderHook(() => useAnimatedColor('red'));
    expect(result.current.__getValue()).toBe('rgba(255, 0, 0, 1)');
  });

  test('returns the same instance across rerenders', () => {
    const { result, rerender } = renderHook(
      ({
        inputValue
      }: {
        inputValue: Parameters<typeof useAnimatedColor>[0];
      }) => useAnimatedColor(inputValue),
      { initialProps: { inputValue: { r: 0, g: 0, b: 0, a: 1 } } }
    );
    const first = result.current;
    rerender({ inputValue: { r: 255, g: 255, b: 255, a: 1 } });
    expect(result.current).toBe(first);
    expect(result.current.__getValue()).toBe('rgba(0, 0, 0, 1)');
  });
});
