/**
 * Copyright (c) Nicolas Gallagher.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { NonEmptyReadonlyArray } from '../../../types';

// First value has the highest priority
type FallbackValue = {
  readonly $$fallbacks: ReadonlyArray<unknown>;
};

type FallbackItem = string | number | object;

const VAR_PATTERN = /^var\(\s*--[^,()]+\)$/;

// Uses the first value the browser supports
export function firstThatWorks<
  const T extends NonEmptyReadonlyArray<FallbackItem>
>(...values: T): T[number] {
  return { $$fallbacks: values };
}

export function isFallbackValue(value: unknown): value is FallbackValue {
  return (
    typeof value === 'object' &&
    value != null &&
    Array.isArray((value as FallbackValue).$$fallbacks)
  );
}

export function getFirstValue<T>(value: T): T {
  return isFallbackValue(value) ? (value.$$fallbacks[0] as T) : value;
}

// Flattens, dedupes, drops nullish. Unwraps a single value.
function mergeFallbacks(values: ReadonlyArray<unknown>): unknown {
  const flatValues: Array<unknown> = [];

  for (const value of values) {
    const list = isFallbackValue(value) ? value.$$fallbacks : [value];

    for (const item of list) {
      if (item != null && !flatValues.includes(item)) {
        flatValues.push(item);
      }
    }
  }

  return flatValues.length > 1 ? { $$fallbacks: flatValues } : flatValues[0];
}

// Applies fn to each value of style[prop] on its own, then groups the values
// of each property
export function resolveFallbacks(
  style: Readonly<Record<string, unknown>>,
  prop: string,
  fn: (style: Record<string, unknown>) => Record<string, unknown>
): Record<string, unknown> {
  const result: Record<string, unknown> = {};

  for (const item of (style[prop] as FallbackValue).$$fallbacks) {
    const itemStyle = fn({ [prop]: item });

    for (const key in itemStyle) {
      // Properties of the original style take precedence
      if (key === prop || style[key] == null) {
        const value = mergeFallbacks([result[key], itemStyle[key]]);

        if (value != null) {
          result[key] = value;
        }
      }
    }
  }

  return result;
}

// Last value wins. Browsers accept any var() at parse time, so var() values
// chain with the next value and the rest is dropped:
// ['red', 'var(--a)', 'var(--b)', 'blue', 'green']
// => ['var(--a, var(--b, blue))', 'red']
export function getDeclarationValues(
  values: ReadonlyArray<unknown>
): Array<string> {
  const declarations: Array<string> = [];
  const chain: Array<string> = [];

  for (const value of values) {
    const item = String(value);

    if (VAR_PATTERN.test(item)) {
      chain.push(item);
    } else if (chain.length > 0) {
      chain.push(item);
      break;
    } else {
      declarations.push(item);
    }
  }

  if (chain.length > 0) {
    declarations.push(
      chain.reduceRight(
        (fallback, item) => `${item.slice(0, -1)}, ${fallback})`
      )
    );
  }

  return declarations.reverse();
}
