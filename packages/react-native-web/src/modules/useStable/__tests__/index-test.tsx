/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { renderHook } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

import useStable from '..';

describe('useStable', () => {
  test('correctly sets the initial value', () => {
    const { result } = renderHook(() => useStable(() => 5));
    expect(result.current).toBe(5);
  });

  test('does not change the value', () => {
    let counter = 0;
    const initialValueCallback = () => counter++;
    const { result, rerender } = renderHook(() =>
      useStable(initialValueCallback)
    );
    expect(result.current).toBe(0);
    rerender();
    expect(result.current).toBe(0);
  });

  test('only calls the callback once', () => {
    let counter = 0;
    const initialValueCallback = () => counter++;
    const { rerender } = renderHook(() => useStable(initialValueCallback));
    expect(counter).toBe(1);
    rerender();
    expect(counter).toBe(1);
  });

  test('does not change the value if the callback initially returns null', () => {
    let counter = 0;
    const initialValueCallback = () => {
      if (counter === 0) {
        counter++;
        return null;
      }
      return counter++;
    };
    const { result, rerender } = renderHook(() =>
      useStable(initialValueCallback)
    );
    expect(result.current).toBeNull();
    rerender();
    expect(result.current).toBeNull();
  });
});
