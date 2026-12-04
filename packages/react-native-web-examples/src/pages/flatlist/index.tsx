import { memo, useCallback, useState } from 'react';
import {
  FlatList,
  type ListRenderItem,
  Pressable,
  StyleSheet,
  Text,
  View
} from 'react-native';

import Example from '../../shared/example';

const multiSelectData = ['First', 'Second', 'Third'].map((title, id) => ({
  id,
  title
}));
const minimalData = ['a', 'b', 'c', 'd', 'e'].map((key) => ({ key }));
const pageExamplesData = ['minimal', 'multiSelect'].map((type) => ({ type }));

type MyListItemProps = {
  id: number;
  onPressItem: (id: number) => void;
  selected: boolean;
  title: string;
};

const MyListItem = memo(function MyListItem({
  id,
  onPressItem,
  selected,
  title
}: MyListItemProps) {
  const textColor = selected ? 'red' : 'black';
  return (
    <Pressable onPress={() => onPressItem(id)}>
      <View>
        <Text style={[styles.listItemText, { color: textColor }]}>{title}</Text>
      </View>
    </Pressable>
  );
});

function MultiSelectList() {
  const [selected, setSelected] = useState(() => new Map<number, boolean>());

  const onPressItem = useCallback((id: number) => {
    setSelected((selected) => {
      const next = new Map(selected);
      next.set(id, !next.get(id));
      return next;
    });
  }, []);

  return (
    <FlatList
      data={multiSelectData}
      extraData={selected}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => (
        <MyListItem
          id={item.id}
          onPressItem={onPressItem}
          selected={!!selected.get(item.id)}
          title={item.title}
        />
      )}
    />
  );
}

const renderExampleItem: ListRenderItem<{ type: string }> = ({ item }) => {
  switch (item.type) {
    case 'minimal':
      // Example Minimal FlatList, directly from FlatList's own JSDoc details.
      // Appending our own view as a header to keep this example itself tightly matching the JSDoc.
      return (
        <View style={styles.exampleContainer}>
          <Text style={styles.exampleHeaderText}>Minimal FlatList:</Text>
          <FlatList
            data={minimalData}
            renderItem={({ item }) => (
              <Text style={styles.listItemText}>{item.key}</Text>
            )}
          />
        </View>
      );
    case 'multiSelect':
      // Example Multi-Select FlatList, directly from FlatList's own JSDoc details.
      // Appending our own view as a header to keep this example itself tightly matching the JSDoc.
      return (
        <View style={styles.exampleContainer}>
          <Text style={styles.exampleHeaderText}>Multi-Select FlatList:</Text>
          <MultiSelectList />
        </View>
      );
    default:
      throw new Error('Unexpected Item Type');
  }
};

export default function FlatListPage() {
  return (
    <Example title="FlatList">
      <FlatList
        ListFooterComponent={
          <Text style={styles.allExamplesFooter}>
            (Example ListFooterComponent Here)
          </Text>
        }
        ListHeaderComponent={
          <Text style={styles.allExamplesHeader}>
            (Example ListHeaderComponent Here)
          </Text>
        }
        data={pageExamplesData}
        renderItem={renderExampleItem}
      />
    </Example>
  );
}

const styles = StyleSheet.create({
  allExamplesFooter: { fontSize: 22 },
  allExamplesHeader: { fontSize: 22, marginBottom: 20 },
  exampleContainer: { marginBottom: 20 },
  exampleHeaderText: { fontSize: 18, fontWeight: 'bold' },
  listItemText: { fontSize: 16 }
});
