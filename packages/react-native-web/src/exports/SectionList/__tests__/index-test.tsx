/**
 * Copyright (c) Nicolas Gallagher.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { render } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';

import SectionList from '..';
import VirtualizedList from '../../VirtualizedList';

const ITEM_HEIGHT = 100;

const sections = [
  { title: 's1', data: ['i1.1', 'i1.2', 'i1.3'] },
  { title: 's2', data: ['i2.1', 'i2.2', 'i2.3'] }
];

function renderSectionList(stickySectionHeadersEnabled: boolean) {
  const ref = createRef<SectionList<(typeof sections)[number]>>();

  const scrollToIndex = vi
    .spyOn(VirtualizedList.prototype, 'scrollToIndex')
    .mockImplementation(() => {});

  render(
    <SectionList
      getItemLayout={(_data: unknown, index: number) => ({
        index,
        length: ITEM_HEIGHT,
        offset: ITEM_HEIGHT * index
      })}
      ref={ref}
      renderItem={() => null}
      sections={sections}
      stickySectionHeadersEnabled={stickySectionHeadersEnabled}
    />
  );

  return { ref, scrollToIndex };
}

describe('components/SectionList', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('scrollToLocation', () => {
    test.each([
      [{ sectionIndex: 0, itemIndex: 0 }, 1],
      [{ sectionIndex: 0, itemIndex: 2 }, 3],
      [{ sectionIndex: 1, itemIndex: 0 }, 6],
      [{ sectionIndex: 1, itemIndex: 1 }, 7]
    ])('skips the section header for %o', (location, index) => {
      const { ref, scrollToIndex } = renderSectionList(false);
      ref.current?.scrollToLocation(location);

      expect(scrollToIndex).toHaveBeenCalledWith({
        ...location,
        index,
        viewOffset: 0
      });
    });

    test('adds the sticky header height to the first item', () => {
      const { ref, scrollToIndex } = renderSectionList(true);

      ref.current?.scrollToLocation({
        sectionIndex: 1,
        itemIndex: 0,
        viewOffset: 10
      });

      expect(scrollToIndex).toHaveBeenCalledWith({
        sectionIndex: 1,
        itemIndex: 0,
        index: 6,
        viewOffset: 10 + ITEM_HEIGHT
      });
    });
  });
});
