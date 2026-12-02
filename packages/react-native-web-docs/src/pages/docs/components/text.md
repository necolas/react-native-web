---
title: Text
date: Last Modified
permalink: /docs/text/index.html
eleventyNavigation:
  key: Text
  parent: Components
---

{% import "fragments/macros.html" as macro with context %}

:::lead
The fundamental text primitive. `Text` inherits typographic styles from ancestor `Text` elements.
:::

`Text` has built in accessibility controls, enforces inline layout by default, provides limited inheritance of text styles, and supports `View` as children. It inherits typographic styles from ancestor `Text` elements (as long as the chain of text elements is not interrupted by a `View`). By default, text is rendered using the native platform’s algorithm to determine the directionality of the content language.

```jsx
import { Text } from 'react-native';

<Text {...props}>{children}</Text>;
```

::: callout
**Did you know?** Text styling in {{ site.name }} has stricter rules than it does on the web. Read the [Styling]({{ '/docs/styling' | url }}) guide to learn more.
:::

---

## API

### Props

{% call macro.prop('...AccessibilityProps') %}
The [accessibility props]({{ '/docs/accessibility' | url }}).
{% endcall %}

{% call macro.prop('...PointerProps') %}
The [PointerEvent props]({{ '/docs/interactions' | url }}).
{% endcall %}

{% call macro.prop('...FocusProps') %}
The [FocusEvent props]({{ '/docs/interactions' | url }}).
{% endcall %}

{% call macro.prop('...KeyboardProps') %}
The [KeyboardEvent props]({{ '/docs/interactions' | url }}).
{% endcall %}

{% call macro.prop('...ResponderProps') %}
The [GestureResponderEvent props]({{ '/docs/interactions' | url }}).
{% endcall %}

{% call macro.prop('children?', 'ReactNode') %}
The children of a `Text` element can be strings as well as other elements like `<View />` and `<Image />`. Nested text components will inherit the typographic styles of their parents.
{% endcall %}

{% call macro.prop('dataSet?', 'Record<string, unknown>') %}
Equivalent to [HTMLElement.dataset](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dataset).
{% endcall %}

{% call macro.prop('dir?', '"auto" | "ltr" | "rtl" = "auto"') %}
Equivalent to [HTMLElement.dir](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dir). The default value of `"auto"` is not set on _nested_ text elements.
{% endcall %}

{% call macro.prop('ellipsizeMode?', '"clip" | "head" | "middle" | "tail" = "tail"') %}
When `numberOfLines` is set, defines how the text is truncated. Only `"clip"` and `"tail"` are supported on web.
{% endcall %}

{% call macro.prop('focusable?', 'boolean') %}
Set whether the element can receive keyboard focus. `true` sets `tabIndex` to `0` and `false` sets it to `-1`. The `tabIndex` prop takes precedence.
{% endcall %}

{% call macro.prop('href?', 'string') %}
If `href` is defined, the view is rendered as an anchor tag pointing to this URL.
{% endcall %}

{% call macro.prop('hrefAttrs?', '{ download?: boolean | string; rel?: string; target?: string }') %}
If `href` is defined, this prop defines related attributes to include on the anchor (e.g., `download`, `rel`, `target`) which may modify its behavior.
{% endcall %}

{% call macro.prop('id?', 'string') %}
Equivalent to [HTMLElement.id](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/id).
{% endcall %}

{% call macro.prop('lang?', 'string') %}
Equivalent to [HTMLElement.lang](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/lang). This prop is used to infer writing direction if no `dir` is set.
{% endcall %}

{% call macro.prop('nativeID?', 'string') %}
Used as the `id` of the element. `id` takes precedence.
{% endcall %}

{% call macro.prop('numberOfLines?', 'number') %}
Truncates the text with an ellipsis after this many lines.
{% endcall %}

{% call macro.prop('onLayout?', '(event: LayoutChangeEvent) => void') %}
This is invoked when a component is mounted and when its layout changes. `x` and `y` are the offsets from the parent node.
{% endcall %}

{% call macro.prop('onPress?', '(event: MouseEvent) => void') %}
Called when the text is clicked. Stops the propagation of the click and gives the text a pointer cursor. `onClick` takes precedence.
{% endcall %}

{% call macro.prop('onTextLayout?', '(event: TextLayoutEvent) => void') %}
This is invoked when the text lines change. Each line has its position and size relative to the text content box, its text, and the metrics of its first font. Only the outermost `Text` calls it.
{% endcall %}

{% call macro.prop('pointerEvents?', '"auto" | "box-none" | "box-only" | "none"') %}
Controls whether the view can be the target of pointer events. Equivalent to the `pointerEvents` style.
{% endcall %}

{% call macro.prop('selectable?', 'boolean') %}
Set whether the user can select the text. `true` sets the `userSelect` style to `"text"` and `false` sets it to `"none"`.
{% endcall %}

{% call macro.prop('style?', 'StyleProp<TextStyle>') %}
Set the styles of the text. `Text` supports typographic styles in addition to those of `View`.
{% endcall %}

{% call macro.prop('tabIndex?', '0 | -1') %}
Set whether the view can receive keyboard focus.
{% endcall %}

{% call macro.prop('testID?', 'string') %}
Set the test selector label (via `data-testid`).
{% endcall %}

{% call macro.prop('title?', 'string') %}
Set the advisory information for the element (via `title`). Browsers usually show it as a tooltip on hover.
{% endcall %}

### Instance methods

{% call macro.prop('measure', '(callback: (x: number, y: number, width: number, height: number, pageX: number, pageY: number) => void) => void') %}
Measures the element. `x` and `y` are relative to the parent element, and `pageX` and `pageY` are relative to the viewport. Inside a `ScrollView`, `x` and `y` are relative to the scroll content. The callback is called asynchronously.
{% endcall %}

{% call macro.prop('measureInWindow', '(callback: (x: number, y: number, width: number, height: number) => void) => void') %}
Measures the element relative to the viewport. The callback is called asynchronously.
{% endcall %}

{% call macro.prop('measureLayout', '(relativeToNode: HTMLElement, onSuccess: (left: number, top: number, width: number, height: number) => void) => void') %}
Measures the element relative to `relativeToNode`. The callback is called asynchronously.
{% endcall %}

---

## Examples

{{ macro.example('text') }}
