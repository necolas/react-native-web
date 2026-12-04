import type { CSSProperties, HTMLAttributes } from 'react';
import { styleq } from 'styleq';

type ViewProps = Omit<HTMLAttributes<HTMLDivElement>, 'style'> & {
  style?: Parameters<ReturnType<typeof styleq.factory>>[0];
};

const q = styleq.factory({ disableCache: false });

function View(props: ViewProps) {
  const [className, inlineStyle] = q([styles.root, props.style]);
  return (
    <div
      {...props}
      className={className}
      style={inlineStyle as CSSProperties | undefined}
    />
  );
}

const styles = {
  root: {
    $$css: true,
    'css-wkmxpp': 'css-wkmxpp'
  }
};

export default View;
