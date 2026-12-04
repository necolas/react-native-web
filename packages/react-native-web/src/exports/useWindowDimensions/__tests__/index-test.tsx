/**
 * Copyright (c) Nicolas Gallagher.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { act, render, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';

import useWindowDimensions from '..';

function Component() {
  const { width, height } = useWindowDimensions();
  return <div>{`${width}x${height}`}</div>;
}

describe('useWindowDimensions', () => {
  const { innerWidth, innerHeight } = window;

  afterEach(() => {
    act(() => {
      window.innerWidth = innerWidth;
      window.innerHeight = innerHeight;
      window.dispatchEvent(new Event('resize'));
    });
  });

  test('returns the window dimensions', () => {
    const { result } = renderHook(() => useWindowDimensions());
    expect(result.current).toMatchObject({
      width: innerWidth,
      height: innerHeight
    });
  });

  test('updates when the window is resized', () => {
    const { result } = renderHook(() => useWindowDimensions());
    act(() => {
      window.innerWidth = 320;
      window.innerHeight = 480;
      window.dispatchEvent(new Event('resize'));
    });
    expect(result.current).toMatchObject({ width: 320, height: 480 });
  });

  test('matches the server HTML during hydration', () => {
    const container = document.createElement('div');
    container.innerHTML = '<div>0x0</div>';
    document.body.appendChild(container);
    const onRecoverableError = vi.fn();

    render(<Component />, { container, hydrate: true, onRecoverableError });

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(container.textContent).toBe(`${innerWidth}x${innerHeight}`);
  });
});
