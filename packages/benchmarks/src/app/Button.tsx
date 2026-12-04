import type { ComponentProps } from 'react';
import { StyleSheet, Text, TouchableHighlight } from 'react-native';

type Props = {
  onPress?: ComponentProps<typeof TouchableHighlight>['onPress'];
  style?: ComponentProps<typeof TouchableHighlight>['style'];
  title: string;
};

export default function Button({ onPress, style, title }: Props) {
  return (
    <TouchableHighlight
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.button, style]}
    >
      <Text style={styles.text}>{title}</Text>
    </TouchableHighlight>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#2196F3',
    borderRadius: 0,
    justifyContent: 'center'
  },
  text: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '500',
    padding: 8,
    textAlign: 'center',
    textTransform: 'uppercase'
  }
});
