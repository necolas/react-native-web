---
title: Rendering
date: Last Modified
permalink: /docs/rendering/index.html
eleventyNavigation:
  key: Rendering
  parent: Concepts
---

:::lead
Client and server rendering with {{ site.name }}.
:::

React Native for Web can be used for multi-platform and web-only applications. It can be incrementally adopted by existing React Web apps and integrated with existing React Native apps.

{{ site.name }} components interoperate with React DOM components. They can be incrementally introduced at any point in an application's component tree. One thing to be aware of is that external CSS applied to _all_ tags in a document may interfere with the default rendering of some {{ site.name }} components.

---

## Client API

Render apps using [AppRegistry]({{ '/docs/app-registry' | url }}):

```js
// index.web.js

import { AppRegistry } from 'react-native';

import App from './src/App';

// register the app
AppRegistry.registerComponent('App', () => App);

AppRegistry.runApplication('App', {
  initialProps: {},
  rootTag: document.getElementById('root')
});
```

Or render individual components:

```js
import { render } from 'react-native-web';

import Header from './src/Header';

render(<Header />, document.getElementById('header'));
```

You might need to adjust the styles of the HTML document's root elements for your app to fill the viewport.

```html
<html style="height:100%">
  <body style="height:100%">
    <div id="root" style="display:flex;height:100%"></div>
  </body>
</html>
```

:::callout
**Warning!** Use the `AppRegistry` API to render the app. It wraps the app in a root view that fills the root element, applies the component from `setWrapperComponentProvider`, and supports server rendering and hydration.
:::

---

## Server API

Server-side rendering to HTML is supported using `AppRegistry`:

```js
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { AppRegistry } from 'react-native-web';

import App from './src/App';

// register the app
AppRegistry.registerComponent('App', () => App);

// prerender the app
const { element, getStyleElement } = AppRegistry.getApplication('App', {
  initialProps
});
// first the element
const html = renderToString(element);
// then the styles (optionally include a nonce if your CSP policy requires it)
const css = renderToStaticMarkup(getStyleElement({ nonce }));

// example HTML document string
const document = `
<!DOCTYPE html>
<html style="height:100%">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${css}
<body style="height:100%; overflow-y:hidden">
<div id="root" style="display:flex; height: 100%">
${html}
</div>
<script type="module" nonce="${nonce}" src="${bundlePath}"></script>
`;
```

On the client, call `runApplication` with `hydrate: true` and the same `initialProps`. The client reuses the `<style>` element rendered by the server.

```js
AppRegistry.runApplication('App', {
  hydrate: true,
  initialProps,
  rootTag: document.getElementById('root')
});
```
