/**
 * Copyright (c) Nicolas Gallagher.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import compactJoin from '../../modules/compactJoin';
import type { Nullable } from '../../types';
import type {
  BackgroundImageValue,
  BackgroundPositionValue,
  BackgroundRepeatValue,
  BackgroundSizeValue,
  FilterFunction,
  GradientColorStop
} from '../View/types';
import {
  getFirstValue,
  isFallbackValue,
  resolveFallbacks
} from './compiler/fallbackValue';
import normalizeColor from './compiler/normalizeColor';
import normalizeValue, {
  normalizeValueWithProperty
} from './compiler/normalizeValue';

const emptyObject: Readonly<Record<string, never>> = {};

/**
 * Shadows
 */

const defaultOffset = { height: 0, width: 0 };

type ShadowOffset = {
  readonly height?: Nullable<number | string>;
  readonly width?: Nullable<number | string>;
};

type ShadowStyle = {
  readonly shadowColor?: Nullable<number | string>;
  readonly shadowOffset?: Nullable<ShadowOffset>;
  readonly shadowOpacity?: number | null;
  readonly shadowRadius?: Nullable<number | string>;
};

type TextShadowStyle = {
  readonly textShadowColor?: Nullable<number | string>;
  readonly textShadowOffset?: Nullable<ShadowOffset>;
  readonly textShadowRadius?: Nullable<number | string>;
};

type BoxShadow = {
  readonly offsetX?: Nullable<number | string>;
  readonly offsetY?: Nullable<number | string>;
  readonly blurRadius?: Nullable<number | string>;
  readonly spreadDistance?: Nullable<number | string>;
  readonly color?: number | string;
  readonly inset?: Nullable<boolean>;
};

type TransformStyle = Readonly<
  Record<string, number | string | ReadonlyArray<number>>
>;

export const createBoxShadowValue = (
  style: ShadowStyle
): string | undefined => {
  const shadowColor = getFirstValue(style.shadowColor);
  const shadowOffset = getFirstValue(style.shadowOffset);
  const shadowOpacity = getFirstValue(style.shadowOpacity);
  const shadowRadius = getFirstValue(style.shadowRadius);

  const { height, width } = shadowOffset || defaultOffset;
  const offsetX = normalizeValue(width);
  const offsetY = normalizeValue(height);
  const blurRadius = normalizeValue(shadowRadius || 0);
  const color = normalizeColor(shadowColor || 'black', shadowOpacity);
  if (
    color != null &&
    offsetX != null &&
    offsetY != null &&
    blurRadius != null
  ) {
    return `${offsetX} ${offsetY} ${blurRadius} ${color}`;
  }
};

const createTextShadowValue = (style: TextShadowStyle): string | undefined => {
  const textShadowColor = getFirstValue(style.textShadowColor);
  const textShadowOffset = getFirstValue(style.textShadowOffset);
  const textShadowRadius = getFirstValue(style.textShadowRadius);

  const { height, width } = textShadowOffset || defaultOffset;
  const radius = textShadowRadius || 0;
  const offsetX = normalizeValue(width);
  const offsetY = normalizeValue(height);
  const blurRadius = normalizeValue(radius);
  const color = normalizeColor(textShadowColor);

  if (
    color &&
    (height !== 0 || width !== 0 || radius !== 0) &&
    offsetX != null &&
    offsetY != null &&
    blurRadius != null
  ) {
    return `${offsetX} ${offsetY} ${blurRadius} ${color}`;
  }
};

// { offsetX: 1, offsetY: 2, blurRadius: 3, spreadDistance: 4, color: 'rgba(255, 0, 0)', inset: true }
// => 'rgba(255, 0, 0) 1px 2px 3px 4px inset'
const mapBoxShadow = (boxShadow: BoxShadow | string): string => {
  if (typeof boxShadow === 'string') {
    return boxShadow;
  }
  const offsetX = normalizeValue(boxShadow.offsetX) || 0;
  const offsetY = normalizeValue(boxShadow.offsetY) || 0;
  const blurRadius = normalizeValue(boxShadow.blurRadius) || 0;
  const spreadDistance = normalizeValue(boxShadow.spreadDistance) || 0;
  const color = normalizeColor(boxShadow.color) || 'black';
  const position = boxShadow.inset ? 'inset ' : '';
  return `${position}${offsetX} ${offsetY} ${blurRadius} ${spreadDistance} ${color}`;
};

// { top: 10, left: '20%' } => 'top 10px left 20%'
const mapBackgroundPosition = (position: BackgroundPositionValue): string =>
  Object.entries(position)
    .map(([edge, offset]) => `${edge} ${normalizeValue(offset)}`)
    .join(' ');

// { x: 'repeat', y: 'no-repeat' } => 'repeat no-repeat'
const mapBackgroundRepeat = ({ x, y }: BackgroundRepeatValue): string =>
  `${x} ${y}`;

// { x: 100, y: '50%' } => '100px 50%'
const mapBackgroundSize = ({ x, y }: BackgroundSizeValue): string =>
  `${normalizeValue(x)} ${normalizeValue(y)}`;

// Use the larger of x and y, as native does. Percentages fall back to the default radius.
// { x: 10, y: 40 } => '40px'
// { x: 10, y: '2em' } => 'max(10px, 2em)'
// { x: '50%', y: 10 } => undefined
const mapCircleRadius = ({ x, y }: BackgroundSizeValue): string | undefined => {
  if (typeof x === 'number' && typeof y === 'number') {
    return `${Math.max(x, y)}px`;
  }

  const radiusX = typeof x === 'number' ? `${x}px` : x;
  const radiusY = typeof y === 'number' ? `${y}px` : y;

  if (!radiusX.includes('%') && !radiusY.includes('%')) {
    return radiusX === radiusY ? radiusX : `max(${radiusX}, ${radiusY})`;
  }
};

// { color: 'red', positions: ['10%', '20%'] } => 'rgba(255,0,0,1.00) 10% 20%'
const mapColorStop = ({ color, positions }: GradientColorStop): string =>
  compactJoin(
    [
      color != null ? (normalizeColor(color) ?? color) : null,
      ...(positions ?? [])
    ],
    ' '
  );

// { type: 'linear-gradient', direction: 'to right', colorStops: [{ color: 'red' }, { color: 'blue' }] }
// => 'linear-gradient(to right, rgba(255,0,0,1.00), rgba(0,0,255,1.00))'
const mapBackgroundImage = (image: BackgroundImageValue): string => {
  const args: Array<string> = [];

  if (image.type === 'linear-gradient') {
    const { direction } = image;

    if (direction != null) {
      args.push(direction);
    }
  } else {
    const { shape, size, position } = image;

    const radius =
      typeof size === 'string'
        ? size
        : shape === 'circle'
          ? mapCircleRadius(size)
          : mapBackgroundSize(size);

    const shapeAndRadius = radius != null ? `${shape} ${radius}` : shape;
    args.push(`${shapeAndRadius} at ${mapBackgroundPosition(position)}`);
  }

  args.push(...image.colorStops.map(mapColorStop));
  return `${image.type}(${compactJoin(args, ', ')})`;
};

// { blur: 4 } => 'blur(4px)'
// { hueRotate: 90 } => 'hue-rotate(90deg)'
// { dropShadow: { offsetX: 1, offsetY: 2, color: 'red' } } => 'drop-shadow(1px 2px rgba(255,0,0,1.00))'
const mapFilter = (filter: FilterFunction): string => {
  if ('blur' in filter) {
    return `blur(${normalizeValue(filter.blur)})`;
  }

  if ('dropShadow' in filter) {
    const { dropShadow } = filter;

    if (typeof dropShadow === 'string') {
      return `drop-shadow(${dropShadow})`;
    }

    const { offsetX, offsetY, standardDeviation, color } = dropShadow;
    const args = [normalizeValue(offsetX), normalizeValue(offsetY)];

    if (standardDeviation != null) {
      args.push(normalizeValue(standardDeviation));
    }
    if (color != null) {
      args.push(normalizeColor(color) ?? color);
    }

    return `drop-shadow(${args.join(' ')})`;
  }

  if ('hueRotate' in filter) {
    const { hueRotate } = filter;
    const angle = typeof hueRotate === 'number' ? `${hueRotate}deg` : hueRotate;
    return `hue-rotate(${angle})`;
  }

  // brightness, contrast, grayscale, invert, opacity, saturate, sepia
  const entry = Object.entries(filter)[0];
  if (entry == null) {
    return '';
  }
  const [name, value] = entry;
  return `${name}(${value})`;
};

// { scale: 2 } => 'scale(2)'
// { translateX: 20 } => 'translateX(20px)'
// { matrix: [1,2,3,4,5,6] } => 'matrix(1,2,3,4,5,6)'
const mapTransform = (transform: TransformStyle): string => {
  const type = Object.keys(transform)[0];
  if (type == null) {
    return '';
  }
  const value = transform[type];
  if ((type === 'matrix' || type === 'matrix3d') && typeof value === 'object') {
    return `${type}(${value.join(',')})`;
  } else {
    const normalizedValue = normalizeValueWithProperty(value, type);
    return `${type}(${normalizedValue})`;
  }
};

const STYLISTIC_SETS: Record<string, string> = {
  'stylistic-one': "'ss01'",
  'stylistic-two': "'ss02'",
  'stylistic-three': "'ss03'",
  'stylistic-four': "'ss04'",
  'stylistic-five': "'ss05'",
  'stylistic-six': "'ss06'",
  'stylistic-seven': "'ss07'",
  'stylistic-eight': "'ss08'",
  'stylistic-nine': "'ss09'",
  'stylistic-ten': "'ss10'",
  'stylistic-eleven': "'ss11'",
  'stylistic-twelve': "'ss12'",
  'stylistic-thirteen': "'ss13'",
  'stylistic-fourteen': "'ss14'",
  'stylistic-fifteen': "'ss15'",
  'stylistic-sixteen': "'ss16'",
  'stylistic-seventeen': "'ss17'",
  'stylistic-eighteen': "'ss18'",
  'stylistic-nineteen': "'ss19'",
  'stylistic-twenty': "'ss20'"
};

const hasFeatures = (value: unknown): boolean =>
  value != null && value !== 'normal';

// Keep 'normal' and null to override an earlier style object
const mergeFontFeatureSettings = (a: unknown, b: unknown): unknown => {
  if (hasFeatures(a) && hasFeatures(b)) {
    return `${String(a)}, ${String(b)}`;
  }
  if (hasFeatures(b) || a === undefined) {
    return b;
  }
  return a;
};

export const PROPERTIES_STANDARD: Record<string, string> = {
  borderBottomEndRadius: 'borderEndEndRadius',
  borderBottomStartRadius: 'borderEndStartRadius',
  borderTopEndRadius: 'borderStartEndRadius',
  borderTopStartRadius: 'borderStartStartRadius',
  borderEndColor: 'borderInlineEndColor',
  borderEndWidth: 'borderInlineEndWidth',
  borderStartColor: 'borderInlineStartColor',
  borderStartWidth: 'borderInlineStartWidth',
  end: 'insetInlineEnd',
  marginEnd: 'marginInlineEnd',
  marginHorizontal: 'marginInline',
  marginStart: 'marginInlineStart',
  marginVertical: 'marginBlock',
  paddingEnd: 'paddingInlineEnd',
  paddingHorizontal: 'paddingInline',
  paddingStart: 'paddingInlineStart',
  paddingVertical: 'paddingBlock',
  start: 'insetInlineStart'
};

// Properties that always use the first fallback value
const singleValueProps = new Set([
  'animationKeyframes',
  'fontFeatureSettings',
  'fontVariant',
  'pointerEvents',
  'transitionProperty'
]);

const ignoredProps = new Set([
  'elevation',
  'overlayColor',
  'resizeMode',
  'shadowColor',
  'shadowOffset',
  'shadowOpacity',
  'shadowRadius',
  'textShadowColor',
  'textShadowOffset',
  'textShadowRadius',
  'tintColor'
]);

export type PreprocessOptions = {
  readonly fallbacks?: boolean;
};

/**
 * Preprocess styles
 */
export const preprocess = <T extends Readonly<Record<string, unknown>>>(
  originalStyle: T,
  options?: PreprocessOptions
): T => {
  const style = originalStyle || emptyObject;
  const nextStyle: Record<string, unknown> = {};

  for (const originalProp in style) {
    // Ignore some React Native styles
    if (ignoredProps.has(originalProp)) {
      continue;
    }

    const originalValue = style[originalProp];
    const prop = PROPERTIES_STANDARD[originalProp] || originalProp;
    let value: unknown = getFirstValue(originalValue);

    if (
      !Object.prototype.hasOwnProperty.call(style, originalProp) ||
      (prop !== originalProp && style[prop] != null)
    ) {
      continue;
    }

    if (
      options?.fallbacks === true &&
      isFallbackValue(originalValue) &&
      !singleValueProps.has(prop)
    ) {
      Object.assign(
        nextStyle,
        resolveFallbacks(style, originalProp, preprocess)
      );
      continue;
    }

    if (prop === 'aspectRatio' && typeof value === 'number') {
      nextStyle[prop] = value.toString();
    } else if (prop === 'backgroundImage') {
      if (Array.isArray(value)) {
        value = value.map(mapBackgroundImage).join(', ');
      }
      nextStyle.backgroundImage = value;
    } else if (prop === 'backgroundPosition') {
      if (Array.isArray(value)) {
        value = value.map(mapBackgroundPosition).join(', ');
      }
      nextStyle.backgroundPosition = value;
    } else if (prop === 'backgroundRepeat') {
      if (Array.isArray(value)) {
        value = value.map(mapBackgroundRepeat).join(', ');
      }
      nextStyle.backgroundRepeat = value;
    } else if (prop === 'backgroundSize') {
      if (Array.isArray(value)) {
        value = value.map(mapBackgroundSize).join(', ');
      }
      nextStyle.backgroundSize = value;
    } else if (prop === 'boxShadow') {
      if (Array.isArray(value)) {
        value = value.map(mapBoxShadow).join(', ');
      }
      nextStyle.boxShadow = value;
    } else if (prop === 'filter') {
      if (Array.isArray(value)) {
        value = compactJoin(value.map(mapFilter), ' ');
      }
      nextStyle.filter = value;
    } else if (prop === 'fontFeatureSettings') {
      nextStyle.fontFeatureSettings = mergeFontFeatureSettings(
        value,
        nextStyle.fontFeatureSettings
      );
    } else if (prop === 'fontVariant') {
      if (value == null) {
        nextStyle.fontVariant = value;
        if (value !== undefined) {
          // Also clear stylistic sets applied by an earlier inline style
          nextStyle.fontFeatureSettings = mergeFontFeatureSettings(
            nextStyle.fontFeatureSettings,
            null
          );
        }
        continue;
      }
      const variants =
        typeof value === 'string'
          ? value.split(' ')
          : (value as ReadonlyArray<string>);
      const fontVariant: Array<string> = [];
      const features: Array<string> = [];
      variants.forEach((variant) => {
        const feature = STYLISTIC_SETS[variant];
        if (feature != null) {
          features.push(feature);
        } else if (variant) {
          fontVariant.push(variant);
        }
      });
      // Reset values set by an earlier style object
      nextStyle.fontVariant =
        fontVariant.length > 0 ? fontVariant.join(' ') : 'normal';
      nextStyle.fontFeatureSettings = mergeFontFeatureSettings(
        nextStyle.fontFeatureSettings,
        features.length > 0 ? features.join(', ') : 'normal'
      );
    } else if (prop === 'textAlignVertical') {
      if (style.verticalAlign == null) {
        nextStyle.verticalAlign = value === 'center' ? 'middle' : value;
      }
    } else if (prop === 'transform') {
      if (Array.isArray(value)) {
        value = compactJoin(value.map(mapTransform), ' ');
      }
      nextStyle.transform = value;
    } else if (prop === 'transformOrigin') {
      if (Array.isArray(value)) {
        // [2, '30%', 10] => '2px 30% 10px'
        value = compactJoin(value.map(normalizeValue), ' ');
      }
      nextStyle.transformOrigin = value;
    } else if (prop === 'transitionProperty') {
      if (Array.isArray(value)) {
        value = compactJoin(value, ', ');
      }
      nextStyle.transitionProperty = value;
    } else {
      nextStyle[prop] = value;
    }
  }

  // Convert shadow styles
  if (
    style.shadowColor != null ||
    style.shadowOffset != null ||
    style.shadowOpacity != null ||
    style.shadowRadius != null
  ) {
    const boxShadowValue = createBoxShadowValue(style);

    if (boxShadowValue != null) {
      const { boxShadow } = nextStyle;

      if (isFallbackValue(boxShadow)) {
        nextStyle.boxShadow = {
          $$fallbacks: boxShadow.$$fallbacks.map(
            (item) => `${item}, ${boxShadowValue}`
          )
        };
      } else {
        nextStyle.boxShadow = boxShadow
          ? `${boxShadow}, ${boxShadowValue}`
          : boxShadowValue;
      }
    }
  }

  // Convert text shadow styles
  if (
    style.textShadowColor != null ||
    style.textShadowOffset != null ||
    style.textShadowRadius != null
  ) {
    const textShadowValue = createTextShadowValue(style);

    if (textShadowValue != null) {
      const { textShadow } = nextStyle;

      if (isFallbackValue(textShadow)) {
        nextStyle.textShadow = {
          $$fallbacks: textShadow.$$fallbacks.map(
            (item) => `${item}, ${textShadowValue}`
          )
        };
      } else {
        nextStyle.textShadow = textShadow
          ? `${textShadow}, ${textShadowValue}`
          : textShadowValue;
      }
    }
  }

  return nextStyle as T;
};

export default preprocess;
