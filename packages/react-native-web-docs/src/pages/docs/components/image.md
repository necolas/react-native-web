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
A static image to display while loading the image source.
{% endcall %}

{% call macro.prop('draggable?', 'boolean = false') %}
Set whether the image can be dragged with native browser behavior. (Web-only)
{% endcall %}

{% call macro.prop('onError?', '(event: ImageErrorEvent) => void') %}
Called when the image fails to load.
{% endcall %}

{% call macro.prop('onLoad?', '(event: ImageLoadEvent) => void') %}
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

{% call macro.prop('source?', 'string | Source') %}
The image source. The string can be a path to an external resource or a base64 encoded resource.
{% endcall %}

#### Source

{% call macro.prop('height?', 'number') %}
Set the styles of the view.
{% endcall %}

{% call macro.prop('uri', 'string') %}
Set the styles of the view.
{% endcall %}

{% call macro.prop('width?', 'number') %}
Set the styles of the view.
{% endcall %}

### Statics

{% call macro.prop('getSize', '(uri: string) => Promise<{ width: number; height: number }>') %}
Retrieve the width and height (in pixels) of an image prior to displaying it. This method can fail if the image cannot be found, or fails to download.

In order to retrieve the image dimensions, the image may first need to be loaded or downloaded, after which it will be cached. This means that in principle you could use this method to preload images, however it is not optimized for that purpose, and may in future be implemented in a way that does not fully load/download the image data. A proper, supported way to preload images will be provided as a separate API.
{% endcall %}

{% call macro.prop('prefetch', '(url: string) => Promise<void>') %}
Prefetches a remote image for later use by downloading it. Once an image has been prefetched it is assumed to be in native browser caches and available for immediate rendering.
{% endcall %}

{% call macro.prop('queryCache', '(urls: readonly string[]) => Promise<Record<string, "disk/memory">>') %}
Performs cache interrogation. Returns a mapping from URL to cache status: "disk", "memory", "disk/memory". If a requested URL is not in the mapping, it means it's not in the cache.
{% endcall %}

{% call macro.prop('resolveAssetSource', '(source: Source | null | undefined) => { uri: string; width: number | null; height: number | null; scale: number } | null | undefined') %}
Resolves an asset reference into an object with `uri`, `width`, `height` and `scale`. Object and array sources are returned as-is, and strings as `{ uri }`.
{% endcall %}

---

## Examples

{{ macro.example('image') }}
