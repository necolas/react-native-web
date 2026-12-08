---
title: AppState
date: Last Modified
permalink: /docs/app-state/index.html
eleventyNavigation:
  key: AppState
  parent: APIs
---

{% import "fragments/macros.html" as macro with context %}

:::lead
AppState can tell you if the app is in the foreground or background, and notify you when the state changes.
:::

States: active (the app is running in the foreground), background (the page is hidden, i.e., another tab is selected or the window is minimized).

```js
import { AppState } from 'react-native';
```

---

## Hook

The `useAppState` hook returns the current app state and subscribes to state changes. When the state changes, the component that calls this hook re-renders.

```js
import { Text, useAppState } from 'react-native';

const AppStateHookExample = () => {
  const appState = useAppState();
  return <Text>Current state is: {appState}</Text>;
};
```

The hook returns `"active"` or `"background"`. During server rendering and hydration, it returns `"active"`, then re-renders with the actual state if it differs.

---

## API

### Static properties

{% call macro.prop('isAvailable', 'boolean') %}
Whether the browser environment supports `AppState`.
{% endcall %}

{% call macro.prop('currentState', '"active" | "background"') %}
Returns the current state of the app.
{% endcall %}

### Static methods

{% call macro.prop('addEventListener', '(type: string, listener: (state: "active" | "background") => void) => EventSubscription') %}
Add a listener to `AppState` changes. Listen to the `"change"` event type. The handler is called with the app state value.
{% endcall %}

---

## Examples

{{ macro.example('app-state') }}
