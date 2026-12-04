import { useEffect, useRef } from 'react';
import { StyleSheet, Text } from 'react-native';
import { AppRegistry } from 'react-native-web';

import Example from '../../shared/example';

function App() {
  return <Text style={styles.text}>Should be red and bold</Text>;
}

const styles = StyleSheet.create({
  text: {
    color: 'red',
    fontWeight: 'bold'
  }
});

AppRegistry.registerComponent('App', () => App);

export default function AppStatePage() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const iframeBody = iframeRef.current?.contentWindow?.document.body;
    const shadowElement = shadowRef.current;

    if (iframeBody == null || shadowElement == null) {
      return;
    }

    const iframeRootTag = document.createElement('div');
    iframeRootTag.id = 'iframe-root';
    iframeBody.appendChild(iframeRootTag);
    const app1 = AppRegistry.runApplication('App', { rootTag: iframeRootTag });

    const shadowRoot = shadowElement.attachShadow({ mode: 'open' });
    const shadowRootTag = document.createElement('div');
    shadowRootTag.id = 'shadow-root';
    shadowRoot.appendChild(shadowRootTag);
    const app2 = AppRegistry.runApplication('App', { rootTag: shadowRootTag });

    return () => {
      app1.unmount();
      app2.unmount();
    };
  }, []);

  return (
    <Example title="AppRegistry">
      <Text>Styles in iframe</Text>
      <iframe ref={iframeRef} />
      <Text>Styles in ShadowRoot</Text>
      <div ref={shadowRef} />
    </Example>
  );
}
