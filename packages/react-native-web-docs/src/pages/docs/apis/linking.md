---
title: Linking
date: Last Modified
permalink: /docs/linking/index.html
eleventyNavigation:
  key: Linking
  parent: APIs
---

{% import "fragments/macros.html" as macro with context %}

:::lead
Linking gives you a general interface for securely opening external URLs from JavaScript.
:::

```js
import { Linking } from 'react-native';
```

---

## API

### Static methods

{% call macro.prop('addEventListener', '(type: string, listener: (...args: unknown[]) => void) => { remove: () => void }') %}
Adds a listener for an event. On web, the `"onOpen"` event is emitted with the URL after `openURL` opens it.
{% endcall %}

{% call macro.prop('canOpenURL', '(url: string) => Promise<boolean>') %}
Returns a `Promise` that always resolves to `true` on web.
{% endcall %}

{% call macro.prop('getInitialURL', '() => Promise<string>') %}
Returns a `Promise` that resolves to the string of the URL that initially loaded the app.
{% endcall %}

{% call macro.prop('openURL', '(url: string, target?: "_blank" | "_self" | "_parent" | "_top") => Promise<void>') %}
Try to open the given url in a secure fashion. The provided target (including `undefined`) will be passed as the window target, or "\_blank" if no target included. The method returns a Promise object. If the url opens, the promise is resolved. If not, the promise is rejected.
{% endcall %}

---

## Examples

{{ macro.example('linking') }}
