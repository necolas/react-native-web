---
title: SafeAreaView
date: Last Modified
permalink: /docs/safe-area-view/index.html
eleventyNavigation:
  key: SafeAreaView
  parent: Components
---

{% import "fragments/macros.html" as macro with context %}

:::lead
A view that adds padding for the safe area of the device.
:::

:::callout
**Note:** React Native 0.88 deprecates `SafeAreaView`. Use [react-native-safe-area-context](https://github.com/AppAndFlow/react-native-safe-area-context), which supports web.
:::

The padding is set with the CSS `env(safe-area-inset-*)` values. For them to be non-zero, the page must have `viewport-fit=cover` in its viewport `<meta>` tag.

```jsx
import { SafeAreaView } from 'react-native';

<SafeAreaView style={styles.root}>{children}</SafeAreaView>;
```

---

## API

### Props

{% call macro.prop('...ViewProps', 'ViewProps') %}
All the props supported by [View]({{ '/docs/view' | url }}). Set `paddingTop`, `paddingRight`, `paddingBottom` or `paddingLeft` in `style` to override the safe area padding on that side.
{% endcall %}
