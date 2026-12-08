---
title: AccessibilityInfo
date: Last Modified
permalink: /docs/accessibility-info/index.html
eleventyNavigation:
  key: AccessibilityInfo
  parent: APIs
---

{% import "fragments/macros.html" as macro with context %}

:::lead
Query the user's accessibility preferences.
:::

On web, the contrast, motion and transparency preferences come from CSS media queries. The other methods return fixed values.

```js
import { AccessibilityInfo } from 'react-native';
```

---

## API

### Static methods

{% call macro.prop('addEventListener', '(eventName: string, handler: (enabled: boolean) => void) => { remove: () => void }') %}
Adds a listener for a preference change. On web, the supported events are `"highTextContrastChanged"`, `"reduceMotionChanged"` and `"reduceTransparencyChanged"`.
{% endcall %}

{% call macro.prop('getRecommendedTimeoutMillis', '(originalTimeout: number) => Promise<number>') %}
Resolves to `originalTimeout` on web.
{% endcall %}

{% call macro.prop('isHighTextContrastEnabled', '() => Promise<boolean>') %}
Resolves to `true` if the `(prefers-contrast: more)` media query matches.
{% endcall %}

{% call macro.prop('isReduceMotionEnabled', '() => Promise<boolean>') %}
Resolves to `true` if the `(prefers-reduced-motion: reduce)` media query matches. On the server, resolves to `true`.
{% endcall %}

{% call macro.prop('isReduceTransparencyEnabled', '() => Promise<boolean>') %}
Resolves to `true` if the `(prefers-reduced-transparency: reduce)` media query matches.
{% endcall %}

{% call macro.prop('isAccessibilityServiceEnabled', '() => Promise<boolean>') %}
Always resolves to `true` on web.
{% endcall %}

{% call macro.prop('isScreenReaderEnabled', '() => Promise<boolean>') %}
Always resolves to `true` on web.
{% endcall %}

{% call macro.prop('isBoldTextEnabled', '() => Promise<boolean>') %}
Always resolves to `false` on web. The same is true of `isDarkerSystemColorsEnabled`, `isGrayscaleEnabled`, `isInvertColorsEnabled`, `isShowBordersEnabled` and `prefersCrossFadeTransitions`.
{% endcall %}

{% call macro.prop('sendAccessibilityEvent', '(node: HTMLElement, eventType: "click" | "focus" | "viewHoverEnter" | "windowStateChange") => void') %}
Focuses the element when `eventType` is `"focus"`.
{% endcall %}
