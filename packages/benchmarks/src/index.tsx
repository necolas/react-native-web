import type { ComponentType } from 'react';
import { createRoot } from 'react-dom/client';

import App from './app/App';
import type { BenchmarkTypeValue, ComponentPropsType } from './app/Benchmark';
import SierpinskiTriangle from './cases/SierpinskiTriangle';
import Tree from './cases/Tree';
import implementations, { type ComponentsType } from './impl';

export type TestSetupType = {
  benchmarkType: BenchmarkTypeValue;
  Component: ComponentType<ComponentPropsType>;
  getComponentProps: (options: { cycle: number }) => ComponentPropsType;
  Provider: ComponentsType['Provider'];
  sampleCount: number;
};

export type TestsType = Record<string, Record<string, TestSetupType>>;

const createTestBlock = (
  fn: (components: ComponentsType) => Omit<TestSetupType, 'Provider'>
) =>
  Object.fromEntries(
    Object.entries(implementations).map(([name, components]) => [
      name,
      { ...fn(components), Provider: components.Provider }
    ])
  );

const tests = {
  'Mount deep tree': createTestBlock((components) => ({
    benchmarkType: 'mount',
    Component: Tree as unknown as ComponentType<ComponentPropsType>,
    getComponentProps: () => ({
      breadth: 2,
      components,
      depth: 7,
      id: 0,
      wrap: 1
    }),
    sampleCount: 50
  })),
  'Mount wide tree': createTestBlock((components) => ({
    benchmarkType: 'mount',
    Component: Tree as unknown as ComponentType<ComponentPropsType>,
    getComponentProps: () => ({
      breadth: 6,
      components,
      depth: 3,
      id: 0,
      wrap: 2
    }),
    sampleCount: 50
  })),
  'Update dynamic styles': createTestBlock((components) => ({
    benchmarkType: 'update',
    Component:
      SierpinskiTriangle as unknown as ComponentType<ComponentPropsType>,
    getComponentProps: ({ cycle }) => ({
      components,
      s: 200,
      renderCount: cycle,
      x: 0,
      y: 0
    }),
    sampleCount: 100
  }))
};

const root = document.querySelector('.root');

if (root != null) {
  createRoot(root).render(<App tests={tests} />);
}
