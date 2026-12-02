/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View
} from 'react-native';

import Example from '../../shared/example';

const AnimatedFlatList = Animated.createAnimatedComponent(FlatList);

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

function genItemData(count, start = 0) {
  const dataBlob = [];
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

const ItemComponent = memo(function ItemComponent(props) {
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
        {!item.noImage && <Image source={imgSource} style={styles.thumb} />}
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

function ItemSeparatorComponent({ highlighted }) {
  const style = highlighted
    ? [
        styles.itemSeparator,
        { marginLeft: 0, backgroundColor: 'rgb(217, 217, 217)' }
      ]
    : styles.itemSeparator;
  return <View style={style} />;
}

function Spindicator({ value }) {
  return (
    <Animated.View
      style={[
        styles.spindicator,
        {
          rotate: value.interpolate({
            inputRange: [0, 5000],
            outputRange: ['0deg', '360deg'],
            extrapolate: 'extend'
          })
        }
      ]}
    />
  );
}

function hashCode(str) {
  let hash = 15;
  for (let ii = str.length - 1; ii >= 0; ii--) {
    hash = (hash << 5) - hash + str.charCodeAt(ii);
  }
  return hash;
}

function getItemLayout(data, index, horizontal) {
  const [length, separator, header] = horizontal
    ? [HORIZ_WIDTH, 0, HEADER.width]
    : [ITEM_HEIGHT, SEPARATOR_HEIGHT, HEADER.height];
  return { length, offset: (length + separator) * index + header, index };
}

function SmallSwitchOption({ label, onValueChange, value }) {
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

function PlainInput(props) {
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

  const listRef = useRef(null);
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
  const [onViewableItemsChanged] = useState(() => (info) => {
    if (logViewableRef.current) {
      console.log(
        'onViewableItemsChanged: ',
        info.changed.map((v) => ({ ...v, item: '...' }))
      );
    }
  });

  useEffect(() => {
    listRef.current?.recordInteraction(); // e.g. flipping logViewable switch
  });

  const pressItem = useCallback((key) => {
    listRef.current?.recordInteraction();
    const index = Number(key);
    setData((data) => {
      const pressed = !data[index].pressed;
      const newData = [...data];
      newData[index] = {
        ...data[index],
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

  const renderItem = ({ item, separators }) => (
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
            onChangeText={(text) => {
              listRef.current?.scrollToIndex({
                viewPosition: 0.5,
                index: Number(text)
              });
            }}
            placeholder="scrollToIndex..."
          />
        </View>
        <View style={styles.options}>
          {Object.keys(options).map((key) => (
            <SmallSwitchOption
              key={key}
              label={key}
              onValueChange={(value) => {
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
            ? (data, index) => getItemLayout(data, index, options.horizontal)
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
