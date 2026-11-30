/**
 * Copyright (c) Nicolas Gallagher.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import valueParser from 'postcss-value-parser';

import { isFallbackValue } from './compiler/fallbackValue';

const invalidShortforms = new Set([
  'background',
  'borderBottom',
  'borderLeft',
  'borderRight',
  'borderTop',
  'font',
  'grid',
  'outline',
  'textDecoration'
]);

const invalidMultiValueShortforms = new Set([
  'borderColor',
  'borderRadius',
  'borderStyle',
  'borderWidth',
  'flex',
  'inset',
  'insetBlock',
  'insetInline',
  'margin',
  'marginBlock',
  'marginHorizontal',
  'marginInline',
  'marginVertical',
  'overflow',
  'overscrollBehavior',
  'padding',
  'paddingBlock',
  'paddingHorizontal',
  'paddingInline',
  'paddingVertical'
]);

export function validate(obj: Record<string, unknown>) {
  for (const k in obj) {
    const prop = k.trim();
    const value = obj[prop];
    let isInvalid = false;

    if (value === null) {
      continue;
    }

    if (isFallbackValue(value)) {
      isInvalid = value.$$fallbacks.some((item) => {
        const itemStyle = { [prop]: item };
        validate(itemStyle);
        return !(prop in itemStyle);
      });
    } else if (typeof value === 'string' && value.indexOf('!important') > -1) {
      console.error(
        `Invalid style declaration "${prop}:${value}". Values cannot include "!important"`
      );
      isInvalid = true;
    } else {
      let suggestion = '';
      if (prop === 'animation' || prop === 'animationName') {
        suggestion = 'Did you mean "animationKeyframes"?';
        isInvalid = true;
      } else if (prop === 'direction') {
        suggestion = 'Did you mean "writingDirection"?';
        isInvalid = true;
      } else if (invalidShortforms.has(prop)) {
        suggestion = 'Please use long-form properties.';
        isInvalid = true;
      } else if (invalidMultiValueShortforms.has(prop)) {
        if (typeof value === 'string' && valueParser(value).nodes.length > 1) {
          suggestion = `Value is "${value}" but only single values are supported.`;
          isInvalid = true;
        }
      }
      if (suggestion !== '') {
        console.error(`Invalid style property of "${prop}". ${suggestion}`);
      }
    }

    if (isInvalid) {
      delete obj[k];
    }
  }
}
