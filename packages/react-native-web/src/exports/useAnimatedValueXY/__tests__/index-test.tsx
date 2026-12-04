/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { renderHook } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

import useAnimatedValueXY from '..';
import Animated from '../../Animated';

describe('useAnimatedValueXY', () => {
  test('returns an Animated.ValueXY with the initial value', () => {
    const { result } = renderHook(() => useAnimatedValueXY({ x: 1, y: 2 }));
    expect(result.current).toBeInstanceOf(Animated.ValueXY);
    expect(result.current.__getValue()).toEqual({ x: 1, y: 2 });
  });

  test('returns the same instance across rerenders', () => {
    const { result, rerender } = renderHook(
      ({ initialValue }) => useAnimatedValueXY(initialValue),
      { initialProps: { initialValue: { x: 0, y: 0 } } }
    );
    const first = result.current;
    rerender({ initialValue: { x: 10, y: 10 } });
    expect(result.current).toBe(first);
    expect(result.current.__getValue()).toEqual({ x: 0, y: 0 });
  });
});
