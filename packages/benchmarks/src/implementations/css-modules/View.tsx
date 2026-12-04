import classnames from 'classnames';
import type { ComponentProps } from 'react';

import styles from './view-styles.module.css';

type Props = ComponentProps<'div'>;

function View(props: Props) {
  return (
    <div {...props} className={classnames(styles.initial, props.className)} />
  );
}

export default View;
