import { Fragment, memo } from 'react';
import { StyleSheet, View } from 'react-native';

import Text from './Text';

const fmt = (time: number) => time.toFixed(2).padStart(5, '0');

type Props = {
  benchmarkName: string;
  libraryName: string;
  mean?: number;
  meanLayout?: number;
  meanScripting?: number;
  sampleCount?: number;
  stdDev?: number;
};

const ReportCard = memo(function ReportCard({
  benchmarkName,
  libraryName,
  sampleCount,
  mean,
  meanLayout,
  meanScripting,
  stdDev
}: Props) {
  const sampleCountText = sampleCount != null ? `(${sampleCount})` : '';

  return (
    <View style={styles.root}>
      <View style={styles.left}>
        <Text numberOfLines={1} style={styles.bold}>
          {libraryName}
        </Text>
        <Text numberOfLines={1}>
          {benchmarkName} {sampleCountText}
        </Text>
      </View>
      <View style={styles.right}>
        {mean != null &&
        stdDev != null &&
        meanScripting != null &&
        meanLayout != null ? (
          <Fragment>
            <Text style={[styles.bold, styles.monoFont]}>
              {fmt(mean)} ±{fmt(stdDev)} ms
            </Text>
            <Text style={[styles.smallText, styles.monoFont]}>
              (S/L) {fmt(meanScripting)}/{fmt(meanLayout)} ms
            </Text>
          </Fragment>
        ) : (
          <Text style={styles.bold}>In progress…</Text>
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  bold: {
    fontWeight: 'bold'
  },
  smallText: { fontSize: 12 },
  monoFont: {
    fontFamily: 'monospace'
  },
  left: {
    width: '50%'
  },
  right: {
    flex: 1,
    alignItems: 'flex-end'
  }
});

export default ReportCard;
