---
title: Touchables
date: Last Modified
permalink: /docs/touchables/index.html
eleventyNavigation:
  key: Touchables
  parent: Components
---

{% import "fragments/macros.html" as macro with context %}

:::lead
Support for TouchableHighlight, TouchableOpacity, and TouchableWithoutFeedback.
:::

The touchable components respond to touch, mouse, and keyboard interactions. [Pressable]({{ '/docs/pressable' | url }}) has the same features and also exposes the interaction state.

```jsx
import {
  TouchableHighlight,
  TouchableOpacity,
  TouchableWithoutFeedback
} from 'react-native';

<TouchableOpacity onPress={onPress}>{children}</TouchableOpacity>;
```

---

## API

### TouchableWithoutFeedback props

`TouchableWithoutFeedback` takes a single child and sets the props and event handlers on it.

{% call macro.prop('...AccessibilityProps') %}
The [accessibility props]({{ '/docs/accessibility' | url }}).
{% endcall %}

{% call macro.prop('children', 'ReactElement') %}
A single element.
{% endcall %}

{% call macro.prop('delayLongPress?', 'number = 450') %}
How long to delay calling `onLongPress` after `onPressIn` is called.
{% endcall %}

{% call macro.prop('delayPressIn?', 'number = 50') %}
How long to delay calling `onPressIn` after an interaction begins.
{% endcall %}

{% call macro.prop('delayPressOut?', 'number = 0') %}
How long to delay calling `onPressOut` after an interaction ends.
{% endcall %}

{% call macro.prop('disabled?', 'boolean') %}
If `true`, disables the element and removes it from the tab order.
{% endcall %}

{% call macro.prop('focusable?', 'boolean = true') %}
Set whether the element can receive keyboard focus.
{% endcall %}

{% call macro.prop('nativeID?', 'string') %}
Used as the `id` of the element.
{% endcall %}

{% call macro.prop('onBlur?', '(event: FocusEvent) => void') %}
Called when the element loses focus.
{% endcall %}

{% call macro.prop('onFocus?', '(event: FocusEvent) => void') %}
Called when the element receives focus.
{% endcall %}

{% call macro.prop('onLayout?', '(event: LayoutChangeEvent) => void') %}
Called when the element is mounted and when its layout changes.
{% endcall %}

{% call macro.prop('onLongPress?', '(event: GestureResponderEvent | KeyboardEvent) => void') %}
Called when a press lasts longer than `delayLongPress`.
{% endcall %}

{% call macro.prop('onPress?', '(event: MouseEvent | KeyboardEvent) => void') %}
Called when the element is pressed.
{% endcall %}

{% call macro.prop('onPressIn?', '(event: GestureResponderEvent | KeyboardEvent) => void') %}
Called when a press starts, after `delayPressIn` ms.
{% endcall %}

{% call macro.prop('onPressOut?', '(event: GestureResponderEvent | KeyboardEvent) => void') %}
Called when a press ends, after `delayPressOut` ms.
{% endcall %}

{% call macro.prop('rejectResponderTermination?', 'boolean') %}
If `true`, the element keeps the responder during a press when an ancestor (e.g., a `ScrollView`) requests it.
{% endcall %}

{% call macro.prop('testID?', 'string') %}
Set the test selector label (via `data-testid`).
{% endcall %}

{% call macro.prop('title?', 'string') %}
Set the advisory information for the element (via `title`).
{% endcall %}

{% call macro.prop('type?', '"button" | "reset" | "submit"') %}
Sets the `type` attribute of the `<button>` element (rendered with `role="button"`).
{% endcall %}

### TouchableOpacity props

`TouchableOpacity` renders a `View`. On press, the opacity of the view is decreased.

{% call macro.prop('...ViewProps', 'ViewProps') %}
All the props supported by [View]({{ '/docs/view' | url }}).
{% endcall %}

{% call macro.prop('...TouchableWithoutFeedbackProps') %}
All the props of `TouchableWithoutFeedback`, except that `children` can be any node.
{% endcall %}

{% call macro.prop('activeOpacity?', 'number = 0.2') %}
The opacity of the view when it is pressed.
{% endcall %}

### TouchableHighlight props

`TouchableHighlight` renders a `View` around its single child. On press, the opacity of the child is decreased and the background color of the view shows through.

{% call macro.prop('...ViewProps', 'ViewProps') %}
All the props supported by [View]({{ '/docs/view' | url }}).
{% endcall %}

{% call macro.prop('...TouchableWithoutFeedbackProps') %}
All the props of `TouchableWithoutFeedback`.
{% endcall %}

{% call macro.prop('activeOpacity?', 'number = 0.85') %}
The opacity of the child when it is pressed.
{% endcall %}

{% call macro.prop('onHideUnderlay?', '() => void') %}
Called when the underlay is hidden.
{% endcall %}

{% call macro.prop('onShowUnderlay?', '() => void') %}
Called when the underlay is shown.
{% endcall %}

{% call macro.prop('underlayColor?', 'ColorValue = "black"') %}
The background color of the view when it is pressed.
{% endcall %}
