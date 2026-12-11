/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {
  type ComponentProps,
  type ComponentRef,
  memo,
  useCallback,
  useEffect,
  useRef,
  useState
} from 'react';
import {
  Animated,
  FlatList,
  Image,
  type ListRenderItem,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  type ListViewToken,
  View
} from 'react-native';

import Example from '../../shared/example';

const HEADER = { height: 30, width: 100 };
const SEPARATOR_HEIGHT = StyleSheet.hairlineWidth;
const HORIZ_WIDTH = 200;
const ITEM_HEIGHT = 72;
const VIEWABILITY_CONFIG = {
  minimumViewTime: 3000,
  viewAreaCoveragePercentThreshold: 100,
  waitForInteraction: true
};
const THUMB_URLS = [
  '/lists/like.png',
  '/lists/dislike.png',
  '/lists/call.png',
  '/lists/fist.png',
  '/lists/bandaged.png',
  '/lists/flowers.png',
  '/lists/heart.png',
  '/lists/liking.png',
  '/lists/party.png',
  '/lists/poke.png',
  '/lists/superlike.png',
  '/lists/victory.png'
].map((url) => process.env.basePath + url);
const LOREM_IPSUM =
  'Lorem ipsum dolor sit amet, ius ad pertinax oportere accommodare, an vix ' +
  'civibus corrumpit referrentur. Te nam case ludus inciderint, te mea facilisi adipiscing. Sea id ' +
  'integre luptatum. In tota sale consequuntur nec. Erat ocurreret mei ei. Eu paulo sapientem ' +
  'vulputate est, vel an accusam intellegam interesset. Nam eu stet pericula reprimique, ea vim illud ' +
  'modus, putant invidunt reprehendunt ne qui.';

type Item = {
  key: string;
  noImage?: boolean;
  pressed: boolean;
  text: string;
  title: string;
};

const AnimatedFlatList = Animated.createAnimatedComponent(FlatList<Item>);

function genItemData(count: number, start = 0) {
  const dataBlob: Item[] = [];
  for (let ii = start; ii < count + start; ii++) {
    const itemHash = Math.abs(hashCode('Item ' + ii));
    dataBlob.push({
      title: 'Item ' + ii,
      text: LOREM_IPSUM.substr(0, (itemHash % 301) + 20),
      key: String(ii),
      pressed: false
    });
  }
  return dataBlob;
}

type ItemComponentProps = {
  fixedHeight: boolean;
  horizontal: boolean;
  item: Item;
  onHideUnderlay: () => void;
  onPress: (key: string) => void;
  onShowUnderlay: () => void;
};

const ItemComponent = memo(function ItemComponent(props: ItemComponentProps) {
  const {
    fixedHeight,
    horizontal,
    item,
    onHideUnderlay,
    onPress,
    onShowUnderlay
  } = props;
  const itemHash = Math.abs(hashCode(item.title));
  const imgSource = THUMB_URLS[itemHash % THUMB_URLS.length];

  return (
    <Pressable
      onPress={() => onPress(item.key)}
      onPressIn={onShowUnderlay}
      onPressOut={onHideUnderlay}
      style={horizontal ? styles.horizItem : styles.item}
    >
      <View
        style={[
          styles.row,
          horizontal && { width: HORIZ_WIDTH },
          fixedHeight && { height: ITEM_HEIGHT }
        ]}
      >
        {!item.noImage && (
          <Image source={{ uri: imgSource }} style={styles.thumb} />
        )}
        <Text
          numberOfLines={horizontal || fixedHeight ? 3 : undefined}
          style={styles.text}
        >
          {item.title} - {item.text}
        </Text>
      </View>
    </Pressable>
  );
});

function FooterComponent() {
  return (
    <View style={styles.headerFooterContainer}>
      <SeparatorComponent />
      <View style={styles.headerFooter}>
        <Text>LIST FOOTER</Text>
      </View>
    </View>
  );
}

function HeaderComponent() {
  return (
    <View style={styles.headerFooterContainer}>
      <View style={styles.headerFooter}>
        <Text>LIST HEADER</Text>
      </View>
      <SeparatorComponent />
    </View>
  );
}

function SeparatorComponent() {
  return <View style={styles.separator} />;
}

function ItemSeparatorComponent({ highlighted }: { highlighted: boolean }) {
  const style = highlighted
    ? [
        styles.itemSeparator,
        { marginLeft: 0, backgroundColor: 'rgb(217, 217, 217)' }
      ]
    : styles.itemSeparator;
  return <View style={style} />;
}

function Spindicator({ value }: { value: Animated.Value }) {
  return (
    <Animated.View
      style={[
        styles.spindicator,
        {
          transform: [
            {
              rotate: value.interpolate({
                inputRange: [0, 5000],
                outputRange: ['0deg', '360deg'],
                extrapolate: 'extend'
              })
            }
          ]
        }
      ]}
    />
  );
}

function hashCode(str: string) {
  let hash = 15;
  for (let ii = str.length - 1; ii >= 0; ii--) {
    hash = (hash << 5) - hash + str.charCodeAt(ii);
  }
  return hash;
}

function getItemLayout(index: number, horizontal: boolean) {
  const [length, separator, header] = horizontal
    ? [HORIZ_WIDTH, 0, HEADER.width]
    : [ITEM_HEIGHT, SEPARATOR_HEIGHT, HEADER.height];
  return { length, offset: (length + separator) * index + header, index };
}

type SmallSwitchOptionProps = {
  label: string;
  onValueChange: (value: boolean) => void;
  value: boolean;
};

function SmallSwitchOption({
  label,
  onValueChange,
  value
}: SmallSwitchOptionProps) {
  return (
    <View style={styles.option}>
      <Text>{label}:</Text>
      <Switch
        onValueChange={onValueChange}
        style={styles.smallSwitch}
        value={value}
      />
    </View>
  );
}

function PlainInput(props: ComponentProps<typeof TextInput>) {
  return (
    <TextInput
      autoCapitalize="none"
      autoCorrect={false}
      style={styles.searchTextInput}
      {...props}
    />
  );
}

function SingleColumnExample() {
  const [data, setData] = useState(() => genItemData(100));
  const [filterText, setFilterText] = useState('');
  const [options, setOptions] = useState({
    virtualized: true,
    horizontal: false,
    fixedHeight: true,
    logViewable: false,
    inverted: false,
    debug: false
  });

  const listRef = useRef<ComponentRef<typeof FlatList<Item>>>(null);
  const logViewableRef = useRef(options.logViewable);
  logViewableRef.current = options.logViewable;

  const [scrollPos] = useState(() => new Animated.Value(0));
  const [scrollSinkX] = useState(() =>
    Animated.event([{ nativeEvent: { contentOffset: { x: scrollPos } } }], {
      useNativeDriver: false
    })
  );
  const [scrollSinkY] = useState(() =>
    Animated.event([{ nativeEvent: { contentOffset: { y: scrollPos } } }], {
      useNativeDriver: false
    })
  );

  // FlatList requires a stable onViewableItemsChanged callback
  const [onViewableItemsChanged] = useState(
    () => (info: { changed: ListViewToken[] }) => {
      if (logViewableRef.current) {
        console.log(
          'onViewableItemsChanged: ',
          info.changed.map((v) => ({ ...v, item: '...' }))
        );
      }
    }
  );

  useEffect(() => {
    listRef.current?.recordInteraction(); // e.g. flipping logViewable switch
  });

  const pressItem = useCallback((key: string) => {
    listRef.current?.recordInteraction();
    const index = Number(key);
    setData((data) => {
      const item = data[index];
      if (item == null) {
        return data;
      }
      const pressed = !item.pressed;
      const newData = [...data];
      newData[index] = {
        ...item,
        pressed,
        title: 'Item ' + key + (pressed ? ' (pressed)' : '')
      };
      return newData;
    });
  }, []);

  const onEndReached = useCallback(() => {
    setData((data) =>
      data.length >= 1000 ? data : data.concat(genItemData(100, data.length))
    );
  }, []);

  const renderItem: ListRenderItem<Item> = ({ item, separators }) => (
    <ItemComponent
      fixedHeight={options.fixedHeight}
      horizontal={options.horizontal}
      item={item}
      onHideUnderlay={separators.unhighlight}
      onPress={pressItem}
      onShowUnderlay={separators.highlight}
    />
  );

  const filterRegex = new RegExp(filterText, 'i');
  const filteredData = data.filter(
    (item) => filterRegex.test(item.text) || filterRegex.test(item.title)
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <View style={styles.options}>
          <PlainInput
            onChangeText={setFilterText}
            placeholder="Search..."
            value={filterText}
          />
          <PlainInput
            onChangeText={(text: string) => {
              listRef.current?.scrollToIndex({
                viewPosition: 0.5,
                index: Number(text)
              });
            }}
            placeholder="scrollToIndex..."
          />
        </View>
        <View style={styles.options}>
          {(Object.keys(options) as (keyof typeof options)[]).map((key) => (
            <SmallSwitchOption
              key={key}
              label={key}
              onValueChange={(value: boolean) => {
                setOptions((options) => ({ ...options, [key]: value }));
              }}
              value={options[key]}
            />
          ))}
          <Spindicator value={scrollPos} />
        </View>
      </View>
      <SeparatorComponent />
      <AnimatedFlatList
        ItemSeparatorComponent={ItemSeparatorComponent}
        ListFooterComponent={FooterComponent}
        ListHeaderComponent={<HeaderComponent />}
        contentContainerStyle={styles.list}
        data={filteredData}
        debug={options.debug}
        disableVirtualization={!options.virtualized}
        getItemLayout={
          options.fixedHeight
            ? (_data: unknown, index: number) =>
                getItemLayout(index, options.horizontal)
            : undefined
        }
        horizontal={options.horizontal}
        inverted={options.inverted}
        key={
          (options.horizontal ? 'h' : 'v') + (options.fixedHeight ? 'f' : 'd')
        }
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="always"
        numColumns={1}
        onEndReached={onEndReached}
        onRefresh={() => console.log('onRefresh: nothing to refresh :P')}
        onScroll={options.horizontal ? scrollSinkX : scrollSinkY}
        onViewableItemsChanged={onViewableItemsChanged}
        ref={listRef}
        refreshing={false}
        renderItem={renderItem}
        viewabilityConfig={VIEWABILITY_CONFIG}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'stretch',
    backgroundColor: 'rgb(239, 239, 244)',
    flex: 1
  },
  list: {
    backgroundColor: 'white'
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center'
  },
  searchRow: {
    padding: 10
  },
  headerFooter: {
    ...HEADER,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center'
  },
  headerFooterContainer: {
    backgroundColor: 'rgb(239, 239, 244)'
  },
  horizItem: {
    alignSelf: 'flex-start' // Necessary for touch highlight
  },
  item: {
    flex: 1
  },
  itemSeparator: {
    height: SEPARATOR_HEIGHT,
    backgroundColor: 'rgb(200, 199, 204)',
    marginLeft: 60
  },
  option: {
    flexDirection: 'row',
    padding: 8,
    paddingLeft: 0,
    alignItems: 'center'
  },
  row: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: 'white'
  },
  searchTextInput: {
    backgroundColor: 'white',
    borderColor: '#cccccc',
    borderRadius: 3,
    borderWidth: 1,
    paddingLeft: 8,
    paddingVertical: 0,
    height: 26,
    fontSize: 14,
    flexGrow: 1
  },
  separator: {
    height: SEPARATOR_HEIGHT,
    backgroundColor: 'rgb(200, 199, 204)'
  },
  smallSwitch: {
    top: 1,
    margin: -6,
    transform: 'scale(0.7)'
  },
  stacked: {
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 10
  },
  thumb: {
    width: 50,
    height: 50,
    left: -5
  },
  spindicator: {
    marginLeft: 'auto',
    marginTop: 8,
    width: 2,
    height: 16,
    backgroundColor: 'darkgray'
  },
  stackedText: {
    padding: 4,
    fontSize: 18
  },
  text: {
    flex: 1
  }
});

export default function ListsPage() {
  return (
    <Example title="Lists">
      <SingleColumnExample />
    </Example>
  );
}
