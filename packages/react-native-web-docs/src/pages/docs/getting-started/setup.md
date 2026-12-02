---
title: Setup
date: Last Modified
permalink: /docs/setup/index.html
eleventyNavigation:
  key: Setup
  parent: Start
  order: 2
---

:::lead
How to integrate React Native for Web with various development tools.
:::

Find out about package aliasing, package optimization, and customizing the app's HTML shell.

---

## Package aliasing

### Bundler

Configure your module bundler to alias the package to `react-native`. For example, modify your [Vite](https://vite.dev) configuration as follows (see [Compiling and Bundling]({{ '/docs/multi-platform' | url }}#compiling-and-bundling) for a complete configuration):

```js
// vite.config.js
import { defineConfig } from 'vite';

export default defineConfig({
  // ...the rest of your config

  resolve: {
    alias: [{ find: /^react-native$/, replacement: 'react-native-web' }]
  }
});
```

### Jest

[Jest](https://jestjs.io) can be configured to understand the aliased module. The package is only published as ES modules, so Jest must also transform it.

```js
{
  "moduleNameMapper": {
    "^react-native$": "react-native-web"
  },
  "transformIgnorePatterns": [
    "/node_modules/(?!react-native-web/)"
  ]
}
```

### Node.js

Node.js (22.15 or later) can alias `react-native` to `react-native-web` with a [module customization hook](https://nodejs.org/api/module.html#moduleregisterhooksoptions). This is useful if you want to pre-render the app (e.g., server-side rendering or build-time rendering).

```js
// alias.mjs
import { registerHooks } from 'node:module';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'react-native') {
      return nextResolve('react-native-web', context);
    }
    return nextResolve(specifier, context);
  }
});
```

Load the hook before your app:

```shell
node --import ./alias.mjs server.js
```

---

## Package optimization

The project's Babel plugin rewrites imports from `react-native` so that only the modules used by your app are loaded. With Vite, add it with `@rolldown/plugin-babel` (see [Compiling and Bundling]({{ '/docs/multi-platform' | url }}#compiling-and-bundling)).

```js
babel({ plugins: ['react-native-web'] });
```

---

## Root element

Full-screen React Native apps with a root `<ScrollView>` may require the following styles inlined in the HTML document shell.

```css
/* These styles make the body full-height */
html,
body {
  height: 100%;
}
/* These styles disable body scrolling if you are using <ScrollView> */
body {
  overflow: hidden;
}
/* These styles make the root element full-height */
#root {
  display: flex;
  height: 100%;
}
```
