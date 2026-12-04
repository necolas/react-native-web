import type { ComponentType, ReactNode } from 'react';

export type BoxProps = {
  children?: ReactNode;
  color?: number;
  fixed?: boolean;
  layout?: 'column' | 'row';
  outer?: boolean;
};

export type DotProps = {
  children?: ReactNode;
  color: string;
  size: number;
  x: number;
  y: number;
};

export type ComponentsType = {
  Box: ComponentType<BoxProps>;
  Dot?: ComponentType<DotProps>;
  Provider: ComponentType<{ children?: ReactNode }>;
};

const modules = import.meta.glob<{ default: ComponentsType }>(
  './implementations/*/index.ts',
  { eager: true }
);

// Maps each implementation folder name to its components
const implementations = Object.fromEntries(
  Object.entries(modules).map(([path, module]) => [
    path.split('/')[2] ?? '',
    module.default
  ])
);

export default implementations;
