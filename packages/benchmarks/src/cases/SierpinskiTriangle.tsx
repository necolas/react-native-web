import {
  interpolateBuPu,
  interpolatePurples,
  interpolateRdPu
} from 'd3-scale-chromatic';
import { Fragment } from 'react';

import type { ComponentsType } from '../impl';

const targetSize = 10;

type Props = {
  components: ComponentsType;
  depth?: number;
  renderCount?: number;
  s: number;
  x: number;
  y: number;
};

function SierpinskiTriangle({
  components,
  depth = 0,
  renderCount = 0,
  s,
  x,
  y
}: Props) {
  const { Dot } = components;

  if (!Dot) {
    return <span style={{ color: 'white' }}>No implementation available</span>;
  }

  if (s <= targetSize) {
    let fn;
    switch (depth) {
      case 1:
        fn = interpolatePurples;
        break;
      case 2:
        fn = interpolateBuPu;
        break;
      case 3:
      default:
        fn = interpolateRdPu;
    }

    // introduce randomness to ensure that repeated runs don't produce the same colors
    // oxlint-disable-next-line react/purity
    const color = fn((renderCount * Math.random()) / 20);
    return (
      <Dot
        color={color}
        size={targetSize}
        x={x - targetSize / 2}
        y={y - targetSize / 2}
      />
    );
  }

  const half = s / 2;

  return (
    <Fragment>
      <SierpinskiTriangle
        components={components}
        depth={1}
        renderCount={renderCount}
        s={half}
        x={x}
        y={y - half / 2}
      />
      <SierpinskiTriangle
        components={components}
        depth={2}
        renderCount={renderCount}
        s={half}
        x={x - half}
        y={y + half / 2}
      />
      <SierpinskiTriangle
        components={components}
        depth={3}
        renderCount={renderCount}
        s={half}
        x={x + half}
        y={y + half / 2}
      />
    </Fragment>
  );
}

export default SierpinskiTriangle;
