---
title: React Native compatibility
date: Last Modified
permalink: /docs/react-native-compatibility/index.html
eleventyNavigation:
  key: React Native compatibility
  parent: Start
  order: 5
---

:::lead
React Native for Web provides compatibility with the vast majority of React Native's JavaScript API. Features deprecated in React Native should be considered _unsupported_ in React Native for Web.
:::

**Best used with React Native >= 0.88**.

Visit the [React Native Directory](https://reactnative.directory/?web=true) to find React Native packages with known web support.

## Components

| Name                     | Status | Notes                                                                                                                                                                                         |
| :----------------------- | :----- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ActivityIndicator        | ✓      |                                                                                                                                                                                               |
| Button                   | ✓      |                                                                                                                                                                                               |
| FlatList                 | ✓      |                                                                                                                                                                                               |
| Image                    | ✓      | Missing multiple sources ([#515](https://github.com/necolas/react-native-web/issues/515)) and HTTP headers ([#1019](https://github.com/necolas/react-native-web/issues/1019)).                |
| ImageBackground          | ✓      |                                                                                                                                                                                               |
| InputAccessoryView       | ✘      | Renders a `View`.                                                                                                                                                                             |
| KeyboardAvoidingView     | (✓)    | Mock. No equivalent web APIs.                                                                                                                                                                 |
| Modal                    | ✓      |                                                                                                                                                                                               |
| Pressable                | ✓      |                                                                                                                                                                                               |
| RefreshControl           | ✘      | Not implemented ([#1027](https://github.com/necolas/react-native-web/issues/1027)). Renders a `View`.                                                                                         |
| SafeAreaView             | ✓      |                                                                                                                                                                                               |
| ScrollView               | ✓      | Missing momentum scroll events ([#1021](https://github.com/necolas/react-native-web/issues/1021)).                                                                                            |
| SectionList              | ✓      |                                                                                                                                                                                               |
| StatusBar                | (✓)    | Mock. No equivalent web APIs.                                                                                                                                                                 |
| Switch                   | ✓      |                                                                                                                                                                                               |
| Text                     | ✓      | No `onLongPress`. Won't be implemented ([#1011](https://github.com/necolas/react-native-web/issues/1011)).                                                                                    |
| TextInput                | ✓      | Missing rich text features ([#1023](https://github.com/necolas/react-native-web/issues/1023)), and auto-expanding behaviour ([#795](https://github.com/necolas/react-native-web/issues/795)). |
| TouchableHighlight       | ✓      |                                                                                                                                                                                               |
| TouchableNativeFeedback  | ✘      | Won't be implemented ([#1024](https://github.com/necolas/react-native-web/issues/1024)). Renders a `View`.                                                                                    |
| TouchableOpacity         | ✓      |                                                                                                                                                                                               |
| TouchableWithoutFeedback | ✓      |                                                                                                                                                                                               |
| View                     | ✓      |                                                                                                                                                                                               |
| VirtualizedList          | ✓      |                                                                                                                                                                                               |

## APIs

| Name                  | Status | Notes                                                                                                             |
| :-------------------- | :----- | :---------------------------------------------------------------------------------------------------------------- |
| AccessibilityInfo     | (✓)    | Uses media queries for contrast, motion, and transparency. Focus calls `focus()`. Other methods are mocks.        |
| Alert                 | ✘      | Not implemented ([#1026](https://github.com/necolas/react-native-web/issues/1026)). `Alert.alert()` does nothing. |
| Animated              | ✓      | Missing `useNativeDriver` support.                                                                                |
| Appearance            | ✓      |                                                                                                                   |
| AppRegistry           | ✓      | Includes additional support for server rendering with `getApplication`.                                           |
| AppState              | ✓      |                                                                                                                   |
| AssetRegistry         | ✓      |                                                                                                                   |
| BackHandler           | (✓)    | Mock. No equivalent web APIs.                                                                                     |
| Clipboard             | (✓)    | `getString` always resolves to an empty string.                                                                   |
| DeviceEventEmitter    | ✓      |                                                                                                                   |
| Dimensions            | ✓      |                                                                                                                   |
| Easing                | ✓      |                                                                                                                   |
| I18nManager           | (✓)    | Mock. See [localization](../localization/) for preferred approach.                                                |
| Keyboard              | (✓)    | Mock. Only `dismiss` works.                                                                                       |
| LayoutAnimation       | (✓)    | Missing translation to web animations.                                                                            |
| Linking               | ✓      |                                                                                                                   |
| LogBox                | (✓)    | Mock.                                                                                                             |
| NativeEventEmitter    | ✓      |                                                                                                                   |
| NativeModules         | (✓)    | Mock. Only contains `UIManager`.                                                                                  |
| PanResponder          | ✓      |                                                                                                                   |
| PixelRatio            | ✓      |                                                                                                                   |
| Platform              | ✓      |                                                                                                                   |
| PlatformColor         | ✓      | Mapped to CSS system colors.                                                                                      |
| Settings              | ✘      | No equivalent web APIs.                                                                                           |
| Share                 | ✓      | Only available over HTTPS. Read about the [Web Share API](https://w3c.github.io/web-share/).                      |
| StyleSheet            | ✓      |                                                                                                                   |
| UIManager             | ✓      |                                                                                                                   |
| Vibration             | (✓)    | Uses `navigator.vibrate`, which Chromium-based browsers support.                                                  |
| useAnimatedColor      | ✓      |                                                                                                                   |
| useAnimatedValue      | ✓      |                                                                                                                   |
| useAnimatedValueXY    | ✓      |                                                                                                                   |
| useAppState           | ✓      |                                                                                                                   |
| useColorScheme        | ✓      |                                                                                                                   |
| useVerticalBarEdgeIOS | (✓)    | Mock. Always returns `null`.                                                                                      |
| useWindowDimensions   | ✓      |                                                                                                                   |
