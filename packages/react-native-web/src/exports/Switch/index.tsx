/**
 * Copyright (c) Nicolas Gallagher.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use client';

import {
  type ComponentRef,
  type FocusEvent,
  type ReactNode,
  type Ref,
  useRef
} from 'react';

import multiplyStyleLengthValue from '../../modules/multiplyStyleLengthValue';
import type { ColorValue, HostNode } from '../../types';
import createElement from '../createElement';
import StyleSheet from '../StyleSheet';
import View, { type ViewProps } from '../View';
import type { ViewStyle } from '../View/types';

type SwitchProps = ViewProps & {
  disabled?: boolean;
  onValueChange?: (value: boolean) => void;
  ref?: Ref<HostNode>;
  thumbColor?: ColorValue;
  trackColor?: { false?: ColorValue | null; true?: ColorValue | null };
  value?: boolean;
};

const emptyObject: ViewStyle = {};
const thumbDefaultBoxShadow = '0px 1px 3px rgba(0,0,0,0.5)';
const thumbFocusedBoxShadow = `${thumbDefaultBoxShadow}, 0 0 0 10px rgba(0,0,0,0.1)`;

const defaultActiveTrackColor = '#A3D3CF';
const defaultTrackColor = '#939393';
const defaultDisabledTrackColor = '#D5D5D5';

const defaultActiveThumbColor = '#009688';
const defaultThumbColor = '#FAFAFA';
const defaultDisabledThumbColor = '#BDBDBD';

const Switch = (props: SwitchProps): ReactNode => {
  const {
    'aria-label': ariaLabel,
    accessibilityLabel,
    disabled = false,
    onValueChange,
    ref,
    style = emptyObject,
    thumbColor,
    trackColor,
    value = false,
    ...rest
  } = props;

  const thumbRef = useRef<ComponentRef<typeof View>>(null);

  function handleChange(event: {
    readonly nativeEvent: { readonly target: HTMLInputElement };
  }) {
    if (onValueChange != null) {
      onValueChange(event.nativeEvent.target.checked);
    }
  }

  function handleFocusState(event: FocusEvent<HTMLInputElement>) {
    const isFocused = event.nativeEvent.type === 'focus';
    const boxShadow = isFocused ? thumbFocusedBoxShadow : thumbDefaultBoxShadow;
    if (thumbRef.current != null) {
      thumbRef.current.style.boxShadow = boxShadow;
    }
  }

  const { height: styleHeight, width: styleWidth } = StyleSheet.flatten(style);
  const height = styleHeight || '20px';
  const minWidth = multiplyStyleLengthValue(height, 2);
  const width =
    (styleWidth as number) > (minWidth as number) ? styleWidth : minWidth;
  const trackBorderRadius = multiplyStyleLengthValue(height, 0.5);

  const customTrackColor = value ? trackColor?.true : trackColor?.false;

  const trackCurrentColor =
    customTrackColor ?? (value ? defaultActiveTrackColor : defaultTrackColor);

  const thumbCurrentColor =
    thumbColor ?? (value ? defaultActiveThumbColor : defaultThumbColor);

  const thumbHeight = height;
  const thumbWidth = thumbHeight;

  const rootStyle = [
    styles.root,
    style,
    disabled && styles.cursorDefault,
    { height, width }
  ];

  const disabledTrackColor = customTrackColor ?? defaultDisabledTrackColor;
  const disabledThumbColor = thumbColor ?? defaultDisabledThumbColor;

  const trackStyle = [
    styles.track,
    {
      backgroundColor: disabled ? disabledTrackColor : trackCurrentColor,
      borderRadius: trackBorderRadius
    }
  ];

  const thumbStyle = [
    styles.thumb,
    value && styles.thumbActive,
    {
      backgroundColor: disabled ? disabledThumbColor : thumbCurrentColor,
      height: thumbHeight,
      marginStart: value ? multiplyStyleLengthValue(thumbWidth, -1) : 0,
      width: thumbWidth
    }
  ];

  const nativeControl = createElement('input', {
    'aria-label': ariaLabel || accessibilityLabel,
    checked: value,
    disabled: disabled,
    onBlur: handleFocusState,
    onChange: handleChange,
    onFocus: handleFocusState,
    ref,
    style: [styles.nativeControl, styles.cursorInherit],
    type: 'checkbox',
    role: 'switch'
  });

  return (
    <View {...rest} style={rootStyle}>
      <View style={trackStyle} />
      <View ref={thumbRef} style={thumbStyle} />
      {nativeControl}
    </View>
  );
};

Switch.displayName = 'Switch';

const styles = StyleSheet.create({
  root: {
    cursor: 'pointer',
    userSelect: 'none'
  },
  cursorDefault: {
    cursor: 'default'
  },
  cursorInherit: {
    cursor: 'inherit'
  },
  track: {
    forcedColorAdjust: 'none',
    ...StyleSheet.absoluteFill,
    height: '70%',
    margin: 'auto',
    transitionDuration: '0.1s',
    width: '100%'
  },
  thumb: {
    forcedColorAdjust: 'none',
    alignSelf: 'flex-start',
    borderRadius: '100%',
    boxShadow: thumbDefaultBoxShadow,
    start: '0%',
    transform: 'translateZ(0)',
    transitionDuration: '0.1s'
  },
  thumbActive: {
    insetInlineStart: '100%'
  },
  nativeControl: {
    ...StyleSheet.absoluteFill,
    height: '100%',
    margin: 0,
    appearance: 'none',
    padding: 0,
    width: '100%'
  }
});

export default Switch;
