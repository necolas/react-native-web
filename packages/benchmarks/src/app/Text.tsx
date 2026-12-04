import type { ComponentProps } from 'react';
import { StyleSheet, Text } from 'react-native';

import { colors } from './theme';

type Props = ComponentProps<typeof Text>;

function AppText({ style, ...other }: Props) {
  return <Text {...other} style={[styles.baseText, style]} />;
}

const styles = StyleSheet.create({
  baseText: {
    color: colors.textBlack,
    fontSize: '1rem',
    lineHeight: '1.3125em'
  }
});

export default AppText;
