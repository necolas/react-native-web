---
title: View
date: Last Modified
permalink: /docs/view/index.html
eleventyNavigation:
  key: View
  parent: Components
---

{% import "fragments/macros.html" as macro with context %}

:::lead
The fundamental layout primitive.
:::

View uses a flexbox column layout by default. Every instance of `View` uses relative positioning by default and the `zIndex` can only be used to control the relative Z-axis stacking of siblings within their parent.

Raw text nodes are **not** allowed as children of View. A View nested within a Text will render inline without altering its display or that of its children.

```jsx
import { View } from 'react-native';

<View {...props}>{children}</View>;
```

:::callout
**Did you know?** `View` elements do not support text content or text styles. Style properties like `fontFamily` are only supported on `Text` and `TextInput` elements.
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
The children of a `View` element can be other elements and must _not_ include strings (or components that render down to strings).
{% endcall %}

{% call macro.prop('dataSet?', 'Record<string, unknown>') %}
Equivalent to [HTMLElement.dataset](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dataset).
{% endcall %}

{% call macro.prop('dir?', '"ltr" | "rtl"') %}
Equivalent to [HTMLElement.dir](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/dir).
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

{% call macro.prop('onLayout?', '(event: LayoutChangeEvent) => void') %}
This is invoked when a component is mounted and when its layout changes. `x` and `y` are the offsets from the parent node.
{% endcall %}

{% call macro.prop('pointerEvents?', '"auto" | "box-none" | "box-only" | "none"') %}
Controls whether the view can be the target of pointer events. Equivalent to the `pointerEvents` style.
{% endcall %}

{% call macro.prop('style?', 'StyleProp<ViewStyle>') %}
Set the styles of the view.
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

{{ macro.example('view') }}
