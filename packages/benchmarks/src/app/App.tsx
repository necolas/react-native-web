import {
  type ChangeEvent,
  type ComponentRef,
  useLayoutEffect,
  useRef,
  useState
} from 'react';
import {
  Pressable,
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle
} from 'react-native';
import { unstable_createElement as createElement } from 'react-native-web';

import type { TestsType } from '../index';
import Benchmark, { type BenchmarkRef } from './Benchmark';
import type { BenchResultsType } from './Benchmark/types';
import Button from './Button';
import { IconClear, IconEye } from './Icons';
import Layout from './Layout';
import ReportCard from './ReportCard';
import Text from './Text';
import { colors } from './theme';

const Overlay = () => <View style={[StyleSheet.absoluteFill, { zIndex: 2 }]} />;

type SelectProps = {
  disabled: boolean;
  onValueChange: (value: string) => void;
  options: string[];
  style?: StyleProp<ViewStyle>;
  value: string;
};

const Select = ({
  disabled,
  onValueChange,
  options,
  style,
  value
}: SelectProps) =>
  createElement('select', {
    disabled,
    onChange: (e: ChangeEvent<HTMLSelectElement>) =>
      onValueChange(e.target.value),
    style,
    value,
    children: options.map((option) =>
      createElement('option', { key: option, children: option, value: option })
    )
  });

type Props = {
  tests: TestsType;
};

type ResultType = BenchResultsType & {
  id: string;
  benchmarkName: string;
  libraryName: string;
};

type Status = 'complete' | 'idle' | 'running';

export default function App({ tests }: Props) {
  const [currentBenchmarkName, setCurrentBenchmarkName] = useState(
    () => Object.keys(tests)[0] ?? ''
  );
  const [currentLibraryName, setCurrentLibraryName] =
    useState('react-native-web');
  const [status, setStatus] = useState<Status>('idle');
  const [results, setResults] = useState<ResultType[]>([]);

  const benchmarkRef = useRef<BenchmarkRef>(null);
  const benchWrapperRef = useRef<HTMLElement | null>(null);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const shouldHideBenchmarkRef = useRef(false);

  // scroll the most recent result into view
  const scrollToEnd = () => {
    window.requestAnimationFrame(() => {
      scrollRef.current?.scrollToEnd();
    });
  };

  useLayoutEffect(() => {
    if (status === 'running') {
      if (shouldHideBenchmarkRef.current && benchWrapperRef.current) {
        benchWrapperRef.current.style.opacity = '0';
      }
      benchmarkRef.current?.start();
      scrollToEnd();
    }
  }, [status]);

  useLayoutEffect(() => {
    if (results.length > 0) {
      scrollToEnd();
    }
  }, [results]);

  const currentBenchmark = tests[currentBenchmarkName] ?? {};
  const currentImplementation = currentBenchmark[currentLibraryName];

  if (currentImplementation == null) {
    return null;
  }

  const { benchmarkType, Component, Provider, getComponentProps, sampleCount } =
    currentImplementation;

  const handleStart = () => {
    setStatus('running');
  };

  // hide the benchmark as it is performed (no flashing on screen)
  const handleVisuallyHideBenchmark = () => {
    shouldHideBenchmarkRef.current = !shouldHideBenchmarkRef.current;
    if (benchWrapperRef.current) {
      benchWrapperRef.current.style.opacity = shouldHideBenchmarkRef.current
        ? '0'
        : '1';
    }
  };

  const handleComplete = (benchResults: BenchResultsType) => {
    setResults((results) => [
      ...results,
      {
        ...benchResults,
        id: `${currentBenchmarkName}-${currentLibraryName}-${results.length}`,
        benchmarkName: currentBenchmarkName,
        libraryName: currentLibraryName
      }
    ]);
    setStatus('complete');
  };

  const handleClear = () => {
    setResults([]);
  };

  const setBenchWrapperRef = (ref: ComponentRef<typeof View> | null) => {
    benchWrapperRef.current = ref as unknown as HTMLElement | null;
  };

  return (
    <Layout
      actionPanel={
        <View>
          <View style={styles.pickers}>
            <View style={styles.pickerContainer}>
              <Text style={styles.pickerTitle}>Library</Text>
              <Text style={{ fontWeight: 'bold' }}>{currentLibraryName}</Text>

              <Select
                disabled={status === 'running'}
                onValueChange={setCurrentLibraryName}
                options={Object.keys(currentBenchmark)}
                style={styles.picker}
                value={currentLibraryName}
              />
            </View>
            <View style={{ width: 1, backgroundColor: colors.fadedGray }} />
            <View style={styles.pickerContainer}>
              <Text style={styles.pickerTitle}>Benchmark</Text>
              <Text>{currentBenchmarkName}</Text>
              <Select
                disabled={status === 'running'}
                onValueChange={setCurrentBenchmarkName}
                options={Object.keys(tests)}
                style={styles.picker}
                value={currentBenchmarkName}
              />
            </View>
          </View>

          <View style={{ flexDirection: 'row', height: 50 }}>
            <View style={styles.grow}>
              <Button
                onPress={handleStart}
                style={styles.button}
                title={status === 'running' ? 'Running…' : 'Run'}
              />
            </View>
          </View>

          {status === 'running' ? <Overlay /> : null}
        </View>
      }
      listPanel={
        <View style={styles.listPanel}>
          <View style={styles.grow}>
            <View style={styles.listBar}>
              <View style={styles.iconClearContainer}>
                <Pressable onPress={handleClear}>
                  <IconClear />
                </Pressable>
              </View>
            </View>
            <ScrollView ref={scrollRef} style={styles.grow}>
              {results.map((r) => (
                <ReportCard
                  benchmarkName={r.benchmarkName}
                  key={r.id}
                  libraryName={r.libraryName}
                  mean={r.mean}
                  meanLayout={r.meanLayout}
                  meanScripting={r.meanScripting}
                  sampleCount={r.sampleCount}
                  stdDev={r.stdDev}
                />
              ))}
              {status === 'running' ? (
                <ReportCard
                  benchmarkName={currentBenchmarkName}
                  libraryName={currentLibraryName}
                />
              ) : null}
            </ScrollView>
          </View>
          {status === 'running' ? <Overlay /> : null}
        </View>
      }
      viewPanel={
        <View style={styles.viewPanel}>
          <View style={styles.iconEyeContainer}>
            <Pressable onPress={handleVisuallyHideBenchmark}>
              <IconEye style={styles.iconEye} />
            </Pressable>
          </View>

          <Provider>
            {status === 'running' ? (
              <View ref={setBenchWrapperRef}>
                <Benchmark
                  component={Component}
                  forceLayout
                  getComponentProps={getComponentProps}
                  onComplete={handleComplete}
                  ref={benchmarkRef}
                  sampleCount={sampleCount}
                  timeout={20000}
                  type={benchmarkType}
                />
              </View>
            ) : (
              <Component {...getComponentProps({ cycle: 10 })} />
            )}
          </Provider>

          {status === 'running' ? <Overlay /> : null}
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  viewPanel: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    backgroundColor: 'black'
  },
  iconEye: {
    color: 'white',
    height: 32
  },
  iconEyeContainer: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 1
  },
  iconClearContainer: {
    height: '100%',
    marginLeft: 5
  },
  grow: {
    flex: 1
  },
  listPanel: {
    flex: 1,
    width: '100%',
    marginHorizontal: 'auto'
  },
  listBar: {
    padding: 5,
    alignItems: 'center',
    flexDirection: 'row',
    backgroundColor: colors.fadedGray,
    borderBottomWidth: 1,
    borderBottomColor: colors.mediumGray,
    justifyContent: 'flex-end'
  },
  pickers: {
    flexDirection: 'row'
  },
  pickerContainer: {
    flex: 1,
    padding: 5
  },
  pickerTitle: {
    fontSize: 12,
    color: colors.deepGray
  },
  picker: {
    ...StyleSheet.absoluteFill,
    appearance: 'none',
    opacity: 0,
    width: '100%'
  },
  button: {
    borderRadius: 0,
    flex: 1
  }
});
