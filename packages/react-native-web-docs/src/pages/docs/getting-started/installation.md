---
title: Installation
date: Last Modified
permalink: /docs/installation/index.html
eleventyNavigation:
  key: Installation
  parent: Start
  order: 1
---

:::lead
An overview of how to install and use {{ site.name }}.
:::

React Native for Web can be used for multi-platform and web-only applications. It can be incrementally adopted by existing React Web apps and integrated with existing React Native apps.

{{ site.name }} requires React 19 (`react` and `react-dom`).

```shell
npm install react react-dom {{ site.packageName }}
```

The Babel plugin is recommended for build-time optimizations.

```shell
npm install --save-dev babel-plugin-react-native-web
```

---

## Quickstart

### Expo

[Expo](https://expo.dev) is a framework and a platform for universal React applications. [Expo for Web](https://docs.expo.dev/workflow/web/) uses React Native for Web, provides dozens of additional cross-platform APIs, includes web build optimizations, and is compatible with the broader React Native ecosystem. See the Expo docs for more information.

### Vite

[Vite](https://vite.dev) is a basic way to set up a simple, web-only React app. However, it's generally recommended that you use Expo.

```shell
npm create vite@latest my-app -- --template react
cd my-app
npm install react-native-web
```

Then alias `react-native` to `react-native-web` in the Vite config file (see [Compiling and Bundling]({{ '/docs/multi-platform' | url }}#compiling-and-bundling) for a complete configuration), and start the development server. For TypeScript, also follow the [TypeScript support]({{ '/docs/typescript-support' | url }}) steps.

```shell
npm run dev
```
