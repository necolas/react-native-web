---
title: ActivityIndicator
date: Last Modified
permalink: /docs/activity-indicator/index.html
eleventyNavigation:
  key: ActivityIndicator
  parent: Components
---

{% import "fragments/macros.html" as macro with context %}

:::lead
Displays a customizable activity indicator.
:::

```jsx
import { ActivityIndicator } from 'react-native';

<ActivityIndicator {...props} />;
```

---

## API

### Props

{% call macro.prop('...ViewProps', 'ViewProps') %}
All the props supported by [View]({{ '/docs/view' | url }}).
{% endcall %}

{% call macro.prop('animating?', 'boolean = true') %}
Set whether the activity indicator is animating.
{% endcall %}

{% call macro.prop('color?', 'ColorValue = "#1976D2"') %}
Set the color of the activity indicator.
{% endcall %}

{% call macro.prop('hidesWhenStopped?', 'boolean = true') %}
Set whether the activity indicator is hidden when not animating.
{% endcall %}

{% call macro.prop('size?', '"small" | "large" | number = "small"') %}
Set the size of the activity indicator.
{% endcall %}

---

## Examples

{{ macro.example('activity-indicator') }}
