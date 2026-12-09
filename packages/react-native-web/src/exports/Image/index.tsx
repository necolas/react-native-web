/**
 * Copyright (c) Nicolas Gallagher.
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

'use client';

import {
  type ComponentRef,
  type ReactNode,
  type Ref,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState
} from 'react';

import { type PackagerAsset, getAssetByID } from '../../modules/AssetRegistry';
import ImageLoader, {
  type ImageSize,
  ImageUriCache
} from '../../modules/ImageLoader';
import type { ColorValue, LayoutEvent, Nullable } from '../../types';
import createElement from '../createElement';
import PixelRatio from '../PixelRatio';
import StyleSheet from '../StyleSheet';
import { createBoxShadowValue } from '../StyleSheet/preprocess';
import TextAncestorContext from '../Text/TextAncestorContext';
import View from '../View';
import type { ImageProps, ResizeMode, Source, SourceObject } from './types';

export type { ImageProps };

const ERRORED = 'ERRORED';
const LOADED = 'LOADED';
const LOADING = 'LOADING';
const IDLE = 'IDLE';

let _filterId = 0;
const svgDataUriPattern = /^(data:image\/svg\+xml;utf8,)(.*)/;

function createTintColorSVG(
  tintColor: Nullable<ColorValue>,
  id: Nullable<number>
): ReactNode {
  return tintColor && id != null ? (
    <svg
      style={{
        position: 'absolute',
        height: 0,
        visibility: 'hidden',
        width: 0
      }}
    >
      <defs>
        <filter id={`tint-${id}`} suppressHydrationWarning={true}>
          <feFlood floodColor={tintColor} key={tintColor} />
          <feComposite in2="SourceAlpha" operator="in" />
        </filter>
      </defs>
    </svg>
  ) : null;
}

function extractNonStandardStyleProps(
  style: ImageProps['style'],
  blurRadius: Nullable<number>,
  filterId: Nullable<number>,
  tintColorProp: Nullable<ColorValue>
): [Nullable<ResizeMode>, string | undefined, Nullable<ColorValue>] {
  const flatStyle = StyleSheet.flatten(style);
  const { resizeMode, shadowOffset, tintColor } = flatStyle;

  // Add CSS filters
  // React Native exposes these features as props and proprietary styles
  const filters = [];
  let _filter: string | undefined;

  if (blurRadius) {
    filters.push(`blur(${blurRadius}px)`);
  }
  if (shadowOffset) {
    const shadowString = createBoxShadowValue(flatStyle);
    if (shadowString) {
      filters.push(`drop-shadow(${shadowString})`);
    }
  }
  if ((tintColorProp || tintColor) && filterId != null) {
    filters.push(`url(#tint-${filterId})`);
  }

  if (filters.length > 0) {
    _filter = filters.join(' ');
  }

  return [resizeMode, _filter, tintColor];
}

function resolveAssetDimensions(
  source: Nullable<Source>
): Nullable<{ height: Nullable<number>; width: Nullable<number> }> {
  if (typeof source === 'number') {
    const { height, width } = getAssetByID(source);
    return { height, width };
  } else if (
    source != null &&
    !Array.isArray(source) &&
    typeof source === 'object'
  ) {
    const { height, width } = source;
    return { height, width };
  }
}

// When an "aspectRatio" is set together with one explicit dimension, the other
// dimension must be derived from the aspect ratio, as it is in React Native.
// Applying the source's intrinsic size on both axes would make the browser
// ignore the "aspect-ratio" declaration.
function getImageSizeStyle(
  dimensions: Nullable<{ height: Nullable<number>; width: Nullable<number> }>,
  style: ImageProps['style']
): Nullable<{ height: Nullable<number>; width: Nullable<number> }> {
  if (dimensions == null) {
    return dimensions;
  }
  const { aspectRatio, height, width } = StyleSheet.flatten(style) || {};
  if (aspectRatio != null) {
    if (width != null && height == null) {
      return { height: undefined, width: dimensions.width };
    }
    if (height != null && width == null) {
      return { height: dimensions.height, width: undefined };
    }
  }
  return dimensions;
}

function resolvePackagerAsset(asset: PackagerAsset): {
  scale: number;
  uri: string;
} {
  let scale = asset.scales[0];
  if (asset.scales.length > 1) {
    const preferredScale = PixelRatio.get();
    // Get the scale which is closest to the preferred scale
    scale = asset.scales.reduce((prev, curr) =>
      Math.abs(curr - preferredScale) < Math.abs(prev - preferredScale)
        ? curr
        : prev
    );
  }
  const scaleSuffix = scale !== 1 ? `@${scale}x` : '';
  const uri = `${asset.httpServerLocation}/${asset.name}${scaleSuffix}.${asset.type}`;
  return { scale, uri };
}

function resolveAssetUri(source: Nullable<Source>): Nullable<string> {
  let uri = null;
  if (typeof source === 'number') {
    // get the URI from the packager
    const asset = getAssetByID(source);
    if (asset == null) {
      throw new Error(
        `Image: asset with ID "${source}" could not be found. Please check the image source or packager.`
      );
    }
    uri = resolvePackagerAsset(asset).uri;
  } else if (typeof source === 'string') {
    uri = source;
  } else if (
    source != null &&
    !Array.isArray(source) &&
    typeof source.uri === 'string'
  ) {
    uri = source.uri;
  }

  if (uri) {
    const match = uri.match(svgDataUriPattern);
    // inline SVG markup may contain characters (e.g., #, ") that need to be escaped
    if (match) {
      const [, prefix, svg] = match;
      const encodedSvg = encodeURIComponent(svg);
      return `${prefix}${encodedSvg}`;
    }
  }

  return uri;
}

const Image = (
  props: ImageProps & {
    ref?: Ref<ComponentRef<typeof View>>;
  }
): ReactNode => {
  const {
    'aria-label': _ariaLabel,
    accessibilityLabel,
    blurRadius,
    defaultSource,
    draggable,
    onError,
    onLayout,
    onLoad,
    onLoadEnd,
    onLoadStart,
    pointerEvents,
    resizeMode: resizeModeProp,
    source: sourceProp,
    src,
    style,
    tintColor: tintColorProp,
    ...rest
  } = props;
  const source = src ?? sourceProp;
  const ariaLabel = _ariaLabel || accessibilityLabel;

  if (process.env.NODE_ENV !== 'production') {
    if (props.children) {
      throw new Error(
        'The <Image> component cannot contain children. If you want to render content on top of the image, consider using the <ImageBackground> component or absolute positioning.'
      );
    }
  }

  const [state, updateState] = useState(() => {
    const uri = resolveAssetUri(source);
    if (uri != null) {
      const isLoaded = ImageLoader.has(uri);
      if (isLoaded) {
        return LOADED;
      }
    }
    return IDLE;
  });

  const [layout, updateLayout] = useState<{
    readonly height?: number;
    readonly width?: number;
  }>({});
  const hasTextAncestor = useContext(TextAncestorContext);
  const hiddenImageRef = useRef(null);
  const filterRef = useRef(_filterId++);
  const requestRef = useRef<number>(null);
  const shouldDisplaySource =
    state === LOADED || (state === LOADING && defaultSource == null);
  const [_resizeMode, filter, _tintColor] = extractNonStandardStyleProps(
    style,
    blurRadius,
    filterRef.current,
    tintColorProp
  );
  const resizeMode = resizeModeProp || _resizeMode || 'cover';
  const tintColor = tintColorProp || _tintColor;
  const selectedSource = shouldDisplaySource ? source : defaultSource;
  const displayImageUri = resolveAssetUri(selectedSource);
  const imageSizeStyle = getImageSizeStyle(
    resolveAssetDimensions(selectedSource),
    style
  );
  const backgroundImage = displayImageUri
    ? `url("${displayImageUri}")`
    : undefined;
  const backgroundSize = getBackgroundSize();

  // Accessibility image allows users to trigger the browser's image context menu
  const hiddenImage = displayImageUri
    ? createElement('img', {
        alt: ariaLabel || '',
        style: styles.accessibilityImage$raw,
        draggable: draggable || false,
        ref: hiddenImageRef,
        src: displayImageUri
      })
    : null;

  function getBackgroundSize(): Nullable<string> {
    if (
      hiddenImageRef.current != null &&
      (resizeMode === 'center' || resizeMode === 'repeat')
    ) {
      const { naturalHeight, naturalWidth } = hiddenImageRef.current;
      const { height, width } = layout;
      if (naturalHeight && naturalWidth && height && width) {
        const scaleFactor = Math.min(
          1,
          width / naturalWidth,
          height / naturalHeight
        );
        const x = Math.ceil(scaleFactor * naturalWidth);
        const y = Math.ceil(scaleFactor * naturalHeight);
        return `${x}px ${y}px`;
      }
    }
  }

  function handleLayout(e: LayoutEvent) {
    if (resizeMode === 'center' || resizeMode === 'repeat' || onLayout) {
      const { layout } = e.nativeEvent;
      onLayout?.(e);
      updateLayout(layout);
    }
  }

  // Image loading
  // Read the load handlers through a ref, so that a new handler identity does
  // not abort and restart the request for the same uri.
  const handlersRef = useRef({
    onError,
    onLoad,
    onLoadEnd,
    onLoadStart
  });

  useLayoutEffect(() => {
    handlersRef.current = { onError, onLoad, onLoadEnd, onLoadStart };
  });

  const uri = resolveAssetUri(source);

  useEffect(() => {
    function abortPendingRequest() {
      if (requestRef.current != null) {
        ImageLoader.abort(requestRef.current);
        requestRef.current = null;
      }
    }

    abortPendingRequest();

    let isCacheEntryAdded = false;

    if (uri != null) {
      if (ImageLoader.has(uri)) {
        isCacheEntryAdded = ImageUriCache.add(uri);
        updateState(LOADED);
      } else {
        updateState(LOADING);
      }

      const { onLoadStart } = handlersRef.current;
      onLoadStart?.();

      const requestId = ImageLoader.generateRequestId();
      requestRef.current = requestId;

      ImageLoader.load(uri, requestId).then(
        function load(e) {
          if (!isCacheEntryAdded) {
            isCacheEntryAdded = ImageUriCache.add(uri);
          }

          updateState(LOADED);
          const { onLoad, onLoadEnd } = handlersRef.current;

          onLoad?.(e);
          onLoadEnd?.();
        },
        () => {
          updateState(ERRORED);
          const { onError, onLoadEnd } = handlersRef.current;

          onError?.({
            nativeEvent: {
              error: `Failed to load resource ${uri}`
            }
          });

          onLoadEnd?.();
        }
      );
    }

    return () => {
      abortPendingRequest();

      if (uri != null && isCacheEntryAdded) {
        ImageUriCache.remove(uri);
      }
    };
  }, [uri, requestRef, updateState]);

  return (
    <View
      {...rest}
      aria-label={ariaLabel}
      onLayout={handleLayout}
      pointerEvents={pointerEvents}
      style={[
        styles.root,
        hasTextAncestor && styles.inline,
        imageSizeStyle,
        style,
        // @ts-expect-error: null values remove these styles
        styles.undo,
        // TEMP: avoid shadow props regression until Image refactored to use createElement
        // @ts-expect-error: null value removes this style
        { boxShadow: null }
      ]}
    >
      <View
        style={[
          styles.image,
          resizeModeStyles[resizeMode],
          { backgroundImage, filter },
          backgroundSize != null && { backgroundSize }
        ]}
        suppressHydrationWarning={true}
      />
      {hiddenImage}
      {createTintColorSVG(tintColor, filterRef.current)}
    </View>
  );
};

Image.displayName = 'Image';

Image.getSize = function (
  uri: string,
  success?: (width: number, height: number) => void,
  failure?: (error: unknown) => void
): Promise<ImageSize> | undefined {
  return ImageLoader.getSize(uri, success, failure);
};

Image.prefetch = function (uri: string): Promise<void> {
  return ImageLoader.prefetch(uri);
};

Image.queryCache = function (
  uris: Array<string>
): Promise<Record<string, 'disk/memory'>> {
  return ImageLoader.queryCache(uris);
};

Image.resolveAssetSource = function (source: Nullable<Source>): Nullable<
  | SourceObject
  | Array<SourceObject>
  | {
      height: Nullable<number>;
      scale: number;
      uri: string;
      width: Nullable<number>;
    }
> {
  if (source == null || typeof source === 'object') {
    return source;
  }
  if (typeof source === 'string') {
    return { uri: source };
  }
  const asset = getAssetByID(source);
  if (asset == null) {
    return null;
  }
  const { scale, uri } = resolvePackagerAsset(asset);
  return { height: asset.height, scale, uri, width: asset.width };
};

const styles = StyleSheet.create({
  root: {
    flexBasis: 'auto',
    overflow: 'hidden',
    zIndex: 0
  },
  inline: {
    display: 'inline-flex'
  },
  undo: {
    // These styles are converted to CSS filters applied to the
    // element displaying the background image.
    blurRadius: null,
    shadowColor: null,
    shadowOpacity: null,
    shadowOffset: null,
    shadowRadius: null,
    tintColor: null,
    // These styles are not supported
    overlayColor: null,
    resizeMode: null
  },
  image: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'transparent',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    backgroundSize: 'cover',
    height: '100%',
    width: '100%',
    zIndex: -1
  },
  accessibilityImage$raw: {
    ...StyleSheet.absoluteFill,
    height: '100%',
    opacity: 0,
    width: '100%',
    zIndex: -1
  }
});

const resizeModeStyles = StyleSheet.create({
  center: {
    backgroundSize: 'auto'
  },
  contain: {
    backgroundSize: 'contain'
  },
  cover: {
    backgroundSize: 'cover'
  },
  none: {
    backgroundPosition: '0',
    backgroundSize: 'auto'
  },
  repeat: {
    backgroundPosition: '0',
    backgroundRepeat: 'repeat',
    backgroundSize: 'auto'
  },
  stretch: {
    backgroundSize: '100% 100%'
  }
});

export default Image;
