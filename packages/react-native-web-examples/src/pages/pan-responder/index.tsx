import { useRef, useState } from 'react';
import {
  PanResponder,
  type PanResponderGestureState,
  StyleSheet,
  View
} from 'react-native';

import Example from '../../shared/example';

const CIRCLE_SIZE = 80;

function DraggableCircle() {
  const [position, setPosition] = useState({ left: 20, top: 84 });
  const [highlighted, setHighlighted] = useState(false);
  const previousPosition = useRef(position);

  const [panResponder] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        setHighlighted(true);
      },
      onPanResponderMove: (e, gestureState) => {
        setPosition({
          left: previousPosition.current.left + gestureState.dx,
          top: previousPosition.current.top + gestureState.dy
        });
      },
      onPanResponderRelease: (e, gestureState) => {
        handlePanResponderEnd(gestureState);
      },
      onPanResponderTerminate: (e, gestureState) => {
        handlePanResponderEnd(gestureState);
      }
    })
  );

  function handlePanResponderEnd(gestureState: PanResponderGestureState) {
    setHighlighted(false);
    previousPosition.current = {
      left: previousPosition.current.left + gestureState.dx,
      top: previousPosition.current.top + gestureState.dy
    };
  }

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.circle,
          position,
          { backgroundColor: highlighted ? 'blue' : 'green' }
        ]}
        {...panResponder.panHandlers}
      />
    </View>
  );
}

function LocationXY() {
  const [translateX, setTranslateX] = useState(0);

  const [panResponder] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onStartShouldSetPanResponderCapture: () => true,
      onPanResponderMove: (e, gestureState) => {
        console.log(e.nativeEvent.locationX, e.nativeEvent.locationY);
        setTranslateX(gestureState.dx);
      },
      onPanResponderTerminationRequest: () => true
    })
  );

  return (
    <View style={styles.box}>
      <View style={styles.outer} {...panResponder.panHandlers}>
        <View
          style={[styles.inner, { transform: `translateX(${translateX}px)` }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    position: 'absolute',
    left: 0,
    top: 0,
    touchAction: 'none'
  },
  container: {
    alignSelf: 'stretch',
    minHeight: 300,
    paddingTop: 64
  },
  box: {
    justifyContent: 'center',
    alignItems: 'center'
  },
  outer: {
    width: 250,
    height: 50,
    backgroundColor: 'skyblue'
  },
  inner: {
    width: 30,
    height: 30,
    backgroundColor: 'lightblue'
  }
});

export default function PanResponderPage() {
  return (
    <Example title="PanResponder">
      <DraggableCircle />
      <LocationXY />
    </Example>
  );
}
