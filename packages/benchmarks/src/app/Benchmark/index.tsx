/**
 * The MIT License (MIT)
 * Copyright (c) 2017 Paul Armstrong
 * https://github.com/paularmstrong/react-component-benchmark
 */

import {
  type ComponentType,
  type Ref,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState
} from 'react';

import { getMean, getStdDev } from './math';
import type { BenchResultsType, SampleTimingType } from './types';

export const BenchmarkType = {
  MOUNT: 'mount',
  UPDATE: 'update'
} as const;

export type BenchmarkTypeValue =
  (typeof BenchmarkType)[keyof typeof BenchmarkType];

// Mount benchmarks render and record every odd cycle (the even cycles unmount)
// Update benchmarks render and record every cycle
const isRecordedCycle = (cycle: number, type: BenchmarkTypeValue) =>
  type === BenchmarkType.UPDATE || cycle % 2 === 1;

const isDone = (cycle: number, sampleCount: number, type: BenchmarkTypeValue) =>
  cycle >= (type === BenchmarkType.MOUNT ? sampleCount * 2 : sampleCount) - 1;

export type ComponentPropsType = Record<string, unknown>;

export type BenchmarkRef = {
  start: () => void;
};

type BenchmarkPropsType = {
  component: ComponentType<ComponentPropsType>;
  forceLayout?: boolean;
  getComponentProps: (options: { cycle: number }) => ComponentPropsType;
  onComplete: (x: BenchResultsType) => void;
  ref?: Ref<BenchmarkRef>;
  sampleCount?: number;
  timeout?: number;
  type?: BenchmarkTypeValue;
};

export default function Benchmark({
  component: Component,
  forceLayout,
  getComponentProps,
  onComplete,
  ref,
  sampleCount = 50,
  timeout = 10000, // 10 seconds
  type = BenchmarkType.MOUNT
}: BenchmarkPropsType) {
  const [state, setState] = useState(() => ({
    componentProps: getComponentProps({ cycle: 0 }),
    cycle: 0,
    running: false
  }));

  const rafRef = useRef<number | null>(null);
  const runningRef = useRef(false);
  const samplesRef = useRef<SampleTimingType[]>([]);
  const startTimeRef = useRef(0);

  const { componentProps, cycle, running } = state;

  // The timings start during render, so they include the render work
  if (running && !runningRef.current) {
    // oxlint-disable-next-line react/purity
    startTimeRef.current = performance.now();
  }
  runningRef.current = running;

  if (running && isRecordedCycle(cycle, type)) {
    // oxlint-disable-next-line react/purity
    samplesRef.current[cycle] = { scriptingStart: performance.now() };
  }

  useImperativeHandle(ref, () => ({
    start() {
      samplesRef.current = [];
      setState((state) => ({ ...state, running: true, cycle: 0 }));
    }
  }));

  useLayoutEffect(() => {
    const sample = samplesRef.current[cycle];

    if (sample != null && running && isRecordedCycle(cycle, type)) {
      sample.scriptingEnd = performance.now();

      // force style recalc that would otherwise happen before the next frame
      if (forceLayout) {
        sample.layoutStart = performance.now();
        // oxlint-disable-next-line no-unused-expressions
        document.body.offsetWidth;
        sample.layoutEnd = performance.now();
      }
    }

    if (!running) {
      return;
    }

    const now = performance.now();

    if (
      !isDone(cycle, sampleCount, type) &&
      now - startTimeRef.current < timeout
    ) {
      // Calculate the component props outside of the time recording (render)
      // so that it doesn't skew results
      const nextComponentProps = getComponentProps({ cycle });
      // make sure props always change for update tests
      if (type === BenchmarkType.UPDATE) {
        nextComponentProps['data-test'] = cycle;
      }

      rafRef.current = window.requestAnimationFrame(() => {
        setState((state) => ({
          ...state,
          cycle: state.cycle + 1,
          componentProps: nextComponentProps
        }));
      });
      return;
    }

    // Mount benchmarks leave holes in the array for the cycles they skip
    const samples = Object.values(samplesRef.current);

    setState((state) => ({ ...state, running: false, cycle: 0 }));

    const elapsedTimes = samples.map(
      ({ scriptingStart, scriptingEnd = 0, layoutEnd }) =>
        (layoutEnd || scriptingEnd) - scriptingStart
    );
    const scriptingTimes = samples.map(
      ({ scriptingStart, scriptingEnd = 0 }) => scriptingEnd - scriptingStart
    );
    const layoutTimes = samples.map(
      ({ layoutStart = 0, layoutEnd = 0 }) => layoutEnd - layoutStart
    );

    onComplete({
      sampleCount: samples.length,
      mean: getMean(elapsedTimes),
      stdDev: getStdDev(elapsedTimes),
      meanLayout: getMean(layoutTimes),
      meanScripting: getMean(scriptingTimes)
    });
  }, [
    cycle,
    forceLayout,
    getComponentProps,
    onComplete,
    running,
    sampleCount,
    timeout,
    type
  ]);

  useEffect(
    () => () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
      }
    },
    []
  );

  return running && isRecordedCycle(cycle, type) ? (
    <Component {...componentProps} />
  ) : null;
}
