---
title: Button
date: Last Modified
permalink: /docs/button/index.html
eleventyNavigation:
  key: Button
  parent: Components
---

{% import "fragments/macros.html" as macro with context %}

:::lead
A basic button that renders a `<button>` element.
:::

Use the `color` prop to change the color of the button. Use [Pressable]({{ '/docs/pressable' | url }}) to make a custom button.

```jsx
import { Button } from 'react-native';

<Button onPress={onPress} title="Press me" />;
```

---

## API

### Props

{% call macro.prop('accessibilityLabel?', 'string') %}
Overrides the `title` as the accessible label of the button.
{% endcall %}

{% call macro.prop('color?', 'string = "#2196F3"') %}
The background color of the button.
{% endcall %}

{% call macro.prop('disabled?', 'boolean') %}
If `true`, disables the button and removes it from the tab order.
{% endcall %}

{% call macro.prop('onPress?', '(event: MouseEvent | KeyboardEvent) => void') %}
Called when the button is pressed.
{% endcall %}

{% call macro.prop('testID?', 'string') %}
Set the test selector label (via `data-testid`).
{% endcall %}

{% call macro.prop('title', 'string') %}
The text of the button.
{% endcall %}

{% call macro.prop('type?', '"button" | "reset" | "submit"') %}
Set the `type` attribute of the `<button>` element.
{% endcall %}
