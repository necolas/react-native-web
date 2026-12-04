import type { ComponentsType } from '../impl';

type Props = {
  breadth: number;
  components: ComponentsType;
  depth: number;
  id: number;
  wrap: number;
};

function Tree({ breadth, components, depth, id, wrap }: Props) {
  const { Box } = components;

  let result = (
    <Box color={id % 3} layout={depth % 2 === 0 ? 'column' : 'row'} outer>
      {depth === 0 && <Box color={(id % 3) + 3} fixed />}
      {depth !== 0 &&
        Array.from({ length: breadth }).map((_, i) => (
          <Tree
            breadth={breadth}
            components={components}
            depth={depth - 1}
            id={i}
            key={i} // oxlint-disable-line react/no-array-index-key
            wrap={wrap}
          />
        ))}
    </Box>
  );
  for (let i = 0; i < wrap; i++) {
    result = <Box>{result}</Box>;
  }
  return result;
}

export default Tree;
