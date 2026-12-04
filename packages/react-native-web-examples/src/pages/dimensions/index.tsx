import { useEffect, useState } from 'react';
import { Dimensions, type ScaledSize, Text } from 'react-native';

import Example from '../../shared/example';

type DimensionsValue = {
  screen: ScaledSize;
  window: ScaledSize;
};

export default function DimensionsPage() {
  // Read on mount, so the server and client render the same first output
  const [dimensions, setDimensions] = useState<DimensionsValue | null>(null);

  useEffect(() => {
    setDimensions({
      screen: Dimensions.get('screen'),
      window: Dimensions.get('window')
    });

    const subscription = Dimensions.addEventListener('change', setDimensions);

    return () => {
      subscription.remove();
    };
  }, []);

  return (
    <Example title="Dimensions">
      <Text style={{ marginVertical: '1em' }}>
        window: {JSON.stringify(dimensions?.window, null, 2)}
      </Text>
      <Text>screen: {JSON.stringify(dimensions?.screen, null, 2)}</Text>
    </Example>
  );
}
