---
title: Switch
date: Last Modified
permalink: /docs/switch/index.html
eleventyNavigation:
  key: Switch
  parent: Components
---

{% import "fragments/macros.html" as macro with context %}

:::lead
A controlled component that renders a boolean input.
:::

`Switch` requires an onValueChange callback that updates the value prop in order for the component to reflect user actions. If the value prop is not updated, the component will continue to render the supplied value prop instead of the expected result of any user actions.

```jsx
import { Switch } from 'react-native';

<Switch {...props} />;
```

---

## API

### Props

{% call macro.prop('...ViewProps', 'ViewProps') %}
All the props supported by [View]({{ '/docs/view' | url }}).
{% endcall %}

{% call macro.prop('disabled?', 'boolean') %}
Disables interactions with the element. If `true`, the user won't be able to interact with the switch.
{% endcall %}

{% call macro.prop('onValueChange?', '(value: boolean) => void') %}
Invoked with the new value when the value changes.
{% endcall %}

{% call macro.prop('thumbColor?', 'ColorValue') %}
The color of the thumb grip. Defaults to `#FAFAFA` when the switch is turned off and `#009688` when it is turned on.
{% endcall %}

{% call macro.prop('trackColor?', '{ false?: ColorValue; true?: ColorValue }') %}
The color of the track. `false` sets the color when the switch is turned off (default `#939393`), and `true` sets the color when it is turned on (default `#A3D3CF`).
{% endcall %}

{% call macro.prop('value?', 'boolean = false') %}
The value of the switch. If `true` the switch will be turned on.
{% endcall %}

---

## Examples

Custom sizes can be created using styles.

{{ macro.example('switch') }}
