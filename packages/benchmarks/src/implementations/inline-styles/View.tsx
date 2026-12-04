import type { ComponentProps, CSSProperties } from 'react';

const compose = (s1?: CSSProperties, s2?: CSSProperties) => {
  if (s1 && s2) {
    return { ...s1, ...s2 };
  } else {
    return s1 || s2;
  }
};

type Props = ComponentProps<'div'>;

function View({ style, ...other }: Props) {
  return <div {...other} style={compose(viewStyle, style)} />;
}

const viewStyle = {
  alignItems: 'stretch',
  backgroundColor: 'transparent',
  border: '0 solid black',
  boxSizing: 'border-box',
  display: 'flex',
  flexBasis: 'auto',
  flexDirection: 'column',
  flexShrink: 0,
  listStyle: 'none',
  margin: 0,
  minHeight: 0,
  minWidth: 0,
  padding: 0,
  position: 'relative',
  zIndex: 0
} satisfies CSSProperties;

export default View;
