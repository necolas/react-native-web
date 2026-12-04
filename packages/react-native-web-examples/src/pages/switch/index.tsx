import { useEffect, useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import Example from '../../shared/example';

function Divider() {
  return <View style={styles.divider} />;
}

export default function SwitchPage() {
  const [checked, setChecked] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setChecked(!checked);
    }, 2500);
    return () => {
      clearInterval(interval);
    };
  }, [checked]);

  return (
    <Example title="Switch">
      <View style={styles.row}>
        <Switch disabled={true} value={false} />
        <Divider />
        <Switch disabled={true} value={true} />
        <Divider />
        <Switch
          thumbColor="#fff"
          trackColor={{ true: '#E0245E' }}
          disabled={true}
          value={true}
        />
        <Divider />
        <Switch
          disabled={true}
          thumbColor="#fff"
          trackColor={{ false: '#E0245E' }}
          value={false}
        />
        <Divider />
        <Switch
          disabled={true}
          trackColor={{ true: '#E0245E', false: '#1DA1F2' }}
          value={false}
        />
        <Divider />
        <Switch
          disabled={true}
          trackColor={{ true: '#E0245E', false: '#1DA1F2' }}
          value={true}
        />
      </View>
      <View style={styles.row}>
        <Switch value={false} />
        <Divider />
        <Switch value={true} />
      </View>
      <View style={styles.row}>
        <Switch
          thumbColor="#1DA1F2"
          trackColor={{ true: '#ccc' }}
          value={true}
        />
        <Divider />
        <Switch
          thumbColor="#17BF63"
          trackColor={{ true: '#ccc' }}
          value={true}
        />
        <Divider />
        <Switch
          thumbColor="#FFAD1F"
          trackColor={{ true: '#ccc' }}
          value={true}
        />
        <Divider />
        <Switch
          thumbColor="#F45D22"
          trackColor={{ true: '#ccc' }}
          value={true}
        />
        <Divider />
        <Switch
          thumbColor="#794BC4"
          trackColor={{ true: '#ccc' }}
          value={true}
        />
        <Divider />
        <Switch
          thumbColor="#E0245E"
          trackColor={{ true: '#ccc' }}
          value={true}
        />
      </View>
      <View style={styles.row}>
        <Switch
          thumbColor="#fff"
          trackColor={{ true: '#1DA1F2' }}
          value={true}
        />
        <Divider />
        <Switch
          thumbColor="#fff"
          trackColor={{ true: '#17BF63' }}
          value={true}
        />
        <Divider />
        <Switch
          thumbColor="#fff"
          trackColor={{ true: '#FFAD1F' }}
          value={true}
        />
        <Divider />
        <Switch
          thumbColor="#fff"
          trackColor={{ true: '#F45D22' }}
          value={true}
        />
        <Divider />
        <Switch
          thumbColor="#fff"
          trackColor={{ true: '#794BC4' }}
          value={true}
        />
        <Divider />
        <Switch
          thumbColor="#fff"
          trackColor={{ true: '#E0245E' }}
          value={true}
        />
      </View>
      <View style={styles.row}>
        <Switch
          trackColor={{ true: '#ccc' }}
          thumbColor="#1DA1F2"
          value={false}
        />
        <Divider />
        <Switch
          trackColor={{ true: '#ccc' }}
          thumbColor="#17BF63"
          value={false}
        />
        <Divider />
        <Switch
          trackColor={{ true: '#ccc' }}
          thumbColor="#FFAD1F"
          value={false}
        />
        <Divider />
        <Switch
          trackColor={{ true: '#ccc' }}
          thumbColor="#F45D22"
          value={false}
        />
        <Divider />
        <Switch
          trackColor={{ true: '#ccc' }}
          thumbColor="#794BC4"
          value={false}
        />
        <Divider />
        <Switch
          trackColor={{ true: '#ccc' }}
          thumbColor="#E0245E"
          value={false}
        />
      </View>
      <View style={styles.row}>
        <Switch
          thumbColor="#fff"
          trackColor={{ false: '#1DA1F2' }}
          value={false}
        />
        <Divider />
        <Switch
          thumbColor="#fff"
          trackColor={{ false: '#17BF63' }}
          value={false}
        />
        <Divider />
        <Switch
          thumbColor="#fff"
          trackColor={{ false: '#FFAD1F' }}
          value={false}
        />
        <Divider />
        <Switch
          thumbColor="#fff"
          trackColor={{ false: '#F45D22' }}
          value={false}
        />
        <Divider />
        <Switch
          thumbColor="#fff"
          trackColor={{ false: '#794BC4' }}
          value={false}
        />
        <Divider />
        <Switch
          thumbColor="#fff"
          trackColor={{ false: '#E0245E' }}
          value={false}
        />
      </View>

      <View style={styles.row}>
        <Switch
          style={{ height: 32, width: 32 }}
          thumbColor="#1DA1F2"
          value={checked}
        />
      </View>
    </Example>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    marginVertical: 20
  },
  divider: {
    width: 10
  }
});
