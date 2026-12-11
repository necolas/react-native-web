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

function getSuggestion(prop: string, value: unknown): string | undefined {
  if (prop === 'animation' || prop === 'animationName') {
    return 'Did you mean "animationKeyframes"?';
  }
  if (prop === 'direction') {
    return 'Did you mean "writingDirection"?';
  }
  if (invalidShortforms.has(prop)) {
    return 'Please use long-form properties.';
  }
  if (
    invalidMultiValueShortforms.has(prop) &&
    typeof value === 'string' &&
    valueParser(value).nodes.length > 1
  ) {
    return `Value is "${value}" but only single values are supported.`;
  }
  return undefined;
}

function isValid(prop: string, value: unknown): boolean {
  if (value === null) {
    return true;
  }
  if (isFallbackValue(value)) {
    return value.$$fallbacks.every((item) => isValid(prop, item));
  }
  if (typeof value === 'string' && value.includes('!important')) {
    console.error(
      `Invalid style declaration "${prop}:${value}". Values cannot include "!important"`
    );
    return false;
  }
  const suggestion = getSuggestion(prop, value);
  if (suggestion == null) {
    return true;
  }
  console.error(`Invalid style property of "${prop}". ${suggestion}`);
  return false;
}

export function validate(obj: Record<string, unknown>) {
  for (const key in obj) {
    const prop = key.trim();
    if (!isValid(prop, obj[prop])) {
      // oxlint-disable-next-line typescript/no-dynamic-delete
      delete obj[key];
    }
  }
}
