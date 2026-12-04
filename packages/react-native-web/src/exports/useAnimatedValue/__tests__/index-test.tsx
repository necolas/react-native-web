/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { renderHook } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

import useAnimatedValue from '..';
import Animated from '../../Animated';

describe('useAnimatedValue', () => {
  test('returns an Animated.Value with the initial value', () => {
    const { result } = renderHook(() => useAnimatedValue(5));
    expect(result.current).toBeInstanceOf(Animated.Value);
    expect(result.current.__getValue()).toBe(5);
  });

  test('returns the same instance across rerenders', () => {
    const { result, rerender } = renderHook(
      ({ initialValue }) => useAnimatedValue(initialValue),
      { initialProps: { initialValue: 0 } }
    );
    const first = result.current;
    rerender({ initialValue: 10 });
    expect(result.current).toBe(first);
    expect(result.current.__getValue()).toBe(0);
  });
});
