import type {
  ComponentType,
  CSSProperties,
  ReactElement,
  ReactNode
} from 'react';
import type {
  AppRegistry as AppRegistryRN,
  ImageStyle,
  StyleProp,
  StyleSheet as StyleSheetRN,
  TextStyle,
  ViewStyle
} from 'react-native';

// See src/exports/AppRegistry/renderApplication.tsx
type Application = { unmount(): void };

// See src/exports/render/index.ts
type Root = {
  render: (children: ReactNode) => void;
  unmount: () => void;
};

// See src/exports/StyleSheet/compiler/fallbackValue.ts
type NonEmptyReadonlyArray<T> = readonly [T, ...T[]];
type FallbackItem = string | number | object;

// See src/exports/StyleSheet/index.ts
type StyleSheetOptions = {
  writingDirection?: 'auto' | 'ltr' | 'rtl';
};

export {
  AccessibilityInfo,
  ActivityIndicator,
  Alert,
  Animated,
  Appearance,
  AppState,
  AssetRegistry,
  BackHandler,
  Button,
  Clipboard,
  DeviceEventEmitter,
  Dimensions,
  Easing,
  findNodeHandle,
  FlatList,
  I18nManager,
  Image,
  ImageBackground,
  InputAccessoryView,
  Keyboard,
  KeyboardAvoidingView,
  LayoutAnimation,
  Linking,
  LogBox,
  Modal,
  NativeEventEmitter,
  NativeModules,
  PanResponder,
  PixelRatio,
  Platform,
  PlatformColor,
  Pressable,
  processColor,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  SectionList,
  Share,
  StatusBar,
  Switch,
  Text,
  TextInput,
  TouchableHighlight,
  TouchableNativeFeedback,
  TouchableOpacity,
  TouchableWithoutFeedback,
  UIManager,
  useAnimatedColor,
  useAnimatedValue,
  useAnimatedValueXY,
  useAppState,
  useColorScheme,
  useVerticalBarEdgeIOS,
  useWindowDimensions,
  Vibration,
  View,
  VirtualizedList
} from 'react-native';

// See src/exports/AppRegistry/index.ts
export const AppRegistry: Pick<
  typeof AppRegistryRN,
  | 'getAppKeys'
  | 'registerComponent'
  | 'registerConfig'
  | 'registerRunnable'
  | 'setComponentProviderInstrumentationHook'
  | 'setWrapperComponentProvider'
> & {
  getApplication(
    appKey: string,
    appParameters?: { initialProps?: object }
  ): {
    element: ReactElement;
    getStyleElement: (props?: object) => ReactElement;
  };
  runApplication(
    appKey: string,
    appParameters: {
      rootTag: Element;
      initialProps?: object;
      hydrate?: boolean;
      callback?: () => void;
    }
  ): Application;
  unmountApplicationComponentAtRootTag(rootTag: Application): void;
};

// See src/exports/StyleSheet/index.ts
export const StyleSheet: Omit<
  typeof StyleSheetRN,
  'setStyleAttributePreprocessor'
> & {
  firstThatWorks<const T extends NonEmptyReadonlyArray<FallbackItem>>(
    ...values: T
  ): T[number];
  getSheet(): {
    id: string;
    textContent: string;
  };
  resolve(
    styles?: StyleProp<ViewStyle | TextStyle | ImageStyle>,
    options?: StyleSheetOptions
  ): [string, CSSProperties | null, string];
};

export function render(element: ReactNode, root: Element): Root;

export function unmountComponentAtNode(root: Root): boolean;

export function unstable_createElement(
  component: string | ComponentType<any>,
  props?: object | null,
  options?: object,
  ...children: ReactNode[]
): ReactElement;

export function useLocaleContext(): {
  direction: 'auto' | 'ltr' | 'rtl';
  locale: string | null | undefined;
};
