---
title: StyleSheet
date: Last Modified
permalink: /docs/style-sheet/index.html
eleventyNavigation:
  key: StyleSheet
  parent: APIs
---

{% import "fragments/macros.html" as macro with context %}

:::lead
Work with strict styles that provide deterministic rendering and automatically adapt to localized writing direction.
:::

The StyleSheet abstraction converts predefined styles to (vendor-prefixed) CSS without requiring a compile-time step. Styles that cannot be resolved outside of the render loop (e.g., dynamic positioning) are usually applied as inline styles.

```js
import { StyleSheet } from 'react-native';
```

::: callout
**Did you know?** StyleSheet automatically merges styles and produces "utility" CSS for lightweight, reliable, and performant styling. Read more in the [styling]({{ '/docs/styling' | url }}) guide.
:::

---

## API

### Static properties

{% call macro.prop('absoluteFill', 'ViewStyle') %}
A very common pattern is to create overlays with position absolute and zero positioning, so `absoluteFill` can be used for convenience and to reduce duplication of these repeated styles.
{% endcall %}

{% call macro.prop('hairlineWidth', 'number') %}
Equal to 1px. This is not implemented using screen density as browsers may round sub-pixel values down to `0`, causing the line not to be rendered.
{% endcall %}

### Static methods

{% call macro.prop('compose', '<T, U>(style1: T, style2: U) => [T, U]') %}
Combines two styles into an array. `style2` overrides `style1`.
{% endcall %}

{% call macro.prop('create', '<T>(styles: T) => T') %}
Define style objects. Each key of the object passed to `create` must define a style object. These values should not be introspected at runtime.
{% endcall %}

{% call macro.prop('firstThatWorks', '<T>(...values: T[]) => T') %}
Define fallback values for a style property in `StyleSheet.create`. The browser uses the first value that it supports. (Web-only)

```js
const styles = StyleSheet.create({
  fullHeight: {
    height: StyleSheet.firstThatWorks('100dvh', '100vh')
  }
});
```

A `var()` value is merged with the next value: `firstThatWorks('var(--accent)', 'red')` gives `var(--accent, red)`.

Only the first value is used in inline styles, animated styles, `StyleSheet.flatten`, and for `animationKeyframes`, `fontFeatureSettings`, `fontVariant`, `pointerEvents`, `shadow*`, `textShadow*` and `transitionProperty`.
{% endcall %}

{% call macro.prop('flatten', '<T>(style: StyleProp<T>) => T') %}
Flatten an array of styles into a single style object. **This is not recommended as it is not compatible with static extraction of styles to CSS.**
{% endcall %}

{% call macro.prop('getSheet', '() => { id: string; textContent: string }') %}
Returns the ID and the CSS text of the style sheet that {{ site.name }} generates. Use it to render the styles in your own server rendering setup. (Web-only)
{% endcall %}

{% call macro.prop('resolve', '(styles: StyleProp<Style>, options?: { writingDirection?: "auto" | "ltr" | "rtl" }) => [string, CSSProperties | null, string]') %}
Resolves styles to the `className` and `style` props of a DOM element. Styles from `StyleSheet.create` become class names, and the other styles become an inline style object. Use it to style elements that you render without {{ site.name }} components. (Web-only)

```js
const [className, style] = StyleSheet.resolve([styles.root, { width }]);
return <div className={className} style={style} />;
```

{% endcall %}
