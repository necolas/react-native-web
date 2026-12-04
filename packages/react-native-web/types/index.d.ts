/**
 * Augments the types of `react-native` (>= 0.88) with the props, styles and
 * APIs that react-native-web supports.
 * Web-only APIs are typed as possibly `undefined`, as they are on native.
 *
 * Usage, in a `.d.ts` file of your project:
 *   /// <reference types="react-native-web/types" />
 * Or in `tsconfig.json`:
 *   "compilerOptions": { "types": ["react-native-web/types"] }
 */

import type {
  ComponentType,
  CSSProperties,
  MouseEventHandler,
  ReactElement,
  ReactNode,
  UIEventHandler,
  WheelEventHandler
} from 'react';
import type {
  ColorValue,
  DimensionValue,
  GestureResponderEvent,
  ImageStyle,
  Role,
  StyleProp,
  TextStyle,
  ViewStyle
} from 'react-native';

// Like `Pick`, but ignores keys that `T` doesn't have. `Pick` would add them as
// required props, which breaks components with the legacy `react-native` types.
type LoosePick<T, K extends PropertyKey> = Pick<T, Extract<K, keyof T>>;

type NonEmptyReadonlyArray<T> = readonly [T, ...T[]];

// See src/exports/render/index.ts
type Root = {
  render: (children: ReactNode) => void;
  unmount: () => void;
};

// See src/exports/StyleSheet/compiler/fallbackValue.ts
type FallbackItem = string | number | object;

type ButtonType = 'button' | 'reset' | 'submit';

// Roles that react-native-web renders as a specific HTML element.
// See src/modules/AccessibilityUtil/propsToAccessibilityComponent.ts
type WebRole =
  | 'blockquote'
  | 'code'
  | 'deletion'
  | 'emphasis'
  | 'insertion'
  | 'label'
  | 'paragraph'
  | 'strong';

// See src/exports/View/types.ts
interface WebAccessibilityProps {
  'aria-activedescendant'?: string | undefined;
  'aria-atomic'?: boolean | undefined;
  'aria-autocomplete'?: 'none' | 'list' | 'inline' | 'both' | undefined;
  'aria-colcount'?: number | undefined;
  'aria-colindex'?: number | undefined;
  'aria-colspan'?: number | undefined;
  'aria-controls'?: string | undefined;
  'aria-current'?:
    | boolean
    | 'page'
    | 'step'
    | 'location'
    | 'date'
    | 'time'
    | undefined;
  'aria-describedby'?: string | undefined;
  'aria-description'?: string | undefined;
  'aria-details'?: string | undefined;
  'aria-errormessage'?: string | undefined;
  'aria-flowto'?: string | undefined;
  'aria-haspopup'?:
    | 'dialog'
    | 'grid'
    | 'listbox'
    | 'menu'
    | 'tree'
    | false
    | undefined;
  'aria-invalid'?: boolean | undefined;
  'aria-keyshortcuts'?: string | undefined;
  'aria-level'?: number | undefined;
  'aria-multiline'?: boolean | undefined;
  'aria-multiselectable'?: boolean | undefined;
  'aria-orientation'?: 'horizontal' | 'vertical' | undefined;
  'aria-owns'?: string | undefined;
  'aria-placeholder'?: string | undefined;
  'aria-posinset'?: number | undefined;
  'aria-pressed'?: boolean | 'mixed' | undefined;
  'aria-readonly'?: boolean | undefined;
  'aria-required'?: boolean | undefined;
  'aria-roledescription'?: string | undefined;
  'aria-rowcount'?: number | undefined;
  'aria-rowindex'?: number | undefined;
  'aria-rowspan'?: number | undefined;
  'aria-setsize'?: number | undefined;
  'aria-sort'?: 'ascending' | 'descending' | 'none' | 'other' | undefined;
  inert?: boolean | undefined;
}

// Events that react-native does not declare.
// See src/exports/View/types.ts and src/modules/forwardedProps/index.ts
interface WebEventProps {
  onAuxClick?: MouseEventHandler | undefined;
  onContextMenu?: MouseEventHandler | undefined;
  onMouseDown?: MouseEventHandler | undefined;
  onMouseMove?: MouseEventHandler | undefined;
  onMouseOut?: MouseEventHandler | undefined;
  onMouseOver?: MouseEventHandler | undefined;
  onMouseUp?: MouseEventHandler | undefined;
  onScroll?: UIEventHandler | undefined;
  onWheel?: WheelEventHandler | undefined;
  onScrollShouldSetResponder?:
    | ((event: GestureResponderEvent) => boolean)
    | undefined;
  onScrollShouldSetResponderCapture?:
    | ((event: GestureResponderEvent) => boolean)
    | undefined;
  onSelectionChangeShouldSetResponder?:
    | ((event: GestureResponderEvent) => boolean)
    | undefined;
  onSelectionChangeShouldSetResponderCapture?:
    | ((event: GestureResponderEvent) => boolean)
    | undefined;
}

interface WebSharedProps extends WebEventProps {
  dataSet?: Record<string, unknown> | undefined;
  lang?: string | undefined;
  title?: string | undefined;
  /** @unstable */
  href?: string | undefined;
  /** @unstable */
  hrefAttrs?:
    | {
        download?: boolean | string | undefined;
        rel?: string | undefined;
        target?: string | undefined;
      }
    | undefined;
}

// Styles that react-native does not declare.
// See src/exports/View/types.ts and src/types/styles.ts
type AnimationDirection =
  | 'alternate'
  | 'alternate-reverse'
  | 'normal'
  | 'reverse';

type AnimationFillMode = 'none' | 'forwards' | 'backwards' | 'both';
type AnimationIterationCount = number | 'infinite';
type AnimationKeyframes = string | Record<string, unknown>;
type AnimationPlayState = 'paused' | 'running';
type BorderStyleValue = 'solid' | 'dotted' | 'dashed';

type CursorValue =
  | 'alias'
  | 'all-scroll'
  | 'auto'
  | 'cell'
  | 'context-menu'
  | 'copy'
  | 'crosshair'
  | 'default'
  | 'grab'
  | 'grabbing'
  | 'help'
  | 'pointer'
  | 'progress'
  | 'wait'
  | 'text'
  | 'vertical-text'
  | 'move'
  | 'none'
  | 'no-drop'
  | 'not-allowed'
  | 'zoom-in'
  | 'zoom-out'
  // resize
  | 'col-resize'
  | 'e-resize'
  | 'ew-resize'
  | 'n-resize'
  | 'ne-resize'
  | 'ns-resize'
  | 'nw-resize'
  | 'row-resize'
  | 's-resize'
  | 'se-resize'
  | 'sw-resize'
  | 'w-resize'
  | 'nesw-resize'
  | 'nwse-resize';

type OverflowValue = 'auto' | 'hidden' | 'scroll' | 'visible';
type OverscrollBehaviorValue = 'auto' | 'contain' | 'none';

type TouchActionValue =
  | 'auto'
  | 'inherit'
  | 'manipulation'
  | 'none'
  | 'pan-down'
  | 'pan-left'
  | 'pan-right'
  | 'pan-up'
  | 'pan-x'
  | 'pan-y'
  | 'pinch-zoom';

interface WebViewStyle {
  animationDelay?: string | Array<string> | undefined;
  animationDirection?:
    | AnimationDirection
    | Array<AnimationDirection>
    | undefined;
  animationDuration?: string | Array<string> | undefined;
  animationFillMode?: AnimationFillMode | Array<AnimationFillMode> | undefined;
  animationIterationCount?:
    | AnimationIterationCount
    | Array<AnimationIterationCount>
    | undefined;
  animationKeyframes?:
    | AnimationKeyframes
    | Array<AnimationKeyframes>
    | undefined;
  animationPlayState?:
    | AnimationPlayState
    | Array<AnimationPlayState>
    | undefined;
  animationTimingFunction?: string | Array<string> | undefined;
  appearance?: string | undefined;
  backdropFilter?: string | undefined;
  backgroundAttachment?: string | undefined;
  backgroundBlendMode?: string | undefined;
  backgroundClip?: string | undefined;
  backgroundOrigin?: 'border-box' | 'content-box' | 'padding-box' | undefined;
  borderBlockEndStyle?: BorderStyleValue | undefined;
  borderBlockEndWidth?: DimensionValue | undefined;
  borderBlockStartStyle?: BorderStyleValue | undefined;
  borderBlockStartWidth?: DimensionValue | undefined;
  borderBlockStyle?: BorderStyleValue | undefined;
  borderBlockWidth?: DimensionValue | undefined;
  borderBottomStyle?: BorderStyleValue | undefined;
  borderInlineColor?: ColorValue | undefined;
  borderInlineEndColor?: ColorValue | undefined;
  borderInlineEndStyle?: BorderStyleValue | undefined;
  borderInlineEndWidth?: DimensionValue | undefined;
  borderInlineStartColor?: ColorValue | undefined;
  borderInlineStartStyle?: BorderStyleValue | undefined;
  borderInlineStartWidth?: DimensionValue | undefined;
  borderInlineStyle?: BorderStyleValue | undefined;
  borderInlineWidth?: DimensionValue | undefined;
  borderLeftStyle?: BorderStyleValue | undefined;
  borderRightStyle?: BorderStyleValue | undefined;
  borderTopStyle?: BorderStyleValue | undefined;
  boxDecorationBreak?: 'clone' | 'slice' | undefined;
  clip?: string | undefined;
  forcedColorAdjust?: 'auto' | 'none' | undefined;
  gridAutoColumns?: string | undefined;
  gridAutoFlow?: string | undefined;
  gridAutoRows?: string | undefined;
  gridColumnEnd?: string | undefined;
  gridColumnGap?: string | undefined;
  gridColumnStart?: string | undefined;
  gridRowEnd?: string | undefined;
  gridRowGap?: string | undefined;
  gridRowStart?: string | undefined;
  gridTemplateAreas?: string | undefined;
  gridTemplateColumns?: string | undefined;
  gridTemplateRows?: string | undefined;
  mask?: string | undefined;
  maskClip?: string | undefined;
  maskComposite?: string | undefined;
  maskImage?: string | undefined;
  maskOrigin?: string | undefined;
  maskPosition?: string | undefined;
  maskRepeat?: string | undefined;
  maskSize?: string | undefined;
  order?: number | undefined;
  overflowX?: OverflowValue | undefined;
  overflowY?: OverflowValue | undefined;
  overscrollBehavior?: OverscrollBehaviorValue | undefined;
  overscrollBehaviorX?: OverscrollBehaviorValue | undefined;
  overscrollBehaviorY?: OverscrollBehaviorValue | undefined;
  perspective?: number | string | undefined;
  perspectiveOrigin?: string | undefined;
  printColorAdjust?: 'economy' | 'exact' | undefined;
  scrollbarWidth?: 'auto' | 'none' | 'thin' | undefined;
  scrollSnapAlign?: string | undefined;
  scrollSnapType?: string | undefined;
  touchAction?: TouchActionValue | undefined;
  transformStyle?: 'flat' | 'preserve-3d' | undefined;
  transitionDelay?: string | Array<string> | undefined;
  transitionDuration?: string | Array<string> | undefined;
  transitionProperty?: string | Array<string> | undefined;
  transitionTimingFunction?: string | Array<string> | undefined;
  visibility?: 'hidden' | 'visible' | undefined;
  willChange?: string | undefined;
  WebkitMaskImage?: string | undefined;
  WebkitOverflowScrolling?: 'auto' | 'touch' | undefined;
}

// See src/exports/Text/types.ts and src/exports/TextInput/types.ts
interface WebTextStyle {
  fontFeatureSettings?: string | undefined;
  hyphenateCharacter?: string | undefined;
  hyphens?: 'auto' | 'manual' | 'none' | undefined;
  initialLetter?: number | string | undefined;
  lineClamp?: number | undefined;
  rubyPosition?: 'alternate' | 'over' | 'under' | undefined;
  textEmphasis?: string | undefined;
  textEmphasisColor?: ColorValue | undefined;
  textEmphasisPosition?: string | undefined;
  textEmphasisStyle?: string | undefined;
  textIndent?: number | string | undefined;
  textOverflow?: string | undefined;
  textRendering?:
    | 'auto'
    | 'geometricPrecision'
    | 'optimizeLegibility'
    | 'optimizeSpeed'
    | undefined;
  textShadow?: string | undefined;
  textSizeAdjust?: string | undefined;
  unicodeBidi?:
    | 'normal'
    | 'bidi-override'
    | 'embed'
    | 'isolate'
    | 'isolate-override'
    | 'plaintext'
    | undefined;
  whiteSpace?: string | undefined;
  wordBreak?: 'normal' | 'break-all' | 'break-word' | 'keep-all' | undefined;
  wordWrap?: string | undefined;
  MozOsxFontSmoothing?: string | undefined;
  WebkitFontSmoothing?: string | undefined;
  /** TextInput only. */
  caretColor?: ColorValue | undefined;
  /** TextInput only. */
  resize?: 'none' | 'vertical' | 'horizontal' | 'both' | undefined;
}

declare module 'react-native' {
  // See src/exports/StyleSheet/index.ts
  namespace StyleSheet {
    const firstThatWorks:
      | (<const T extends NonEmptyReadonlyArray<FallbackItem>>(
          ...values: T
        ) => T[number])
      | undefined;

    const getSheet:
      | (() => {
          id: string;
          textContent: string;
        })
      | undefined;

    const resolve:
      | ((
          styles?: StyleProp<ViewStyle | TextStyle | ImageStyle>,
          options?: { writingDirection?: 'auto' | 'ltr' | 'rtl' }
        ) => [string, CSSProperties | null, string])
      | undefined;
  }

  const render: ((element: ReactNode, root: Element) => Root) | undefined;

  const unmountComponentAtNode: ((root: Root) => boolean) | undefined;

  const unstable_createElement:
    | ((
        component: string | ComponentType<any>,
        props?: object | null,
        options?: object,
        ...children: ReactNode[]
      ) => ReactElement)
    | undefined;

  const useLocaleContext:
    | (() => {
        direction: 'auto' | 'ltr' | 'rtl';
        locale: string | null | undefined;
      })
    | undefined;

  interface AccessibilityProps extends WebAccessibilityProps {
    'aria-live'?: 'assertive' | 'off' | 'polite' | undefined;
    role?: Role | WebRole | undefined;
  }

  interface ViewProps extends WebSharedProps {
    dir?: 'ltr' | 'rtl' | undefined;
  }

  interface ButtonProps {
    type?: ButtonType | undefined;
  }

  interface ImageProps {
    draggable?: boolean | undefined;
    title?: string | undefined;
  }

  interface PressableProps extends LoosePick<
    ViewProps,
    'onMouseEnter' | 'onMouseLeave'
  > {
    /** Duration (in milliseconds) from `onPressStart` is called after pointerdown. */
    delayPressIn?: number | undefined;
    /** Duration (in milliseconds) from `onPressEnd` is called after pointerup. */
    delayPressOut?: number | undefined;
    /** Used only for documentation or testing (e.g. snapshot testing). */
    testOnly_hovered?: boolean | undefined;
    /** The `type` attribute of the rendered element. */
    type?: ButtonType | undefined;
  }

  interface PressableStateCallbackType {
    readonly focused?: boolean | undefined;
    readonly hovered?: boolean | undefined;
  }

  interface TextProps
    extends
      WebSharedProps,
      LoosePick<
        ViewProps,
        | 'focusable'
        | 'onBlur'
        | 'onClick'
        | 'onFocus'
        | 'onGotPointerCapture'
        | 'onKeyDown'
        | 'onKeyUp'
        | 'onLostPointerCapture'
        | 'onMouseEnter'
        | 'onMouseLeave'
        | 'onMoveShouldSetResponderCapture'
        | 'onPointerCancel'
        | 'onPointerDown'
        | 'onPointerOut'
        | 'onPointerOver'
        | 'onPointerUp'
        | 'onResponderEnd'
        | 'onResponderReject'
        | 'onResponderStart'
        | 'onStartShouldSetResponderCapture'
        | 'onTouchCancel'
        | 'onTouchCancelCapture'
        | 'onTouchEnd'
        | 'onTouchEndCapture'
        | 'onTouchMove'
        | 'onTouchMoveCapture'
        | 'onTouchStart'
        | 'onTouchStartCapture'
        | 'tabIndex'
      > {
    dir?: 'auto' | 'ltr' | 'rtl' | undefined;
  }

  interface TextInputProps {
    dir?: 'auto' | 'ltr' | 'rtl' | undefined;
    disabled?: boolean | undefined;
  }

  interface TouchableWithoutFeedbackProps {
    title?: string | undefined;
    type?: ButtonType | undefined;
  }

  interface ViewStyle extends WebViewStyle {
    borderBottomWidth?: DimensionValue | undefined;
    borderEndWidth?: DimensionValue | undefined;
    borderLeftWidth?: DimensionValue | undefined;
    borderRightWidth?: DimensionValue | undefined;
    borderStartWidth?: DimensionValue | undefined;
    borderTopWidth?: DimensionValue | undefined;
    borderWidth?: DimensionValue | undefined;
    bottom?: DimensionValue | undefined;
    boxSizing?: 'border-box' | 'content-box' | 'padding-box' | undefined;
    cursor?: CursorValue | undefined;
    display?: string | undefined;
    end?: DimensionValue | undefined;
    height?: DimensionValue | undefined;
    inset?: DimensionValue | undefined;
    insetBlock?: DimensionValue | undefined;
    insetBlockEnd?: DimensionValue | undefined;
    insetBlockStart?: DimensionValue | undefined;
    insetInline?: DimensionValue | undefined;
    insetInlineEnd?: DimensionValue | undefined;
    insetInlineStart?: DimensionValue | undefined;
    left?: DimensionValue | undefined;
    margin?: DimensionValue | undefined;
    marginBlock?: DimensionValue | undefined;
    marginBlockEnd?: DimensionValue | undefined;
    marginBlockStart?: DimensionValue | undefined;
    marginBottom?: DimensionValue | undefined;
    marginEnd?: DimensionValue | undefined;
    marginHorizontal?: DimensionValue | undefined;
    marginInline?: DimensionValue | undefined;
    marginInlineEnd?: DimensionValue | undefined;
    marginInlineStart?: DimensionValue | undefined;
    marginLeft?: DimensionValue | undefined;
    marginRight?: DimensionValue | undefined;
    marginStart?: DimensionValue | undefined;
    marginTop?: DimensionValue | undefined;
    marginVertical?: DimensionValue | undefined;
    maxHeight?: DimensionValue | undefined;
    maxWidth?: DimensionValue | undefined;
    minHeight?: DimensionValue | undefined;
    minWidth?: DimensionValue | undefined;
    outlineOffset?: number | string | undefined;
    outlineStyle?: string | undefined;
    outlineWidth?: number | string | undefined;
    overflow?: OverflowValue | undefined;
    padding?: DimensionValue | undefined;
    paddingBlock?: DimensionValue | undefined;
    paddingBlockEnd?: DimensionValue | undefined;
    paddingBlockStart?: DimensionValue | undefined;
    paddingBottom?: DimensionValue | undefined;
    paddingEnd?: DimensionValue | undefined;
    paddingHorizontal?: DimensionValue | undefined;
    paddingInline?: DimensionValue | undefined;
    paddingInlineEnd?: DimensionValue | undefined;
    paddingInlineStart?: DimensionValue | undefined;
    paddingLeft?: DimensionValue | undefined;
    paddingRight?: DimensionValue | undefined;
    paddingStart?: DimensionValue | undefined;
    paddingTop?: DimensionValue | undefined;
    paddingVertical?: DimensionValue | undefined;
    position?:
      | 'absolute'
      | 'fixed'
      | 'relative'
      | 'static'
      | 'sticky'
      | undefined;
    right?: DimensionValue | undefined;
    start?: DimensionValue | undefined;
    top?: DimensionValue | undefined;
    userSelect?: 'all' | 'auto' | 'contain' | 'none' | 'text' | undefined;
    width?: DimensionValue | undefined;
  }

  interface ImageStyle extends WebViewStyle {
    borderBottomWidth?: DimensionValue | undefined;
    borderEndWidth?: DimensionValue | undefined;
    borderLeftWidth?: DimensionValue | undefined;
    borderRightWidth?: DimensionValue | undefined;
    borderStartWidth?: DimensionValue | undefined;
    borderTopWidth?: DimensionValue | undefined;
    borderWidth?: DimensionValue | undefined;
    bottom?: DimensionValue | undefined;
    boxSizing?: 'border-box' | 'content-box' | 'padding-box' | undefined;
    cursor?: CursorValue | undefined;
    display?: string | undefined;
    end?: DimensionValue | undefined;
    height?: DimensionValue | undefined;
    inset?: DimensionValue | undefined;
    insetBlock?: DimensionValue | undefined;
    insetBlockEnd?: DimensionValue | undefined;
    insetBlockStart?: DimensionValue | undefined;
    insetInline?: DimensionValue | undefined;
    insetInlineEnd?: DimensionValue | undefined;
    insetInlineStart?: DimensionValue | undefined;
    left?: DimensionValue | undefined;
    margin?: DimensionValue | undefined;
    marginBlock?: DimensionValue | undefined;
    marginBlockEnd?: DimensionValue | undefined;
    marginBlockStart?: DimensionValue | undefined;
    marginBottom?: DimensionValue | undefined;
    marginEnd?: DimensionValue | undefined;
    marginHorizontal?: DimensionValue | undefined;
    marginInline?: DimensionValue | undefined;
    marginInlineEnd?: DimensionValue | undefined;
    marginInlineStart?: DimensionValue | undefined;
    marginLeft?: DimensionValue | undefined;
    marginRight?: DimensionValue | undefined;
    marginStart?: DimensionValue | undefined;
    marginTop?: DimensionValue | undefined;
    marginVertical?: DimensionValue | undefined;
    maxHeight?: DimensionValue | undefined;
    maxWidth?: DimensionValue | undefined;
    minHeight?: DimensionValue | undefined;
    minWidth?: DimensionValue | undefined;
    outlineOffset?: number | string | undefined;
    outlineStyle?: string | undefined;
    outlineWidth?: number | string | undefined;
    overflow?: OverflowValue | undefined;
    padding?: DimensionValue | undefined;
    paddingBlock?: DimensionValue | undefined;
    paddingBlockEnd?: DimensionValue | undefined;
    paddingBlockStart?: DimensionValue | undefined;
    paddingBottom?: DimensionValue | undefined;
    paddingEnd?: DimensionValue | undefined;
    paddingHorizontal?: DimensionValue | undefined;
    paddingInline?: DimensionValue | undefined;
    paddingInlineEnd?: DimensionValue | undefined;
    paddingInlineStart?: DimensionValue | undefined;
    paddingLeft?: DimensionValue | undefined;
    paddingRight?: DimensionValue | undefined;
    paddingStart?: DimensionValue | undefined;
    paddingTop?: DimensionValue | undefined;
    paddingVertical?: DimensionValue | undefined;
    position?:
      | 'absolute'
      | 'fixed'
      | 'relative'
      | 'static'
      | 'sticky'
      | undefined;
    right?: DimensionValue | undefined;
    start?: DimensionValue | undefined;
    top?: DimensionValue | undefined;
    userSelect?: 'all' | 'auto' | 'contain' | 'none' | 'text' | undefined;
    width?: DimensionValue | undefined;
  }

  interface TextStyle extends WebViewStyle, WebTextStyle {
    borderBottomWidth?: DimensionValue | undefined;
    borderEndWidth?: DimensionValue | undefined;
    borderLeftWidth?: DimensionValue | undefined;
    borderRightWidth?: DimensionValue | undefined;
    borderStartWidth?: DimensionValue | undefined;
    borderTopWidth?: DimensionValue | undefined;
    borderWidth?: DimensionValue | undefined;
    bottom?: DimensionValue | undefined;
    boxSizing?: 'border-box' | 'content-box' | 'padding-box' | undefined;
    cursor?: CursorValue | undefined;
    display?: string | undefined;
    end?: DimensionValue | undefined;
    fontSize?: number | string | undefined;
    height?: DimensionValue | undefined;
    inset?: DimensionValue | undefined;
    insetBlock?: DimensionValue | undefined;
    insetBlockEnd?: DimensionValue | undefined;
    insetBlockStart?: DimensionValue | undefined;
    insetInline?: DimensionValue | undefined;
    insetInlineEnd?: DimensionValue | undefined;
    insetInlineStart?: DimensionValue | undefined;
    left?: DimensionValue | undefined;
    letterSpacing?: number | string | undefined;
    lineHeight?: number | string | undefined;
    margin?: DimensionValue | undefined;
    marginBlock?: DimensionValue | undefined;
    marginBlockEnd?: DimensionValue | undefined;
    marginBlockStart?: DimensionValue | undefined;
    marginBottom?: DimensionValue | undefined;
    marginEnd?: DimensionValue | undefined;
    marginHorizontal?: DimensionValue | undefined;
    marginInline?: DimensionValue | undefined;
    marginInlineEnd?: DimensionValue | undefined;
    marginInlineStart?: DimensionValue | undefined;
    marginLeft?: DimensionValue | undefined;
    marginRight?: DimensionValue | undefined;
    marginStart?: DimensionValue | undefined;
    marginTop?: DimensionValue | undefined;
    marginVertical?: DimensionValue | undefined;
    maxHeight?: DimensionValue | undefined;
    maxWidth?: DimensionValue | undefined;
    minHeight?: DimensionValue | undefined;
    minWidth?: DimensionValue | undefined;
    outlineOffset?: number | string | undefined;
    outlineStyle?: string | undefined;
    outlineWidth?: number | string | undefined;
    overflow?: OverflowValue | undefined;
    padding?: DimensionValue | undefined;
    paddingBlock?: DimensionValue | undefined;
    paddingBlockEnd?: DimensionValue | undefined;
    paddingBlockStart?: DimensionValue | undefined;
    paddingBottom?: DimensionValue | undefined;
    paddingEnd?: DimensionValue | undefined;
    paddingHorizontal?: DimensionValue | undefined;
    paddingInline?: DimensionValue | undefined;
    paddingInlineEnd?: DimensionValue | undefined;
    paddingInlineStart?: DimensionValue | undefined;
    paddingLeft?: DimensionValue | undefined;
    paddingRight?: DimensionValue | undefined;
    paddingStart?: DimensionValue | undefined;
    paddingTop?: DimensionValue | undefined;
    paddingVertical?: DimensionValue | undefined;
    position?:
      | 'absolute'
      | 'fixed'
      | 'relative'
      | 'static'
      | 'sticky'
      | undefined;
    right?: DimensionValue | undefined;
    start?: DimensionValue | undefined;
    textAlign?:
      | 'auto'
      | 'center'
      | 'end'
      | 'inherit'
      | 'justify'
      | 'justify-all'
      | 'left'
      | 'right'
      | 'start'
      | undefined;
    top?: DimensionValue | undefined;
    verticalAlign?: string | undefined;
    width?: DimensionValue | undefined;
  }
}
