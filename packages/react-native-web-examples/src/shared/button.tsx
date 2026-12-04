import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

type Props = Omit<ComponentProps<typeof Pressable>, 'children' | 'style'> & {
  title: string;
};

export default function Button({ title, ...rest }: Props) {
  return (
    <Pressable {...rest} style={styles.button}>
      <Text style={styles.buttonText}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: 'lightblue',
    borderRadius: 10,
    paddingBlock: 5,
    paddingInline: 10
  },
  buttonText: {
    fontWeight: 'bold',
    textTransform: 'uppercase'
  }
});
