---
title: Multi-platform setup
date: Last Modified
permalink: /docs/multi-platform/index.html
eleventyNavigation:
  key: Multi-platform setup
  parent: Start
  order: 3
---

:::lead
How to integrate React Native for Web into an existing React Native codebase.
:::

Please read the [setup]({{ '/docs/setup' | url }}) guide first. If you have an existing React Native application, there are more areas that require attention and customization before most web bundlers can consume the non-standard JavaScript in packages produced by the React Native ecosystem. Additionally, 3rd party React Native packages with web support are listed in the [React Native Directory](https://reactnative.directory/?web=true).

If you are interested in making a multi-platform app it is _strongly recommended_ that you use [Expo](https://expo.dev) (or learn from the source code for the Web integration). Expo includes [web support](https://docs.expo.dev/workflow/web/) and takes care of all the configuration work required.

---

## Web-specific code

Minor platform differences can use the `Platform` module.

```js
import { Platform, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  box: { height: Platform.OS === 'web' ? 200 : 100 }
});
```

More significant platform differences should use platform-specific files (see the Vite configuration below for resolving `*.web.jsx` files):

For example, with the following files in your project:

```shell
MyComponent.android.jsx
MyComponent.ios.jsx
MyComponent.web.jsx
```

And the following import:

```js
import MyComponent from './MyComponent';
```

React Native will automatically import the correct variant for each specific target platform.

---

## Compiling and Bundling

What follows is only an _example_ of a basic way to package a Web app using [Vite](https://vite.dev). ([Metro](https://metrobundler.dev) is the React Native bundler. Expo uses Metro to [bundle web apps](https://docs.expo.dev/guides/customizing-metro/#web-support).)

Install Vite-related dependencies:

```shell
npm install --save-dev vite @vitejs/plugin-react @rolldown/plugin-babel @babel/core babel-plugin-react-native-web
```

The `babel-plugin-react-native-web` plugin rewrites imports from `react-native` so that only the modules used by your app are loaded.

Create a `vite.config.js` file at the root of your application:

```js
// vite.config.js

import babel from '@rolldown/plugin-babel';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const extensions = ['.tsx', '.ts', '.jsx', '.js'];

export default defineConfig({
  plugins: [
    react(),
    // Re-write paths to import only the modules needed by the app
    babel({ plugins: ['react-native-web'] })
  ],
  resolve: {
    // This will only alias the exact import "react-native"
    alias: [{ find: /^react-native$/, replacement: 'react-native-web' }],
    // If you're working on a multi-platform React Native app, web-specific
    // module implementations should be written in files using the extension
    // `.web.js` (or `.web.jsx`, `.web.ts`, `.web.tsx`).
    extensions: [
      ...extensions.map((extension) => `.web${extension}`),
      ...extensions,
      '.json'
    ]
  }
});
```

Create an `index.html` file at the root of your application, which loads your web-specific entry file:

```html
<!doctype html>
<html>
  <body>
    <div id="root"></div>
    <script type="module" src="/index.web.js"></script>
  </body>
</html>
```

To run in development from the root of your application:

```shell
npx vite
```

To build for production (the output is written to `dist`):

```shell
npx vite build
```

Please refer to the Vite documentation for more information on configuration.
