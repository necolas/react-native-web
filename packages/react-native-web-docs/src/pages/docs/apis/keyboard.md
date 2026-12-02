---
title: Keyboard
date: Last Modified
permalink: /docs/keyboard/index.html
eleventyNavigation:
  key: Keyboard
  parent: APIs
---

{% import "fragments/macros.html" as macro with context %}

:::lead
A mock of the React Native Keyboard API.
:::

On web, `dismiss` blurs the focused `TextInput`.

```js
import { Keyboard } from 'react-native';
```

---

## API

### Static methods

{% call macro.prop('dismiss', '() => void') %}
Blurs the focused `TextInput`.
{% endcall %}

{% call macro.prop('isVisible', '() => boolean') %}
Always returns `false` on web.
{% endcall %}
