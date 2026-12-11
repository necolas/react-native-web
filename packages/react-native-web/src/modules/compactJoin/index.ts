/**
 * Copyright (c) Nicolas Gallagher.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { Nullable } from '../../types';

export default function compactJoin(
  items: ReadonlyArray<Nullable<string>>,
  separator: string
): string {
  let acc = '';

  for (const item of items) {
    if (item != null && item !== '') {
      acc = acc === '' ? item : acc + separator + item;
    }
  }

  return acc;
}
