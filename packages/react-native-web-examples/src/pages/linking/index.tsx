import { Linking, StyleSheet, Text } from 'react-native';

import Example from '../../shared/example';

const url = 'https://mathiasbynens.github.io/rel-noopener/malicious.html';

export default function LinkingPage() {
  function handlePress() {
    Linking.canOpenURL(url)
      .then(() => Linking.openURL(url))
      .catch((error: unknown) => {
        console.error(error);
      });
  }

  return (
    <Example title="Linking">
      <Text onPress={handlePress} style={styles.text}>
        Linking.openURL
      </Text>
      <Text
        href="https://mathiasbynens.github.io/rel-noopener/malicious.html"
        hrefAttrs={{
          target: '_blank'
        }}
        role="link"
        style={styles.text}
      >
        target="_blank"
      </Text>
    </Example>
  );
}

const styles = StyleSheet.create({
  text: {
    borderRadius: 5,
    borderStyle: 'solid',
    borderWidth: 1,
    marginVertical: 10,
    padding: 10
  }
});
