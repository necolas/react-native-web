/**
 * Copyright (c) Nicolas Gallagher.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';

import useAppState from '..';
import AppState from '../../AppState';

function setVisibilityState(state: DocumentVisibilityState) {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state);
  document.dispatchEvent(new Event('visibilitychange'));
}

describe('useAppState', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('keeps its subscription active across rerenders', () => {
    const remove = vi.fn();
    const addEventListener = vi
      .spyOn(AppState, 'addEventListener')
      .mockReturnValue({ remove });

    const { rerender, unmount } = renderHook(() => useAppState());
    expect(addEventListener).toHaveBeenCalledOnce();
    expect(remove).not.toHaveBeenCalled();

    rerender();
    expect(addEventListener).toHaveBeenCalledOnce();
    expect(remove).not.toHaveBeenCalled();

    unmount();
    expect(remove).toHaveBeenCalledOnce();
  });

  test('updates when the page visibility changes', () => {
    const { result } = renderHook(() => useAppState());
    expect(result.current).toBe('active');

    act(() => {
      setVisibilityState('hidden');
    });
    expect(result.current).toBe('background');

    act(() => {
      setVisibilityState('visible');
    });
    expect(result.current).toBe('active');
  });
});
