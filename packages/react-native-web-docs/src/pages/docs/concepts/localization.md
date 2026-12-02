---
title: Localization
date: Last Modified
permalink: /docs/localization/index.html
eleventyNavigation:
  key: Localization
  parent: Concepts
---

{% import "fragments/macros.html" as macro with context %}

:::lead
A guide to producing localized layout for different locales.
:::

{{ site.name }} provides simple mechanisms to automatically flip layouts to match the writing direction of the app or a specific component tree.

## Localization styles

Use direction-independent style properties as much as possible: CSS logical properties (e.g., `marginInlineStart`) or their [React Native names]({{ '/docs/styling/#non-standard-properties' | url }}) (e.g., `marginStart`). {{ site.name }} flips them based on the writing direction of the ancestor tree.

```jsx
// "start" is "left" for LTR and "right" for RTL
const style = { paddingInlineStart: 10, marginInlineStart: 10 };
return <View style={style} />;
```

## Localization props

To automatically flip the layout of a component and its subtree, you can either:

1. Set the `dir` prop to the desired writing direction (e.g., `"rtl"`).
2. Set the `lang` prop to the locale of the content.

```jsx
<View dir="ltr">...</View>
<Text lang="ar">...</Text>
```

To set the direction of the whole app, set `dir` or `lang` on the root view. `I18nManager` is a mock.

By default, the native writing direction of `Text` and `TextInput` components is set to `"auto"`. This uses the browser's built-in writing direction algorithm to detect whether the text should be displayed left-to-right or right-to-left.

## Localization hook

The `useLocaleContext` hook can be used for fine-grained control of layout, e.g., flipping images or transforms. It returns the writing `direction` and the `locale` of the closest ancestor with a `dir` or `lang` prop, or `"ltr"` and `"en-US"` by default.

```jsx
import { useLocaleContext } from 'react-native-web';

const { direction, locale } = useLocaleContext();

const isRTL = direction === 'rtl';
const style = { transform: [{ scaleX: isRTL ? -1 : 1 }] };

<Image source="forward.svg" style={style} />
<Image source={isRTL ? 'back.svg' : 'forward.svg'} />
```
