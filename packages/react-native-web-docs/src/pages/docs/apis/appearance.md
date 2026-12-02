---
title: Appearance
date: Last Modified
permalink: /docs/appearance/index.html
eleventyNavigation:
  key: Appearance
  parent: APIs
---

{% import "fragments/macros.html" as macro with context %}

:::lead
The Appearance module exposes information about the user's appearance preferences, such as their preferred color scheme (light or dark).
:::

```js
import { Appearance } from 'react-native';
```

---

## API

### Static methods

{% call macro.prop('addChangeListener', '(listener: (preferences: { colorScheme: "dark" | "light" }) => void) => { remove: () => void }') %}
Add an event handler that is called with `{colorScheme: "dark" | "light"}` when appearance preferences change. Returns a `remove` method used to remove the change listener.
{% endcall %}

{% call macro.prop('getColorScheme', '() => "dark" | "light"') %}
You can use the Appearance module to determine if the user prefers a dark color scheme. The color scheme can change (e.g., on a sunset schedule). In components, use [`useColorScheme`]({{ '/docs/use-color-scheme' | url }}), which updates on change.
{% endcall %}

{% call macro.prop('setColorScheme', '(colorScheme: "dark" | "light" | "auto" | "unspecified") => void') %}
Override the color scheme. Pass `"auto"` or `"unspecified"` to follow the user's preference again. The override is also set on the `color-scheme` style of the root element, so form controls, scroll bars and `light-dark()` follow it.
{% endcall %}
