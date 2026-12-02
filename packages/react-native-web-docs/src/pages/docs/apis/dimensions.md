---
title: Dimensions
date: Last Modified
permalink: /docs/dimensions/index.html
eleventyNavigation:
  key: Dimensions
  parent: APIs
---

{% import "fragments/macros.html" as macro with context %}

:::lead
Respond to changes in the viewport dimensions.
:::

Dimensions can change (e.g., when the device rotates). In components, use [`useWindowDimensions`]({{ '/docs/use-window-dimensions' | url }}), which updates on change.

```js
import { Dimensions } from 'react-native';
```

---

## API

### Static methods

{% call macro.prop('get', '(dimension: "window" | "screen") => Dimension') %}
Get a dimension (e.g., window or screen).
{% endcall %}

{% call macro.prop('set', '(dimensions: { window: Dimension; screen: Dimension }) => void') %}
This should only be called server-side with an estimate for initial dimensions to be used when pre-rendering pages on the server.
{% endcall %}

{% call macro.prop('addEventListener', '(type: "change", listener: (dimensions: { window: Dimension; screen: Dimension }) => void) => EventSubscription') %}
Add a listener to `Dimensions` changes. Listen to the `"change"` event type. The handler is called with the dimensions state. Call the `remove` method of the returned subscription to remove the listener.
{% endcall %}

### Dimension

{% call macro.prop('fontScale', 'number') %}
Always `1` on web.
{% endcall %}

{% call macro.prop('height', 'number') %}
The height of the dimension.
{% endcall %}

{% call macro.prop('scale', 'number') %}
The device pixel ratio.
{% endcall %}

{% call macro.prop('width', 'number') %}
The width of the dimension.
{% endcall %}

---

## Examples

{{ macro.example('dimensions') }}
