---
title: Styling
date: Last Modified
permalink: /docs/styling/index.html
eleventyNavigation:
  key: Styling
  parent: Concepts
---

{% import "fragments/macros.html" as macro with context %}

:::lead
{{ site.name }} relies on authoring styles in JavaScript and produces optimized CSS.
:::

Style declarations are authored in JavaScript and applied to elements using the `style` prop. {{ site.name }} includes a very small CSS reset that only removes unwanted User Agent styles beyond the reach of React components. Plain style objects render as inline styles.

```jsx
const style = { flex: 1, opacity: 0 };
const Component = () => <View style={style} />;
```

Style performance is improved when styles are defined outside of components using the `StyleSheet` API. Styles from `StyleSheet.create` compile to atomic CSS class names that deduplicate styles and provide reliable rendering.

```jsx
const styles = StyleSheet.create({ root: { flex: 1, opacity: 0 } });
const Component = () => <View style={styles.root} />;
```

All the React Native components accept a `style` property. The value can be a registered object, a plain object, or an array of objects. The array syntax will merge styles from left-to-right as normal JavaScript objects, and can be used to conditionally apply styles:

```jsx
<View style={[styles.element, isActive && styles.active]} />
```

To let other components customize the style of a component's children you can expose a prop so styles can be explicitly passed into the component.

```jsx
function List(props) {
  return (
    <View style={props.style}>
      {elements.map((element) => (
        <View style={[styles.element, props.elementStyle]} />
      ))}
    </View>
  );
}

function App() {
  return <List elementStyle={styles.listElement} style={styles.list} />;
}
```

You have greater control over how styles are composed when compared to using class names. For example, you may choose to accept a limited subset of style props in the component's API, and control the order and conditions of their merging.

---

## Styles API

{{ site.name }} supports all _long-form_ CSS properties. There is no direct support for `@`-rules, selectors, pseudo-selectors, and pseudo-elements, equivalents of which are demonstrated in the [styling patterns](#styling-patterns) section below.

### Short-form properties

The supported short-form CSS properties accept only a _single_ value.

{% call macro.prop('borderColor?', 'ColorValue') %}
Accepts only a single value that is applied to all sides.
{% endcall %}

{% call macro.prop('borderRadius?', 'number | string') %}
Accepts only a single value that is applied to all sides.
{% endcall %}

{% call macro.prop('borderStyle?', '"solid" | "dotted" | "dashed"') %}
Accepts only a single value that is applied to all sides.
{% endcall %}

{% call macro.prop('borderWidth?', 'DimensionValue') %}
Accepts only a single value that is applied to all sides.
{% endcall %}

{% call macro.prop('flex?', 'number') %}
Accepts only positive integers, `0`, or `-1`.
The value of `-1` is non-standard and equivalent to setting `flexGrow:0`, `flexShrink:1` and `flexBasis:"auto"`.
{% endcall %}

{% call macro.prop('inset?', 'DimensionValue') %}
Equivalent to [inset](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/inset).
{% endcall %}

{% call macro.prop('insetBlock?', 'DimensionValue') %}
Equivalent to [inset-block](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/inset-block).
{% endcall %}

{% call macro.prop('insetInline?', 'DimensionValue') %}
Equivalent to [inset-inline](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/inset-inline).
{% endcall %}

{% call macro.prop('margin?', 'DimensionValue') %}
Accepts only a single value that is applied to all sides.
{% endcall %}

{% call macro.prop('marginBlock?', 'DimensionValue') %}
Equivalent to [margin-block](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/margin-block).
{% endcall %}

{% call macro.prop('marginInline?', 'DimensionValue') %}
Equivalent to [margin-inline](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/margin-inline). Accepts only a single value.
{% endcall %}

{% call macro.prop('overflow?', '"auto" | "hidden" | "scroll" | "visible"') %}
Accepts only a single value that is applied to both axes.
{% endcall %}

{% call macro.prop('overscrollBehavior?', '"auto" | "contain" | "none"') %}
Accepts only a single value that is applied to both axes.
{% endcall %}

{% call macro.prop('padding?', 'DimensionValue') %}
Accepts only a single value that is applied to all sides.
{% endcall %}

{% call macro.prop('paddingBlock?', 'DimensionValue') %}
Equivalent to [padding-block](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/padding-block).
{% endcall %}

{% call macro.prop('paddingInline?', 'DimensionValue') %}
Equivalent to [padding-inline](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/padding-inline). Accepts only a single value.
{% endcall %}

### Non-standard properties

{{ site.name }} includes compatibility with the following non-standard React Native properties and values.

{% call macro.prop('animationKeyframes?', 'string | Record<string, unknown> | readonly (string | Record<string, unknown>)[]') %}
A web-only CSS extension for defining keyframes. The value is an object representing a [CSS keyframes definition](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Animations/Using). For example: `{ '0%': { opacity: 1 } }`.
{% endcall %}

{% call macro.prop('pointerEvents?', '"auto" | "box-none" | "box-only" | "none"') %}
Equivalent to [CSS pointer-events](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/pointer-events) with 2 additional values. A value of `"box-none"` preserves pointer events on the element's children; `"box-only"` disables pointer events on the element's children.
{% endcall %}

{% call macro.prop('writingDirection?', '"auto" | "ltr" | "rtl"') %}
Equivalent to [direction](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/direction).
{% endcall %}

#### Direction-independent properties

The React Native direction-independent properties are aliases of the standard logical properties. Both are converted to physical properties (e.g., `margin-left`) based on the writing direction.

| React Native              | Standard property        |
| :------------------------ | :----------------------- |
| `borderBottomEndRadius`   | `borderEndEndRadius`     |
| `borderBottomStartRadius` | `borderEndStartRadius`   |
| `borderEndColor`          | `borderInlineEndColor`   |
| `borderEndWidth`          | `borderInlineEndWidth`   |
| `borderStartColor`        | `borderInlineStartColor` |
| `borderStartWidth`        | `borderInlineStartWidth` |
| `borderTopEndRadius`      | `borderStartEndRadius`   |
| `borderTopStartRadius`    | `borderStartStartRadius` |
| `end`                     | `insetInlineEnd`         |
| `marginEnd`               | `marginInlineEnd`        |
| `marginHorizontal`        | `marginInline`           |
| `marginStart`             | `marginInlineStart`      |
| `marginVertical`          | `marginBlock`            |
| `paddingEnd`              | `paddingInlineEnd`       |
| `paddingHorizontal`       | `paddingInline`          |
| `paddingStart`            | `paddingInlineStart`     |
| `paddingVertical`         | `paddingBlock`           |
| `start`                   | `insetInlineStart`       |

#### Array values

These properties also accept an array of values: `backgroundImage`, `backgroundPosition`, `backgroundRepeat`, `backgroundSize`, `boxShadow`, `filter`, `transform`, `transformOrigin` and `transitionProperty`.

#### Fallback values

Use [`StyleSheet.firstThatWorks`]({{ '/docs/style-sheet' | url }}) to define fallback values for a property. The browser uses the first value that it supports.

---

## Text style inheritance

Web developers will be used to setting "global" font styles that are applied to the entire document, taking advantage of inherited CSS properties.

```css
html {
  font-family: Arial, sans-serif;
  font-size: 16px;
  color: #333;
}
```

However, this approach is problematic for component-based systems, as the rendering of a component may be affected by text styles unexpectedly inherited from its ancestors. {{ site.name }} adopts the same inheritance restrictions found in React Native: all text nodes **must** be contained by a `Text` component and cannot be rendered directly within a `View`; and text style inheritance is only available within `Text` subtrees.

```jsx
// BAD
<View>Some text</View>
// GOOD
<View><Text>Some text</Text></View>
```

The consequence of this is that default text styles cannot be set on `View` for an entire subtree. Although this may seem limiting, it ensures that different design systems can co-exist on the same page and text styles are always encapsulated. The recommended way to use consistent text styles across your application is to create a custom text component (e.g., `AppText`) that implements those styles and forms the basis of further app-specific text customization.

```jsx
<View>
  <AppHeaderText>App header text</AppHeaderText>
  <AppText>App default text</AppText>
</View>
```

This still allows for text style inheritance within the `Text` subtree.

```jsx
const bold = { fontWeight: 'bold' }
const red = { color: 'red' }

<Text style={bold}>
  I am bold
  <Text style={red}>and red</Text>
</Text>
```

This approach means that components are designed with isolation in mind. You should be able to drop a component anywhere in your application, trusting that as long as the props are the same, it will _look and behave_ the same way. Text properties that could inherit from outside of the props would break this isolation.

---

## Styling patterns

The styling system in React Native is a way of defining the styles your application requires; it does not concern itself with _where_ or _when_ those styles are applied to elements. As a result, there is no dedicated Media Query or pseudo-class API built into the styling system. Instead, the state of the application should be derived from the equivalent JavaScript APIs that have the benefit of not being limited to modifying only styles.

### Responsive layouts

To adapt to the viewport, use [`useWindowDimensions`]({{ '/docs/use-window-dimensions' | url }}). To adapt to the dimensions of a container, use the `onLayout` prop found on all the core components. Both let you swap out entire components, not just styles.

### Interaction states

Interactions such as hover, focus, and press should be implemented using events (e.g., `onFocus`). Components like `Pressable` expose interaction state in a ready-to-use form.

### Debugging

Use React DevTools to inspect components and their styles, and Fast Refresh to see your edits. In development, class names include the property name (e.g., `r-margin-crgep1`), which helps when you inspect the DOM.

---

## How it works

Style resolution is deterministic and slightly different from CSS. In the following HTML/CSS example, the `.margin` selector is defined last in the CSS and takes precedence over the previous rules, resulting in a margin of `0,0,0,0`.

```html
<style>
  .marginTop {
    margin-top: 10px;
  }
  .marginBottom {
    margin-bottom: 20px;
  }
  .margin {
    margin: 0;
  }
</style>

<div class="marginTop marginBottom margin"></div>
```

But with `StyleSheet.create`, the most _precise_ style property takes precedence, resulting in margins of `10,0,20,0`.

```jsx
const styles = StyleSheet.create({
  marginTop: { marginTop: 10 },
  marginBottom: { marginBottom: 20 },
  margin: { margin: 0 }
});

const Box = () => (
  <View style={[styles.marginTop, styles.marginBottom, styles.margin]} />
);
```

{{ site.name }} transforms styles objects into CSS and inline styles. Any styles defined using `StyleSheet.create` will ultimately be rendered using CSS class names. Each rule is broken down into declarations, and the resulting key-value pairs are mapped to unique "atomic CSS" class names. Long-form properties (e.g., `marginTop`) are inserted with a higher precedence than short-form properties (e.g., `margin`).

Input:

```jsx
const Box = () => <View style={styles.box} />;

const styles = StyleSheet.create({
  box: {
    margin: 0
  }
});
```

Output:

```html
<style>
  .r-crgep1 {
    margin: 0px;
  }
</style>

<div class="r-crgep1"></div>
```

This ensures that CSS order doesn't impact rendering and CSS rules are efficiently deduplicated. Rather than the total CSS growing in proportion to the number of _rules_, it grows in proportion to the number of _unique declarations_. As a result, the DOM style sheet is only written to when new unique declarations are defined and it is usually small enough to be pre-rendered and inlined.

Class names are deterministic, which means that the resulting CSS and HTML is consistent across builds – important for large apps using code-splitting and deploying incremental updates.

At runtime, styles from `StyleSheet.create` resolve to class names, and plain style objects resolve to inline styles. The results are memoized.
