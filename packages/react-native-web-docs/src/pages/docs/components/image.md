---
title: Image
date: Last Modified
permalink: /docs/image/index.html
eleventyNavigation:
  key: Image
  parent: Components
---

{% import "fragments/macros.html" as macro with context %}

:::lead
An accessible and responsive image component.
:::

This component renders images with flexbox layout and `cover` object-fit (rather than `stretch`) by default.

```jsx
import { Image } from 'react-native';

<Image {...props} />;
```

---

## API

### Props

{% call macro.prop('...ViewProps', 'ViewProps') %}
All the props supported by [View]({{ '/docs/view' | url }}).
{% endcall %}

{% call macro.prop('blurRadius?', 'number') %}
The radius of the blur filter added to the image
{% endcall %}

{% call macro.prop('defaultSource?', 'Source') %}
A static image to display while loading the image source, or when loading fails.
{% endcall %}

{% call macro.prop('draggable?', 'boolean = false') %}
Set whether the image can be dragged with native browser behavior. (Web-only)
{% endcall %}

{% call macro.prop('onError?', '(event: ImageErrorEvent) => void') %}
Called when the image fails to load.
{% endcall %}

{% call macro.prop('onLoad?', '(event: { nativeEvent: Event }) => void') %}
Called when the image successfully loads.
{% endcall %}

{% call macro.prop('onLoadEnd?', '() => void') %}
Called when image loading ends.
{% endcall %}

{% call macro.prop('onLoadStart?', '() => void') %}
Called when the image loading starts.
{% endcall %}

{% call macro.prop('resizeMode?', '"center" | "contain" | "cover" | "none" | "repeat" | "stretch" = "cover"') %}
Determines how the image source is resized to fit the layout of the image element.
{% endcall %}

{% call macro.prop('source?', 'number | string | Source') %}
The image source. The string can be a path to an external resource or a base64 encoded resource. The number is an asset ID, e.g., from `require()` with a bundler that uses the `AssetRegistry`.
{% endcall %}

{% call macro.prop('src?', 'string') %}
The URL of the image. Takes precedence over `source`.
{% endcall %}

{% call macro.prop('tintColor?', 'ColorValue') %}
Changes the color of all the non-transparent pixels of the image. Also available as a style.
{% endcall %}

#### Source

{% call macro.prop('height?', 'number') %}
The height of the image, in pixels.
{% endcall %}

{% call macro.prop('uri', 'string') %}
The URL or data URI of the image.
{% endcall %}

{% call macro.prop('width?', 'number') %}
The width of the image, in pixels.
{% endcall %}

### Statics

{% call macro.prop('getSize', '(uri: string, success?: (width: number, height: number) => void, failure?: (error: unknown) => void) => Promise<{ width: number; height: number }> | undefined') %}
Retrieve the width and height (in pixels) of an image prior to displaying it. This method can fail if the image cannot be found, or fails to download. If `success` is passed, it is called with the size (or `failure` with the error) and the method returns `undefined`. Otherwise it returns a `Promise`.

To get the size, the image is loaded and then cached. To preload images, use `prefetch`.
{% endcall %}

{% call macro.prop('prefetch', '(url: string) => Promise<void>') %}
Prefetches a remote image for later use by downloading it. Once an image has been prefetched it is assumed to be in native browser caches and available for immediate rendering.
{% endcall %}

{% call macro.prop('queryCache', '(urls: readonly string[]) => Promise<Record<string, "disk/memory">>') %}
Performs cache interrogation. Returns a mapping from each cached URL to `"disk/memory"`.
{% endcall %}

{% call macro.prop('resolveAssetSource', '(source: Source | null | undefined) => { uri: string; width: number | null; height: number | null; scale: number } | null | undefined') %}
Resolves an asset reference into an object with `uri`, `width`, `height` and `scale`. Object and array sources are returned as-is, and strings as `{ uri }`.
{% endcall %}

---

## Examples

{{ macro.example('image') }}
