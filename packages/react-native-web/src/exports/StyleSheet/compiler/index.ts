/**
 * Copyright (c) Nicolas Gallagher.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type { Nullable } from '../../../types';
import {
  PROPERTIES_STANDARD,
  preprocess,
  type PreprocessOptions
} from '../preprocess';
import createReactDOMStyle from './createReactDOMStyle';
import {
  getDeclarationValues,
  getFirstValue,
  isFallbackValue
} from './fallbackValue';
import hash from './hash';
import hyphenateStyleName from './hyphenateStyleName';
import { normalizeValueWithProperty, type StyleValue } from './normalizeValue';

export type Style = Readonly<Record<string, Nullable<StyleValue>>>;
type Keyframes = Readonly<Record<string, Style>>;
type KeyframesValue = string | Keyframes;
type AnimationKeyframesValue = KeyframesValue | ReadonlyArray<KeyframesValue>;
type Rule = string;
type Rules = Array<Rule>;
type RulesData = [Rules, number];
type CompiledStyle = {
  $$css: true;
  [key: string]: string | Array<string> | boolean;
};
type CompilerOutput = [CompiledStyle, Array<RulesData>];

const cache = new Map<string, [string, RulesData]>();
const emptyObject = {};

const classicGroup = 1;
const atomicGroup = 3;
const customGroup: Record<string, number> = {
  borderColor: 2,
  borderRadius: 2,
  borderStyle: 2,
  borderWidth: 2,
  display: 2,
  flex: 2,
  inset: 2,
  margin: 2,
  overflow: 2,
  overscrollBehavior: 2,
  padding: 2,
  insetBlock: 2.1,
  insetInline: 2.1,
  marginInline: 2.1,
  marginBlock: 2.1,
  paddingInline: 2.1,
  paddingBlock: 2.1,
  borderBlockStartColor: 2.2,
  borderBlockStartStyle: 2.2,
  borderBlockStartWidth: 2.2,
  borderBlockEndColor: 2.2,
  borderBlockEndStyle: 2.2,
  borderBlockEndWidth: 2.2,
  borderInlineStartColor: 2.2,
  borderInlineStartStyle: 2.2,
  borderInlineStartWidth: 2.2,
  borderInlineEndColor: 2.2,
  borderInlineEndStyle: 2.2,
  borderInlineEndWidth: 2.2,
  borderEndStartRadius: 2.2,
  borderEndEndRadius: 2.2,
  borderStartStartRadius: 2.2,
  borderStartEndRadius: 2.2,
  insetBlockEnd: 2.2,
  insetBlockStart: 2.2,
  insetInlineEnd: 2.2,
  insetInlineStart: 2.2,
  marginBlockStart: 2.2,
  marginBlockEnd: 2.2,
  marginInlineStart: 2.2,
  marginInlineEnd: 2.2,
  paddingBlockStart: 2.2,
  paddingBlockEnd: 2.2,
  paddingInlineStart: 2.2,
  paddingInlineEnd: 2.2
};

const borderTopLeftRadius = 'borderTopLeftRadius';
const borderTopRightRadius = 'borderTopRightRadius';
const borderBottomLeftRadius = 'borderBottomLeftRadius';
const borderBottomRightRadius = 'borderBottomRightRadius';
const borderLeftColor = 'borderLeftColor';
const borderLeftStyle = 'borderLeftStyle';
const borderLeftWidth = 'borderLeftWidth';
const borderRightColor = 'borderRightColor';
const borderRightStyle = 'borderRightStyle';
const borderRightWidth = 'borderRightWidth';
const right = 'right';
const marginLeft = 'marginLeft';
const marginRight = 'marginRight';
const paddingLeft = 'paddingLeft';
const paddingRight = 'paddingRight';
const left = 'left';

// Map of LTR property names to their BiDi equivalent.
const PROPERTIES_FLIP: Record<string, string> = {
  [borderTopLeftRadius]: borderTopRightRadius,
  [borderTopRightRadius]: borderTopLeftRadius,
  [borderBottomLeftRadius]: borderBottomRightRadius,
  [borderBottomRightRadius]: borderBottomLeftRadius,
  [borderLeftColor]: borderRightColor,
  [borderLeftStyle]: borderRightStyle,
  [borderLeftWidth]: borderRightWidth,
  [borderRightColor]: borderLeftColor,
  [borderRightStyle]: borderLeftStyle,
  [borderRightWidth]: borderLeftWidth,
  [left]: right,
  [marginLeft]: marginRight,
  [marginRight]: marginLeft,
  [paddingLeft]: paddingRight,
  [paddingRight]: paddingLeft,
  [right]: left
};

// Map of I18N property names to their LTR equivalent.
const PROPERTIES_I18N: Record<string, string> = {
  borderStartStartRadius: borderTopLeftRadius,
  borderStartEndRadius: borderTopRightRadius,
  borderEndStartRadius: borderBottomLeftRadius,
  borderEndEndRadius: borderBottomRightRadius,
  borderInlineStartColor: borderLeftColor,
  borderInlineStartStyle: borderLeftStyle,
  borderInlineStartWidth: borderLeftWidth,
  borderInlineEndColor: borderRightColor,
  borderInlineEndStyle: borderRightStyle,
  borderInlineEndWidth: borderRightWidth,
  insetInlineEnd: right,
  insetInlineStart: left,
  marginInlineStart: marginLeft,
  marginInlineEnd: marginRight,
  paddingInlineStart: paddingLeft,
  paddingInlineEnd: paddingRight
};

const PROPERTIES_VALUE = new Set(['clear', 'float', 'textAlign']);

// Maps of I18N property names and React Native aliases to their hyphenated
// LTR and RTL equivalent, for transitionProperty values.
const TRANSITION_PROPERTIES_LTR: Record<string, string> = {};
const TRANSITION_PROPERTIES_RTL: Record<string, string> = {};

for (const prop of [
  ...Object.keys(PROPERTIES_I18N),
  ...Object.keys(PROPERTIES_STANDARD)
]) {
  const ltrProp = PROPERTIES_I18N[PROPERTIES_STANDARD[prop] ?? prop];

  if (ltrProp != null) {
    const ltrName = hyphenateStyleName(ltrProp);
    const rtlName = hyphenateStyleName(PROPERTIES_FLIP[ltrProp]);

    [prop, hyphenateStyleName(prop)].forEach((name) => {
      TRANSITION_PROPERTIES_LTR[name] = ltrName;
      TRANSITION_PROPERTIES_RTL[name] = rtlName;
    });
  }
}

function localizeTransitionProperty(
  value: StyleValue,
  isRTL?: boolean
): string {
  const map = isRTL ? TRANSITION_PROPERTIES_RTL : TRANSITION_PROPERTIES_LTR;

  return (Array.isArray(value) ? value.join(', ') : String(value))
    .split(',')
    .map((name) => {
      const trimmedName = name.trim();
      return map[trimmedName] ?? trimmedName;
    })
    .join(', ');
}

export function atomic(style: Style): CompilerOutput {
  const compiledStyle: CompiledStyle = { $$css: true };
  const compiledRules: Array<RulesData> = [];

  function atomicCompile(
    srcProp: string,
    prop: string,
    value: StyleValue
  ): string {
    const valueString = stringifyValueWithProperty(value, prop);
    const valueKey = prop + valueString;
    // Logical properties compile to physical properties with a different
    // order, so they can't share a class name with the physical property
    const cacheKey = srcProp !== prop ? srcProp + valueKey : valueKey;
    const cachedResult = cache.get(cacheKey);
    let identifier;
    if (cachedResult != null) {
      identifier = cachedResult[0];
      compiledRules.push(cachedResult[1]);
    } else {
      const v = srcProp !== prop ? valueKey : valueString;
      identifier = createIdentifier('r', srcProp, v);
      const order = customGroup[srcProp] || atomicGroup;
      const rules = createAtomicRules(identifier, prop, value);
      const orderedRules: RulesData = [rules, order];
      compiledRules.push(orderedRules);
      cache.set(cacheKey, [identifier, orderedRules]);
    }
    return identifier;
  }

  Object.keys(style)
    .sort()
    .forEach((srcProp) => {
      const value = style[srcProp];
      if (value != null) {
        let localizeableValue: string | Array<string> | undefined;
        // BiDi flip values
        if (PROPERTIES_VALUE.has(srcProp)) {
          const left = atomicCompile(srcProp, srcProp, 'left');
          const right = atomicCompile(srcProp, srcProp, 'right');
          if (value === 'start') {
            localizeableValue = [left, right];
          } else if (value === 'end') {
            localizeableValue = [right, left];
          }
        }
        // BiDi flip properties
        const propPolyfill = PROPERTIES_I18N[srcProp];
        if (propPolyfill != null) {
          const ltr = atomicCompile(srcProp, propPolyfill, value);
          const rtl = atomicCompile(
            srcProp,
            PROPERTIES_FLIP[propPolyfill],
            value
          );
          localizeableValue = [ltr, rtl];
        }
        // BiDi flip transitionProperty value
        if (srcProp === 'transitionProperty') {
          const ltrValue = localizeTransitionProperty(value, false);
          const rtlValue = localizeTransitionProperty(value, true);
          if (ltrValue !== rtlValue) {
            const ltr = atomicCompile(srcProp, srcProp, ltrValue);
            const rtl = atomicCompile(srcProp, srcProp, rtlValue);
            localizeableValue = [ltr, rtl];
          }
        }

        if (localizeableValue == null) {
          localizeableValue = atomicCompile(srcProp, srcProp, value);
        } else {
          compiledStyle['$$css$localize'] = true;
        }

        compiledStyle[srcProp] = localizeableValue;
      }
    });

  return [compiledStyle, compiledRules];
}

/**
 * Compile simple style object to classic CSS rules.
 * No support for 'placeholderTextColor', 'scrollbarWidth', or 'pointerEvents'.
 */
export function classic(style: Style, name: string): CompilerOutput {
  const compiledStyle: CompiledStyle = { $$css: true };
  const compiledRules: Rules = [];

  const { animationKeyframes, ...rest } = style;
  const identifier = createIdentifier('css', name, JSON.stringify(style));
  const selector = `.${identifier}`;
  let animationName;
  if (animationKeyframes != null) {
    const [animationNames, keyframesRules] = processKeyframesValue(
      animationKeyframes as AnimationKeyframesValue
    );
    animationName = animationNames.join(',');
    compiledRules.push(...keyframesRules);
  }
  const block = createDeclarationBlock({ ...rest, animationName });
  compiledRules.push(`${selector}${block}`);

  compiledStyle[identifier] = identifier;
  return [compiledStyle, [[compiledRules, classicGroup]]];
}

/**
 * Compile simple style object to inline DOM styles.
 * No support for 'animationKeyframes', 'placeholderTextColor', 'scrollbarWidth', or 'pointerEvents'.
 */
export function inline(
  originalStyle: Readonly<Record<string, unknown>>,
  isRTL?: boolean
): Record<string, unknown> {
  const style = originalStyle || emptyObject;
  const frozenProps: Record<string, boolean> = {};
  const nextStyle: Record<string, unknown> = {};

  for (const originalProp in style) {
    const originalValue = style[originalProp];
    let prop = originalProp;
    let value = originalValue;

    if (
      !Object.prototype.hasOwnProperty.call(style, originalProp) ||
      originalValue == null
    ) {
      continue;
    }

    // BiDi flip values
    if (PROPERTIES_VALUE.has(originalProp)) {
      if (originalValue === 'start') {
        value = isRTL ? 'right' : 'left';
      } else if (originalValue === 'end') {
        value = isRTL ? 'left' : 'right';
      }
    }
    // BiDi flip properties
    const propPolyfill = PROPERTIES_I18N[originalProp];
    if (propPolyfill != null) {
      prop = isRTL ? PROPERTIES_FLIP[propPolyfill] : propPolyfill;
    }
    // BiDi flip transitionProperty value
    if (originalProp === 'transitionProperty') {
      value = localizeTransitionProperty(originalValue as StyleValue, isRTL);
    }

    // Create finalized style
    if (!frozenProps[prop]) {
      nextStyle[prop] = value;
    }

    if (prop === originalProp) {
      frozenProps[prop] = true;
    }
  }

  return createReactDOMStyle(nextStyle, true);
}

/**
 * Create a value string that normalizes different input values with a common
 * output.
 */
function stringifyValueWithProperty(
  value: StyleValue,
  property: string
): string {
  if (isFallbackValue(value)) {
    return value.$$fallbacks
      .map((item) => stringifyValueWithProperty(item as StyleValue, property))
      .join(';');
  }

  // e.g., 0 => '0px', 'black' => 'rgba(0,0,0,1)'
  const normalizedValue = normalizeValueWithProperty(value, property);

  return typeof normalizedValue !== 'string'
    ? JSON.stringify(normalizedValue || '')
    : normalizedValue;
}

/**
 * Create the Atomic CSS rules needed for a given StyleSheet rule.
 * Translates StyleSheet declarations to CSS.
 */
function createAtomicRules(
  identifier: string,
  property: string,
  value: StyleValue
): Rules {
  const rules: Rules = [];
  const selector = `.${identifier}`;

  // Handle non-standard properties and object values that require multiple
  // CSS rules to be created.
  switch (property) {
    case 'animationKeyframes': {
      const [animationNames, keyframesRules] = processKeyframesValue(
        value as AnimationKeyframesValue
      );
      const block = createDeclarationBlock({
        animationName: animationNames.join(',')
      });
      rules.push(`${selector}${block}`, ...keyframesRules);
      break;
    }

    // Equivalent to using '::placeholder'
    case 'placeholderTextColor': {
      const block = createDeclarationBlock({ color: value, opacity: 1 });
      rules.push(`${selector}::placeholder${block}`);
      break;
    }

    // Polyfill for additional 'pointer-events' values
    // See d13f78622b233a0afc0c7a200c0a0792c8ca9e58
    // See https://reactnative.dev/docs/view#pointerevents
    case 'pointerEvents': {
      let finalValue = value;
      if (value === 'auto') {
        finalValue = 'auto!important';
      } else if (value === 'none') {
        finalValue = 'none!important';
        const block = createDeclarationBlock({ pointerEvents: 'none' });
        rules.push(`${selector}>* ${block}`);
      } else if (value === 'box-none') {
        finalValue = 'none!important';
        const block = createDeclarationBlock({ pointerEvents: 'auto' });
        rules.push(`${selector}>* ${block}`);
      } else if (value === 'box-only') {
        finalValue = 'auto!important';
        const block = createDeclarationBlock({ pointerEvents: 'none' });
        rules.push(`${selector}>* ${block}`);
      }
      const block = createDeclarationBlock({ pointerEvents: finalValue });
      rules.push(`${selector}${block}`);
      break;
    }

    // Polyfill for draft spec
    // https://drafts.csswg.org/css-scrollbars-1/
    case 'scrollbarWidth': {
      if (getFirstValue(value) === 'none') {
        rules.push(`${selector}::-webkit-scrollbar{display:none}`);
      }
      const block = createDeclarationBlock({ scrollbarWidth: value });
      rules.push(`${selector}${block}`);
      break;
    }

    default: {
      const block = createDeclarationBlock({ [property]: value });
      rules.push(`${selector}${block}`);
      break;
    }
  }

  return rules;
}

/**
 * Creates a CSS declaration block from a StyleSheet object.
 */
function createDeclarationBlock(style: Style): string {
  const domStyle = createReactDOMStyle(style);
  const declarationsString = Object.keys(domStyle)
    .map((property) => {
      const value = domStyle[property];
      const prop = hyphenateStyleName(property);
      // { width: firstThatWorks('stretch', '-webkit-fill-available') }
      // => width:-webkit-fill-available;width:stretch
      if (isFallbackValue(value)) {
        return getDeclarationValues(value.$$fallbacks)
          .map((v) => `${prop}:${v}`)
          .join(';');
      } else {
        return `${prop}:${value}`;
      }
    })
    // Once properties are hyphenated, this will put the vendor
    // prefixed and short-form properties first in the list.
    .sort()
    .join(';');

  return `{${declarationsString};}`;
}

/**
 * An identifier is associated with a unique set of styles.
 */
function createIdentifier(prefix: string, name: string, key: string): string {
  const hashedString = hash(name + key);
  return process.env.NODE_ENV !== 'production'
    ? `${prefix}-${name}-${hashedString}`
    : `${prefix}-${hashedString}`;
}

const keyframesPreprocessOptions: PreprocessOptions = {
  fallbacks: true
};

/**
 * Create individual CSS keyframes rules.
 */
function createKeyframes(keyframes: Keyframes): [string, Rules] {
  const identifier = createIdentifier(
    'r',
    'animation',
    JSON.stringify(keyframes)
  );

  const steps =
    '{' +
    Object.keys(keyframes)
      .map((stepName) => {
        const rule = preprocess(
          keyframes[stepName],
          keyframesPreprocessOptions
        );

        const block = createDeclarationBlock(rule);
        return `${stepName}${block}`;
      })
      .join('') +
    '}';

  const rules = [`@keyframes ${identifier}${steps}`];
  return [identifier, rules];
}

/**
 * Create CSS keyframes rules and names from a StyleSheet keyframes object.
 */
function processKeyframesValue(
  keyframesValue: AnimationKeyframesValue
): [Array<string>, Rules] {
  if (typeof keyframesValue === 'number') {
    throw new Error(`Invalid CSS keyframes type: ${typeof keyframesValue}`);
  }

  const animationNames: Array<string> = [];
  const rules: Rules = [];
  const value = Array.isArray(keyframesValue)
    ? keyframesValue
    : [keyframesValue];

  value.forEach((keyframes) => {
    if (typeof keyframes === 'string') {
      // Support external animation libraries (identifiers only)
      animationNames.push(keyframes);
    } else {
      // Create rules for each of the keyframes
      const [identifier, keyframesRules] = createKeyframes(keyframes);
      animationNames.push(identifier);
      rules.push(...keyframesRules);
    }
  });

  return [animationNames, rules];
}
