/**
 * Copyright (c) Nicolas Gallagher.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { describe, expect, test } from 'vitest';

import compactJoin from '..';

describe('modules/compactJoin', () => {
  test('joins items with the separator', () => {
    expect(compactJoin(['a', 'b', 'c'], ', ')).toEqual('a, b, c');
  });

  test('skips null, undefined and empty items', () => {
    expect(compactJoin([null, 'a', undefined, '', 'b', null], ' ')).toEqual(
      'a b'
    );
  });

  test('returns an empty string when no item is left', () => {
    expect(compactJoin([], ' ')).toEqual('');
    expect(compactJoin([null, undefined, ''], ' ')).toEqual('');
  });
});
