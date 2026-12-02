---
title: ImageBackground
date: Last Modified
permalink: /docs/image-background/index.html
eleventyNavigation:
  key: ImageBackground
  parent: Components
---

{% import "fragments/macros.html" as macro with context %}

:::lead
An image component with support for child content.
:::

:::callout
**Note:** React Native 0.88 deprecates `ImageBackground`. Use a `View` with an absolutely positioned `Image`.
:::

```jsx
import { ImageBackground } from 'react-native';

<ImageBackground {...props}>{children}</ImageBackground>;
```

---

## API

### Props

{% call macro.prop('...ImageProps', 'ImageProps') %}
All the props supported by [Image]({{ '/docs/image' | url }}).
{% endcall %}

{% call macro.prop('children?', 'ReactNode') %}
Content to display over the image.
{% endcall %}

{% call macro.prop('imageRef?', 'Ref<HTMLElement>') %}
A ref to the inner `Image`. The `ref` prop is set on the outer view.
{% endcall %}

{% call macro.prop('imageStyle?', 'StyleProp<ImageStyle>') %}
Styles to forward to the image component.
{% endcall %}

{% call macro.prop('style?', 'StyleProp<ViewStyle>') %}
The style of the outer view. Use `imageStyle` to style the image.
{% endcall %}

## Examples

{{ macro.example('image-background') }}
