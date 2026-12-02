---
title: AppRegistry
date: Last Modified
permalink: /docs/app-registry/index.html
eleventyNavigation:
  key: AppRegistry
  parent: APIs
---

{% import "fragments/macros.html" as macro with context %}

:::lead
AppRegistry is the control point for registering, running, prerendering, and unmounting all apps.
:::

App root components should register themselves with `AppRegistry.registerComponent`. Apps can be run by invoking `AppRegistry.runApplication`.

```js
import { AppRegistry } from 'react-native';
```

---

## API

### Static methods

{% call macro.prop('getAppKeys', '() => string[]') %}
Returns an array of all registered app keys
{% endcall %}

{% call macro.prop('getApplication', '(appKey: string, params?: AppParams) => { element: ReactNode; getStyleElement: (props?: object) => ReactElement }') %}
A web-only method for server-side rendering to HTML and CSS. It returns an object containing the given application's `element` and `getStyleElement` function to get styles once the element is rendered.
{% endcall %}

{% call macro.prop('registerComponent', '(appKey: string, getComponent: () => ComponentType) => string') %}
Register a component provider under the given `key`.
{% endcall %}

{% call macro.prop('registerConfig', '(configs: readonly AppConfig[]) => void') %}
Register multiple applications.
{% endcall %}

{% call macro.prop('runApplication', '(appKey: string, params: AppParams) => { unmount: () => void }') %}
Renders the application registered under `appKey` into `params.rootTag`. Returns an object with an `unmount` method.
{% endcall %}

{% call macro.prop('setWrapperComponentProvider', '(provider: (params: AppParams | null | undefined) => ComponentType<{ children: ReactNode }>) => void') %}
Sets a component that wraps every application, e.g., to add context providers. Also used by `getApplication`.
{% endcall %}

{% call macro.prop('unmountApplicationComponentAtRootTag', '(rootTag: { unmount: () => void }) => void') %}
Unmounts an application. Call this function with the object that `runApplication` returns.
{% endcall %}

### AppConfig

{% call macro.prop('appKey', 'string') %}
The `key` under which the component is registered.
{% endcall %}

{% call macro.prop('component?', '() => ComponentType') %}
A function that returns a React element.
{% endcall %}

### AppParams

{% call macro.prop('callback?', '() => void') %}
Called when React rendering has finished.
{% endcall %}

{% call macro.prop('hydrate?', 'boolean') %}
If the client should hydrate server-rendered HTML.
{% endcall %}

{% call macro.prop('initialProps?', 'object') %}
The initial props passed to the root component.
{% endcall %}

{% call macro.prop('rootTag', 'HTMLElement') %}
The native element into which the application is rendered.
{% endcall %}
