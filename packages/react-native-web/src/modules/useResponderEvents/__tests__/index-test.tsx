/**
 * Copyright (c) Nicolas Gallagher.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { act, render } from '@testing-library/react';
import { domEvent, releasePointers } from 'dom-event-testing-library';
import { type RefObject, createRef } from 'react';
import {
  assert,
  afterEach,
  beforeEach,
  describe,
  expect,
  test,
  vi
} from 'vitest';

import useResponderEvents from '..';
import type { ResponderEvent } from '../createResponderEvent';
import { getResponderNode, terminateResponder } from '../ResponderSystem';

type DivRef = RefObject<HTMLDivElement | null>;

const pointerTypes = ['mouse', 'touch', 'pen'] as const;

describe('useResponderEvents', () => {
  afterEach(() => {
    // make sure all tests end with the current responder being reset
    terminateResponder();
  });

  test.for(pointerTypes)(
    'does nothing when no elements want to respond: %s',
    (pointerType) => {
      const targetRef = createRef<HTMLDivElement>();
      const Component = () => {
        useResponderEvents(targetRef, {
          onStartShouldSetResponder: vi.fn()
        });
        return <div ref={targetRef} />;
      };

      // render
      render(<Component />);
      // gesture
      domEvent.pointerdown(targetRef.current, { pointerType });
      // no responder should be active
      expect(getResponderNode()).toBeNull();
    }
  );

  test('does nothing for "mousedown" with non-primary buttons', () => {
    const targetRef = createRef<HTMLDivElement>();
    const Component = () => {
      useResponderEvents(targetRef, {
        onStartShouldSetResponderCapture: vi.fn(() => true),
        onStartShouldSetResponder: vi.fn(() => true)
      });
      return <div ref={targetRef} />;
    };

    // render
    render(<Component />);
    // auxiliary, secondary, back and forward buttons with their "buttons" bitmask
    const pairs = [
      { button: 1, buttons: 4 },
      { button: 2, buttons: 2 },
      { button: 3, buttons: 8 },
      { button: 4, buttons: 16 }
    ];
    // gesture
    for (const { button, buttons } of pairs) {
      domEvent.pointerdown(targetRef.current, {
        pointerType: 'mouse',
        button,
        buttons
      });
    }
    expect(getResponderNode()).toBeNull();
  });

  test('does nothing for "mousedown" with ignored modifier keys', () => {
    const targetRef = createRef<HTMLDivElement>();
    const Component = () => {
      useResponderEvents(targetRef, {
        onStartShouldSetResponderCapture: vi.fn(() => true),
        onStartShouldSetResponder: vi.fn(() => true)
      });
      return <div ref={targetRef} />;
    };

    // render
    render(<Component />);
    const acceptedModifierKeys = ['metaKey', 'shiftKey'];
    const ignoredModifierKeys = ['altKey', 'ctrlKey'];
    // gesture
    act(() => {
      ignoredModifierKeys.forEach((modifierKey) => {
        domEvent.pointerdown(targetRef.current, {
          pointerType: 'mouse',
          [modifierKey]: true
        });
      });
    });
    expect(getResponderNode()).toBeNull();
    // gesture
    act(() => {
      acceptedModifierKeys.forEach((modifierKey) => {
        domEvent.pointerdown(targetRef.current, {
          pointerType: 'mouse',
          [modifierKey]: true
        });
      });
    });
    expect(getResponderNode()).not.toBeNull();
  });

  test('recognizes mouse interactions after touch interactions', () => {
    const targetRef = createRef<HTMLDivElement>();
    const targetCallbacks = {
      onStartShouldSetResponder: vi.fn(() => true),
      onResponderGrant: vi.fn()
    };
    const Component = () => {
      useResponderEvents(targetRef, targetCallbacks);
      return <div ref={targetRef} />;
    };

    // render
    render(<Component />);
    // touch gesture
    domEvent.press(targetRef.current, { pointerType: 'touch' });
    expect(targetCallbacks.onResponderGrant).toHaveBeenCalledOnce();
    // mouse gesture
    domEvent.press(targetRef.current, { pointerType: 'mouse' });
    expect(targetCallbacks.onResponderGrant).toHaveBeenCalledTimes(2);
    // touch gesture with move
    domEvent.pointerdown(targetRef.current, { pointerType: 'touch' });
    domEvent.pointermove(targetRef.current, { pointerType: 'touch' });
    domEvent.pointerup(targetRef.current, { pointerType: 'touch' });
    expect(targetCallbacks.onResponderGrant).toHaveBeenCalledTimes(3);
    // mouse gesture
    domEvent.press(targetRef.current, { pointerType: 'mouse' });
    expect(targetCallbacks.onResponderGrant).toHaveBeenCalledTimes(4);
  });

  // NOTE: this is only needed for performance reasons while the
  // `touchBank` is an array.
  test.for([123456, -1, -123456])(
    'normalizes touch identifiers: %s',
    (pointerId) => {
      const targetRef = createRef<HTMLDivElement>();
      let identifier!: number;
      const Component = () => {
        useResponderEvents(targetRef, {
          onStartShouldSetResponder: () => true,
          onResponderStart: vi.fn((e: ResponderEvent) => {
            identifier = e.nativeEvent.identifier;
          })
        });
        return <div ref={targetRef} />;
      };

      // render
      render(<Component />);
      // gesture
      domEvent.pointerdown(targetRef.current, {
        pointerId,
        pointerType: 'touch'
      });
      expect(identifier).toBeGreaterThanOrEqual(0);
      expect(identifier).toBeLessThanOrEqual(20);
      domEvent.pointerup(targetRef.current, {
        pointerId,
        pointerType: 'touch'
      });
    }
  );

  test('finds the single active touch with negative identifiers', () => {
    const targetRef = createRef<HTMLDivElement>();
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    const Component = () => {
      useResponderEvents(targetRef, {
        onStartShouldSetResponder: () => true
      });
      return <div ref={targetRef} />;
    };

    try {
      // render
      render(<Component />);
      // gesture
      domEvent.pointerdown(targetRef.current, {
        pointerId: -1,
        pointerType: 'touch'
      });
      domEvent.pointerdown(targetRef.current, {
        pointerId: -2,
        pointerType: 'touch'
      });
      domEvent.pointerup(targetRef.current, {
        pointerId: -1,
        pointerType: 'touch'
      });
      expect(consoleError).not.toHaveBeenCalled();
      domEvent.pointerup(targetRef.current, {
        pointerId: -2,
        pointerType: 'touch'
      });
    } finally {
      consoleError.mockRestore();
    }
  });

  /**
   * SET: onStartShouldSetResponderCapture
   */

  describe('onStartShouldSetResponderCapture', () => {
    let grandParentRef: DivRef;
    let parentRef: DivRef;
    let targetRef: DivRef;

    beforeEach(() => {
      grandParentRef = createRef<HTMLDivElement>();
      parentRef = createRef<HTMLDivElement>();
      targetRef = createRef<HTMLDivElement>();
    });

    test.for(pointerTypes)(
      'start grants responder to grandParent: %s',
      (pointerType) => {
        let grantCurrentTarget: ResponderEvent['currentTarget'];
        const grandParentCallbacks = {
          onStartShouldSetResponderCapture: vi.fn((e: ResponderEvent) => {
            return true;
          }),
          onResponderGrant: vi.fn((e: ResponderEvent) => {
            grantCurrentTarget = e.currentTarget;
          })
        };
        const parentCallbacks = {
          onStartShouldSetResponderCapture: vi.fn(() => true)
        };
        const targetCallbacks = {
          onStartShouldSetResponderCapture: vi.fn(() => true)
        };

        const Component = () => {
          useResponderEvents(grandParentRef, grandParentCallbacks);
          useResponderEvents(parentRef, parentCallbacks);
          useResponderEvents(targetRef, targetCallbacks);
          return (
            <div ref={grandParentRef}>
              <div ref={parentRef}>
                <div ref={targetRef} />
              </div>
            </div>
          );
        };

        // render
        render(<Component />);
        // gesture start
        domEvent.pointerdown(targetRef.current, { pointerType });
        // responder set (capture phase)
        expect(
          grandParentCallbacks.onStartShouldSetResponderCapture
        ).toHaveBeenCalledOnce();
        expect(
          parentCallbacks.onStartShouldSetResponderCapture
        ).not.toHaveBeenCalled();
        expect(
          targetCallbacks.onStartShouldSetResponderCapture
        ).not.toHaveBeenCalled();
        // responder grant
        expect(getResponderNode()).toBe(grandParentRef.current);
        expect(grandParentCallbacks.onResponderGrant).toHaveBeenCalledOnce();
        expect(grantCurrentTarget).toBe(grandParentRef.current);
        // gesture end
        domEvent.pointerup(targetRef.current, { pointerType });
        // no responder should be set
        expect(getResponderNode()).toBeNull();
      }
    );

    test.for(pointerTypes)(
      'start grants responder to parent: %s',
      (pointerType) => {
        const grandParentCallbacks = {
          onStartShouldSetResponderCapture: vi.fn(() => false)
        };
        const parentCallbacks = {
          onStartShouldSetResponderCapture: vi.fn(() => true),
          onResponderGrant: vi.fn()
        };
        const targetCallbacks = {
          onStartShouldSetResponderCapture: vi.fn(() => true)
        };

        const Component = () => {
          useResponderEvents(grandParentRef, grandParentCallbacks);
          useResponderEvents(parentRef, parentCallbacks);
          useResponderEvents(targetRef, targetCallbacks);
          return (
            <div ref={grandParentRef}>
              <div ref={parentRef}>
                <div ref={targetRef} />
              </div>
            </div>
          );
        };

        // render
        render(<Component />);
        // gesture start
        domEvent.pointerdown(targetRef.current, { pointerType });
        // responder set (capture phase)
        expect(
          grandParentCallbacks.onStartShouldSetResponderCapture
        ).toHaveBeenCalledOnce();
        expect(
          parentCallbacks.onStartShouldSetResponderCapture
        ).toHaveBeenCalledOnce();
        expect(
          targetCallbacks.onStartShouldSetResponderCapture
        ).not.toHaveBeenCalled();
        // responder grant
        expect(getResponderNode()).toBe(parentRef.current);
        expect(parentCallbacks.onResponderGrant).toHaveBeenCalledOnce();
        // gesture end
        domEvent.pointerup(targetRef.current, { pointerType });
        // no responder should be set
        expect(getResponderNode()).toBeNull();
      }
    );

    test.for(pointerTypes)(
      'start grants responder to child: %s',
      (pointerType) => {
        const grandParentCallbacks = {
          onStartShouldSetResponderCapture: vi.fn(() => false)
        };
        const parentCallbacks = {
          onStartShouldSetResponderCapture: vi.fn(() => false)
        };
        const targetCallbacks = {
          onStartShouldSetResponderCapture: vi.fn(() => true),
          onResponderGrant: vi.fn()
        };

        const Component = () => {
          useResponderEvents(grandParentRef, grandParentCallbacks);
          useResponderEvents(parentRef, parentCallbacks);
          useResponderEvents(targetRef, targetCallbacks);
          return (
            <div ref={grandParentRef}>
              <div ref={parentRef}>
                <div ref={targetRef} />
              </div>
            </div>
          );
        };

        // render
        render(<Component />);
        // gesture start
        domEvent.pointerdown(targetRef.current, { pointerType });
        // responder set (capture phase)
        expect(
          grandParentCallbacks.onStartShouldSetResponderCapture
        ).toHaveBeenCalledOnce();
        expect(
          parentCallbacks.onStartShouldSetResponderCapture
        ).toHaveBeenCalledOnce();
        expect(
          targetCallbacks.onStartShouldSetResponderCapture
        ).toHaveBeenCalledOnce();
        // responder grant
        expect(getResponderNode()).toBe(targetRef.current);
        expect(targetCallbacks.onResponderGrant).toHaveBeenCalledOnce();
        // gesture end
        domEvent.pointerup(targetRef.current, { pointerType });
        // no responder should be set
        expect(getResponderNode()).toBeNull();
      }
    );
  });

  /**
   * SET: onStartShouldSetResponder
   */

  describe('onStartShouldSetResponder', () => {
    let targetRef: DivRef;
    let parentRef: DivRef;
    let grandParentRef: DivRef;

    beforeEach(() => {
      targetRef = createRef<HTMLDivElement>();
      parentRef = createRef<HTMLDivElement>();
      grandParentRef = createRef<HTMLDivElement>();
    });

    test.for(pointerTypes)(
      'start grants responder to child: %s',
      (pointerType) => {
        const targetCallbacks = {
          onStartShouldSetResponder: vi.fn(() => true),
          onResponderGrant: vi.fn()
        };
        const parentCallbacks = {
          onStartShouldSetResponder: vi.fn(() => true)
        };
        const grandParentCallbacks = {
          onStartShouldSetResponder: vi.fn(() => true)
        };

        const Component = () => {
          useResponderEvents(grandParentRef, grandParentCallbacks);
          useResponderEvents(parentRef, parentCallbacks);
          useResponderEvents(targetRef, targetCallbacks);
          return (
            <div ref={grandParentRef}>
              <div ref={parentRef}>
                <div ref={targetRef} />
              </div>
            </div>
          );
        };

        // render
        render(<Component />);
        // gesture start
        domEvent.pointerdown(targetRef.current, { pointerType });
        // responder set (bubble phase)
        expect(targetCallbacks.onStartShouldSetResponder).toHaveBeenCalledTimes(
          1
        );
        expect(
          parentCallbacks.onStartShouldSetResponder
        ).not.toHaveBeenCalled();
        expect(
          grandParentCallbacks.onStartShouldSetResponder
        ).not.toHaveBeenCalled();
        // responder grant
        expect(getResponderNode()).toBe(targetRef.current);
        expect(targetCallbacks.onResponderGrant).toHaveBeenCalledOnce();
        // gesture end
        domEvent.pointerup(targetRef.current, { pointerType });
        // no responder should be set
        expect(getResponderNode()).toBeNull();
      }
    );

    test.for(pointerTypes)(
      'start grants responder to parent: %s',
      (pointerType) => {
        const targetCallbacks = {
          onStartShouldSetResponder: vi.fn(() => false)
        };
        const parentCallbacks = {
          onStartShouldSetResponder: vi.fn(() => true),
          onResponderGrant: vi.fn()
        };
        const grandParentCallbacks = {
          onStartShouldSetResponder: vi.fn(() => true)
        };

        const Component = () => {
          useResponderEvents(grandParentRef, grandParentCallbacks);
          useResponderEvents(parentRef, parentCallbacks);
          useResponderEvents(targetRef, targetCallbacks);
          return (
            <div ref={grandParentRef}>
              <div ref={parentRef}>
                <div ref={targetRef} />
              </div>
            </div>
          );
        };

        // render
        render(<Component />);
        // gesture start
        domEvent.pointerdown(targetRef.current, { pointerType });
        // responder set (bubble phase)
        expect(targetCallbacks.onStartShouldSetResponder).toHaveBeenCalledTimes(
          1
        );
        expect(parentCallbacks.onStartShouldSetResponder).toHaveBeenCalledTimes(
          1
        );
        expect(
          grandParentCallbacks.onStartShouldSetResponder
        ).not.toHaveBeenCalled();
        // responder grant
        expect(getResponderNode()).toBe(parentRef.current);
        expect(parentCallbacks.onResponderGrant).toHaveBeenCalledOnce();
        // gesture end
        domEvent.pointerup(targetRef.current, { pointerType });
        // no responder should be set
        expect(getResponderNode()).toBeNull();
      }
    );

    test.for(pointerTypes)(
      'start grants responder to grandParent: %s',
      (pointerType) => {
        const targetCallbacks = {
          onStartShouldSetResponder: vi.fn(() => false)
        };
        const parentCallbacks = {
          onStartShouldSetResponder: vi.fn(() => false)
        };
        const grandParentCallbacks = {
          onStartShouldSetResponder: vi.fn(() => true),
          onResponderGrant: vi.fn()
        };

        const Component = () => {
          useResponderEvents(grandParentRef, grandParentCallbacks);
          useResponderEvents(parentRef, parentCallbacks);
          useResponderEvents(targetRef, targetCallbacks);
          return (
            <div ref={grandParentRef}>
              <div ref={parentRef}>
                <div ref={targetRef} />
              </div>
            </div>
          );
        };

        // render
        render(<Component />);
        // gesture start
        domEvent.pointerdown(targetRef.current, { pointerType });
        // responder set (bubble phase)
        expect(targetCallbacks.onStartShouldSetResponder).toHaveBeenCalledTimes(
          1
        );
        expect(parentCallbacks.onStartShouldSetResponder).toHaveBeenCalledTimes(
          1
        );
        expect(
          grandParentCallbacks.onStartShouldSetResponder
        ).toHaveBeenCalledOnce();
        // responder grant
        expect(getResponderNode()).toBe(grandParentRef.current);
        expect(grandParentCallbacks.onResponderGrant).toHaveBeenCalledOnce();
        // gesture end
        domEvent.pointerup(targetRef.current, { pointerType });
        // no responder should be set
        expect(getResponderNode()).toBeNull();
      }
    );
  });

  /**
   * SET: onMoveShouldSetResponderCapture
   */

  describe('onMoveShouldSetResponderCapture', () => {
    let grandParentRef: DivRef;
    let parentRef: DivRef;
    let targetRef: DivRef;

    beforeEach(() => {
      grandParentRef = createRef<HTMLDivElement>();
      parentRef = createRef<HTMLDivElement>();
      targetRef = createRef<HTMLDivElement>();
    });

    test.for(pointerTypes)(
      'move grants responder to grandParent: %s',
      (pointerType) => {
        const grandParentCallbacks = {
          onMoveShouldSetResponderCapture: vi.fn(() => true),
          onResponderGrant: vi.fn()
        };
        const parentCallbacks = {
          onMoveShouldSetResponderCapture: vi.fn(() => true)
        };
        const targetCallbacks = {
          onMoveShouldSetResponderCapture: vi.fn(() => true)
        };

        const Component = () => {
          useResponderEvents(grandParentRef, grandParentCallbacks);
          useResponderEvents(parentRef, parentCallbacks);
          useResponderEvents(targetRef, targetCallbacks);
          return (
            <div ref={grandParentRef}>
              <div ref={parentRef}>
                <div ref={targetRef} />
              </div>
            </div>
          );
        };

        // render
        render(<Component />);
        // gesture start & move
        domEvent.pointerdown(targetRef.current, { pointerType });
        domEvent.pointermove(targetRef.current, { pointerType });
        // responder set (capture phase)
        expect(
          grandParentCallbacks.onMoveShouldSetResponderCapture
        ).toHaveBeenCalledOnce();
        expect(
          parentCallbacks.onMoveShouldSetResponderCapture
        ).not.toHaveBeenCalled();
        expect(
          targetCallbacks.onMoveShouldSetResponderCapture
        ).not.toHaveBeenCalled();
        // responder grant
        expect(getResponderNode()).toBe(grandParentRef.current);
        expect(grandParentCallbacks.onResponderGrant).toHaveBeenCalledOnce();
        // gesture end
        domEvent.pointerup(targetRef.current, { pointerType });
        // no responder should be set
        expect(getResponderNode()).toBeNull();
      }
    );

    test.for(pointerTypes)(
      'move grants responder to parent: %s',
      (pointerType) => {
        const grandParentCallbacks = {
          onMoveShouldSetResponderCapture: vi.fn(() => false)
        };
        const parentCallbacks = {
          onMoveShouldSetResponderCapture: vi.fn(() => true),
          onResponderGrant: vi.fn()
        };
        const targetCallbacks = {
          onMoveShouldSetResponderCapture: vi.fn(() => true)
        };

        const Component = () => {
          useResponderEvents(grandParentRef, grandParentCallbacks);
          useResponderEvents(parentRef, parentCallbacks);
          useResponderEvents(targetRef, targetCallbacks);
          return (
            <div ref={grandParentRef}>
              <div ref={parentRef}>
                <div ref={targetRef} />
              </div>
            </div>
          );
        };

        // render
        render(<Component />);
        // gesture start & move
        domEvent.pointerdown(targetRef.current, { pointerType });
        domEvent.pointermove(targetRef.current, { pointerType });
        // responder set (capture phase)
        expect(
          grandParentCallbacks.onMoveShouldSetResponderCapture
        ).toHaveBeenCalledOnce();
        expect(
          parentCallbacks.onMoveShouldSetResponderCapture
        ).toHaveBeenCalledOnce();
        expect(
          targetCallbacks.onMoveShouldSetResponderCapture
        ).not.toHaveBeenCalled();
        // responder grant
        expect(getResponderNode()).toBe(parentRef.current);
        expect(parentCallbacks.onResponderGrant).toHaveBeenCalledOnce();
        // gesture end
        domEvent.pointerup(targetRef.current, { pointerType });
        // no responder should be set
        expect(getResponderNode()).toBeNull();
      }
    );

    test.for(pointerTypes)(
      'move grants responder to child: %s',
      (pointerType) => {
        const grandParentCallbacks = {
          onMoveShouldSetResponderCapture: vi.fn(() => false)
        };
        const parentCallbacks = {
          onMoveShouldSetResponderCapture: vi.fn(() => false)
        };
        const targetCallbacks = {
          onMoveShouldSetResponderCapture: vi.fn(() => true),
          onResponderGrant: vi.fn()
        };

        const Component = () => {
          useResponderEvents(grandParentRef, grandParentCallbacks);
          useResponderEvents(parentRef, parentCallbacks);
          useResponderEvents(targetRef, targetCallbacks);
          return (
            <div ref={grandParentRef}>
              <div ref={parentRef}>
                <div ref={targetRef} />
              </div>
            </div>
          );
        };

        // render
        render(<Component />);
        // gesture start & move
        domEvent.pointerdown(targetRef.current, { pointerType });
        domEvent.pointermove(targetRef.current, { pointerType });
        // responder set (capture phase)
        expect(
          grandParentCallbacks.onMoveShouldSetResponderCapture
        ).toHaveBeenCalledOnce();
        expect(
          parentCallbacks.onMoveShouldSetResponderCapture
        ).toHaveBeenCalledOnce();
        expect(
          targetCallbacks.onMoveShouldSetResponderCapture
        ).toHaveBeenCalledOnce();
        // responder grant
        expect(getResponderNode()).toBe(targetRef.current);
        expect(targetCallbacks.onResponderGrant).toHaveBeenCalledOnce();
        // gesture end
        domEvent.pointerup(targetRef.current, { pointerType });
        // no responder should be set
        expect(getResponderNode()).toBeNull();
      }
    );
  });

  /**
   * SET: onMoveShouldSetResponder
   */

  describe('onMoveShouldSetResponder', () => {
    let targetRef: DivRef;
    let parentRef: DivRef;
    let grandParentRef: DivRef;

    beforeEach(() => {
      targetRef = createRef<HTMLDivElement>();
      parentRef = createRef<HTMLDivElement>();
      grandParentRef = createRef<HTMLDivElement>();
    });

    test.for(pointerTypes)(
      'move grants responder to child: %s',
      (pointerType) => {
        const targetCallbacks = {
          onMoveShouldSetResponder: vi.fn(() => true),
          onResponderGrant: vi.fn()
        };
        const parentCallbacks = {
          onMoveShouldSetResponder: vi.fn(() => true)
        };
        const grandParentCallbacks = {
          onMoveShouldSetResponder: vi.fn(() => true)
        };

        const Component = () => {
          useResponderEvents(grandParentRef, grandParentCallbacks);
          useResponderEvents(parentRef, parentCallbacks);
          useResponderEvents(targetRef, targetCallbacks);
          return (
            <div ref={grandParentRef}>
              <div ref={parentRef}>
                <div ref={targetRef} />
              </div>
            </div>
          );
        };

        // render
        render(<Component />);
        // gesture start & move
        domEvent.pointerdown(targetRef.current, { pointerType });
        domEvent.pointermove(targetRef.current, { pointerType });
        // responder set (bubble phase)
        expect(targetCallbacks.onMoveShouldSetResponder).toHaveBeenCalledOnce();
        expect(parentCallbacks.onMoveShouldSetResponder).not.toHaveBeenCalled();
        expect(
          grandParentCallbacks.onMoveShouldSetResponder
        ).not.toHaveBeenCalled();
        // responder grant
        expect(getResponderNode()).toBe(targetRef.current);
        expect(targetCallbacks.onResponderGrant).toHaveBeenCalledOnce();
        // gesture end
        domEvent.pointerup(targetRef.current, { pointerType });
        // no responder should be set
        expect(getResponderNode()).toBeNull();
      }
    );

    test.for(pointerTypes)(
      'move grants responder to parent: %s',
      (pointerType) => {
        const targetCallbacks = {
          onMoveShouldSetResponder: vi.fn(() => false)
        };
        const parentCallbacks = {
          onMoveShouldSetResponder: vi.fn(() => true),
          onResponderGrant: vi.fn()
        };
        const grandParentCallbacks = {
          onMoveShouldSetResponder: vi.fn(() => true)
        };

        const Component = () => {
          useResponderEvents(grandParentRef, grandParentCallbacks);
          useResponderEvents(parentRef, parentCallbacks);
          useResponderEvents(targetRef, targetCallbacks);

          return (
            <div ref={grandParentRef}>
              <div ref={parentRef}>
                <div ref={targetRef} />
              </div>
            </div>
          );
        };

        // render
        render(<Component />);
        // gesture start & move
        domEvent.pointerdown(targetRef.current, { pointerType });
        domEvent.pointermove(targetRef.current, { pointerType });
        // responder set (bubble phase)
        expect(targetCallbacks.onMoveShouldSetResponder).toHaveBeenCalledOnce();
        expect(parentCallbacks.onMoveShouldSetResponder).toHaveBeenCalledOnce();
        expect(
          grandParentCallbacks.onMoveShouldSetResponder
        ).not.toHaveBeenCalled();
        // responder grant
        expect(getResponderNode()).toBe(parentRef.current);
        expect(parentCallbacks.onResponderGrant).toHaveBeenCalledOnce();
        // gesture end
        domEvent.pointerup(targetRef.current, { pointerType });
        // no responder should be set
        expect(getResponderNode()).toBeNull();
      }
    );

    test.for(pointerTypes)(
      'move grants responder to grandParent: %s',
      (pointerType) => {
        const targetCallbacks = {
          onMoveShouldSetResponder: vi.fn(() => false)
        };
        const parentCallbacks = {
          onMoveShouldSetResponder: vi.fn(() => false)
        };
        const grandParentCallbacks = {
          onMoveShouldSetResponder: vi.fn(() => true),
          onResponderGrant: vi.fn()
        };

        const Component = () => {
          useResponderEvents(grandParentRef, grandParentCallbacks);
          useResponderEvents(parentRef, parentCallbacks);
          useResponderEvents(targetRef, targetCallbacks);
          return (
            <div ref={grandParentRef}>
              <div ref={parentRef}>
                <div ref={targetRef} />
              </div>
            </div>
          );
        };

        // render
        render(<Component />);
        // gesture start & move
        domEvent.pointerdown(targetRef.current, { pointerType });
        domEvent.pointermove(targetRef.current, { pointerType });
        // responder set (bubble phase)
        expect(targetCallbacks.onMoveShouldSetResponder).toHaveBeenCalled();
        expect(parentCallbacks.onMoveShouldSetResponder).toHaveBeenCalled();
        expect(
          grandParentCallbacks.onMoveShouldSetResponder
        ).toHaveBeenCalled();
        // responder grant
        expect(getResponderNode()).toBe(grandParentRef.current);
        expect(grandParentCallbacks.onResponderGrant).toHaveBeenCalledOnce();
        // gesture end
        domEvent.pointerup(targetRef.current, { pointerType });
        // no responder should be set
        expect(getResponderNode()).toBeNull();
      }
    );

    test('move outside the pressed element still asks it: mouse', () => {
      const pointerType = 'mouse';
      const outsideRef: DivRef = createRef<HTMLDivElement>();
      const targetCallbacks = {
        onMoveShouldSetResponder: vi.fn(() => true),
        onResponderGrant: vi.fn()
      };
      const outsideCallbacks = {
        onMoveShouldSetResponder: vi.fn(() => true)
      };

      const Component = () => {
        useResponderEvents(targetRef, targetCallbacks);
        useResponderEvents(outsideRef, outsideCallbacks);
        return (
          <div>
            <div ref={targetRef} />
            <div ref={outsideRef} />
          </div>
        );
      };

      // render
      render(<Component />);
      // gesture start inside, first move already outside
      domEvent.pointerdown(targetRef.current, { pointerType });
      domEvent.pointermove(outsideRef.current, { pointerType });
      // the pressed element is asked, the element under the pointer is not
      expect(targetCallbacks.onMoveShouldSetResponder).toHaveBeenCalledOnce();
      expect(outsideCallbacks.onMoveShouldSetResponder).not.toHaveBeenCalled();
      // responder grant
      expect(getResponderNode()).toBe(targetRef.current);
      expect(targetCallbacks.onResponderGrant).toHaveBeenCalledOnce();
      // gesture end
      domEvent.pointerup(outsideRef.current, { pointerType });
      // no responder should be set
      expect(getResponderNode()).toBeNull();
    });

    test('pressed element removed during the gesture: mouse', () => {
      const pointerType = 'mouse';
      const outsideRef: DivRef = createRef<HTMLDivElement>();
      const parentCallbacks = {
        onMoveShouldSetResponder: vi.fn(() => true)
      };

      const Component = ({ isReplaced = false }) => {
        useResponderEvents(parentRef, parentCallbacks);
        return (
          <div>
            <div ref={parentRef}>
              {isReplaced ? <span /> : <div ref={targetRef} />}
            </div>
            <div ref={outsideRef} />
          </div>
        );
      };

      // render
      const { rerender } = render(<Component />);
      // gesture start
      domEvent.pointerdown(targetRef.current, { pointerType });
      // the pressed element leaves the DOM
      rerender(<Component isReplaced />);
      // gesture move outside the parent
      domEvent.pointermove(outsideRef.current, { pointerType });
      // the parent is asked and granted
      expect(parentCallbacks.onMoveShouldSetResponder).toHaveBeenCalledOnce();
      expect(getResponderNode()).toBe(parentRef.current);
      // gesture end
      domEvent.pointerup(outsideRef.current, { pointerType });
      // no responder should be set
      expect(getResponderNode()).toBeNull();
    });
  });

  /**
   * SET: onScrollShouldSetResponderCapture
   */

  describe('onScrollShouldSetResponderCapture', () => {
    let targetRef: DivRef;
    let parentRef: DivRef;

    beforeEach(() => {
      targetRef = createRef<HTMLDivElement>();
      parentRef = createRef<HTMLDivElement>();
    });

    test.for(pointerTypes)(
      'scroll grants responder to parent if a pointer is down: %s',
      (pointerType) => {
        const parentCallbacks = {
          onScrollShouldSetResponderCapture: vi.fn(() => true),
          onResponderGrant: vi.fn()
        };
        const targetCallbacks = {
          onScrollShouldSetResponderCapture: vi.fn(() => false)
        };

        const Component = () => {
          useResponderEvents(parentRef, parentCallbacks);
          useResponderEvents(targetRef, targetCallbacks);
          return (
            <div ref={parentRef}>
              <div ref={targetRef} />
            </div>
          );
        };

        // render
        render(<Component />);
        // gesture start
        domEvent.pointerdown(targetRef.current, { pointerType });
        domEvent.scroll(targetRef.current);
        // responder set (capture phase)
        expect(
          parentCallbacks.onScrollShouldSetResponderCapture
        ).toHaveBeenCalledOnce();
        expect(
          targetCallbacks.onScrollShouldSetResponderCapture
        ).not.toHaveBeenCalled();
        // responder grant
        expect(getResponderNode()).toBe(parentRef.current);
        expect(parentCallbacks.onResponderGrant).toHaveBeenCalledOnce();
      }
    );

    test.for(pointerTypes)(
      'scroll grants responder to target if a pointer is down: %s',
      (pointerType) => {
        const parentCallbacks = {
          onScrollShouldSetResponderCapture: vi.fn(() => false)
        };
        const targetCallbacks = {
          onScrollShouldSetResponderCapture: vi.fn(() => true),
          onResponderGrant: vi.fn()
        };

        const Component = () => {
          useResponderEvents(parentRef, parentCallbacks);
          useResponderEvents(targetRef, targetCallbacks);
          return (
            <div ref={parentRef}>
              <div ref={targetRef} />
            </div>
          );
        };

        // render
        render(<Component />);
        // gesture start
        domEvent.pointerdown(targetRef.current, { pointerType });
        domEvent.scroll(targetRef.current);
        // responder set (capture phase)
        expect(
          parentCallbacks.onScrollShouldSetResponderCapture
        ).toHaveBeenCalledOnce();
        expect(
          targetCallbacks.onScrollShouldSetResponderCapture
        ).toHaveBeenCalledOnce();
        // responder grant
        expect(getResponderNode()).toBe(targetRef.current);
        expect(targetCallbacks.onResponderGrant).toHaveBeenCalledOnce();
      }
    );
  });

  /**
   * SET: onScrollShouldSetResponder
   */

  describe('onScrollShouldSetResponder', () => {
    let targetRef: DivRef;
    let parentRef: DivRef;

    beforeEach(() => {
      targetRef = createRef<HTMLDivElement>();
      parentRef = createRef<HTMLDivElement>();
    });

    test('scroll does not bubble to parent', () => {
      const parentCallbacks = {
        onScrollShouldSetResponder: vi.fn(() => true)
      };

      const Component = () => {
        useResponderEvents(parentRef, parentCallbacks);
        return (
          <div ref={parentRef}>
            <div ref={targetRef} />
          </div>
        );
      };

      // render
      render(<Component />);
      // gesture start
      domEvent.pointerdown(targetRef.current);
      domEvent.scroll(targetRef.current);
      // no bubble
      expect(parentCallbacks.onScrollShouldSetResponder).toHaveBeenCalledTimes(
        0
      );
      expect(getResponderNode()).toBeNull();
    });

    test.for(pointerTypes)(
      'scroll grants responder to target if a pointer is down: %s',
      (pointerType) => {
        const targetCallbacks = {
          onScrollShouldSetResponder: vi.fn(() => true),
          onResponderGrant: vi.fn(),
          onResponderRelease: vi.fn()
        };

        const Component = () => {
          useResponderEvents(targetRef, targetCallbacks);
          return <div ref={targetRef} />;
        };

        // render
        render(<Component />);
        // gesture start
        domEvent.pointerdown(targetRef.current, { pointerType });
        domEvent.scroll(targetRef.current);
        domEvent.scroll(targetRef.current);
        // responder set (bubble phase)
        expect(
          targetCallbacks.onScrollShouldSetResponder
        ).toHaveBeenCalledOnce();
        // responder grant
        expect(getResponderNode()).toBe(targetRef.current);
        expect(targetCallbacks.onResponderGrant).toHaveBeenCalledOnce();
        // gesture end
        domEvent.pointerup(targetRef.current, { pointerType });
        // make sure release is called
        expect(getResponderNode()).toBeNull();
        expect(targetCallbacks.onResponderRelease).toHaveBeenCalledOnce();
      }
    );
  });

  /**
   * onResponderStart
   */

  describe('onResponderStart', () => {
    let targetRef: DivRef;

    beforeEach(() => {
      targetRef = createRef<HTMLDivElement>();
    });

    test.for(pointerTypes)(
      'is called after "start" event on the view that became the responder: %s',
      (pointerType) => {
        const targetCallbacks = {
          onStartShouldSetResponder: vi.fn(() => true),
          onResponderStart: vi.fn()
        };

        const Component = () => {
          useResponderEvents(targetRef, targetCallbacks);
          return <div ref={targetRef} />;
        };

        // render
        render(<Component />);
        // gesture start
        domEvent.pointerdown(targetRef.current, { pointerType });
        // responder start
        expect(
          targetCallbacks.onResponderStart
        ).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({
            currentTarget: targetRef.current
          })
        );
      }
    );
  });

  /**
   * onResponderMove
   */

  describe('onResponderMove', () => {
    let targetRef: DivRef;

    beforeEach(() => {
      targetRef = createRef<HTMLDivElement>();
    });

    // Assert that 'onResponderMove' after a move event, is called however the responder became active
    ['onStartShouldSetResponder', 'onMoveShouldSetResponder'].forEach(
      (shouldSetResponder) => {
        test.for(pointerTypes)(
          `is called after "move" event on responder (${shouldSetResponder}): %s`,
          (pointerType) => {
            const targetCallbacks = {
              [shouldSetResponder]: vi.fn(() => true),
              onResponderMove: vi.fn()
            };

            const Component = () => {
              useResponderEvents(targetRef, targetCallbacks);
              return <div ref={targetRef} />;
            };

            // render
            render(<Component />);
            // gesture start & move
            domEvent.pointerdown(targetRef.current, { pointerType });
            domEvent.pointermove(targetRef.current, { pointerType });
            // responder move
            expect(
              targetCallbacks.onResponderMove
            ).toHaveBeenCalledExactlyOnceWith(
              expect.objectContaining({
                currentTarget: targetRef.current
              })
            );
          }
        );
      }
    );
  });

  /**
   * onResponderEnd
   */

  describe('onResponderEnd', () => {
    let targetRef: DivRef;

    beforeEach(() => {
      targetRef = createRef<HTMLDivElement>();
    });

    test.for(pointerTypes)(
      'is called after "end" event on responder: %s',
      (pointerType) => {
        const targetCallbacks = {
          onStartShouldSetResponder: vi.fn(() => true),
          onResponderEnd: vi.fn()
        };

        const Component = () => {
          useResponderEvents(targetRef, targetCallbacks);
          return <div ref={targetRef} />;
        };

        // render
        render(<Component />);
        // gesture start & end
        domEvent.press(targetRef.current, { pointerType });
        // responder end
        expect(targetCallbacks.onResponderEnd).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({
            currentTarget: targetRef.current
          })
        );
      }
    );
  });

  /**
   * onResponderRelease
   */

  describe('onResponderRelease', () => {
    let targetRef: DivRef;

    beforeEach(() => {
      targetRef = createRef<HTMLDivElement>();
    });

    test.for(pointerTypes)(
      'is called after all touches with responder end: %s',
      (pointerType) => {
        const targetCallbacks = {
          onStartShouldSetResponder: vi.fn(() => true),
          onResponderRelease: vi.fn()
        };

        const Component = () => {
          useResponderEvents(targetRef, targetCallbacks);
          return <div ref={targetRef} />;
        };

        // render
        render(<Component />);
        // gesture
        domEvent.pointerdown(targetRef.current, { pointerType, pointerId: 1 });
        domEvent.press(targetRef.current, { pointerType, pointerId: 2 });
        domEvent.pointerup(targetRef.current, { pointerType, pointerId: 1 });
        // responder release
        expect(
          targetCallbacks.onResponderRelease
        ).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({
            currentTarget: targetRef.current
          })
        );
      }
    );
  });

  /**
   * onResponderTerminate
   */

  describe('onResponderTerminate', () => {
    let targetRef: DivRef;

    beforeEach(() => {
      targetRef = createRef<HTMLDivElement>();
    });

    test.for(pointerTypes)(
      'is called if pointer cancels: %s',
      (pointerType) => {
        const targetCallbacks = {
          onStartShouldSetResponder: vi.fn(() => true),
          onResponderEnd: vi.fn(),
          onResponderTerminate: vi.fn(),
          onResponderTerminationRequest: vi.fn(() => false)
        };

        const Component = () => {
          useResponderEvents(targetRef, targetCallbacks);
          return <div ref={targetRef} />;
        };

        // render
        render(<Component />);
        // gesture start & cancel
        domEvent.pointerdown(targetRef.current, { pointerType });
        domEvent.pointercancel(targetRef.current, { pointerType });
        // responder terminates
        expect(targetCallbacks.onResponderEnd).toHaveBeenCalledOnce();
        expect(
          targetCallbacks.onResponderTerminate
        ).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({
            currentTarget: targetRef.current
          })
        );
      }
    );

    test.for(pointerTypes)(
      'is called if input "select" occurs with non-collapsed selection: %s',
      (pointerType) => {
        const targetCallbacks = {
          onStartShouldSetResponder: vi.fn(() => true),
          onResponderTerminate: vi.fn(),
          onResponderTerminationRequest: vi.fn(() => false)
        };

        const inputRef = createRef<HTMLInputElement>();

        const Component = () => {
          useResponderEvents(targetRef, targetCallbacks);
          return (
            <div>
              <div ref={targetRef} />
              <input defaultValue="text" ref={inputRef} />
            </div>
          );
        };

        // render
        render(<Component />);
        act(() => {
          domEvent.pointerdown(targetRef.current, { pointerType });
          inputRef.current?.setSelectionRange(0, 4);
          domEvent.select(inputRef.current);
        });
        // responder terminates
        expect(targetCallbacks.onResponderTerminate).toHaveBeenCalledOnce();
        // responder should not be set
        expect(getResponderNode()).toBeNull();
      }
    );

    test.for(pointerTypes)(
      'is not called if input "select" occurs with collapsed selection: %s',
      (pointerType) => {
        const targetCallbacks = {
          onStartShouldSetResponder: vi.fn(() => true),
          onResponderTerminate: vi.fn(),
          onResponderTerminationRequest: vi.fn(() => false)
        };

        const inputRef = createRef<HTMLInputElement>();

        const Component = () => {
          useResponderEvents(targetRef, targetCallbacks);
          return (
            <div>
              <div ref={targetRef} />
              <input defaultValue="text" ref={inputRef} />
            </div>
          );
        };

        // render
        render(<Component />);
        act(() => {
          domEvent.pointerdown(targetRef.current, { pointerType });
          inputRef.current?.setSelectionRange(2, 2);
          domEvent.select(inputRef.current);
        });
        // responder does not terminate
        expect(targetCallbacks.onResponderTerminate).not.toHaveBeenCalled();
        // responder should still be set
        expect(getResponderNode()).toBe(targetRef.current);
      }
    );

    test.for(pointerTypes)(
      'is called if "select" occurs on input without numeric selection (e.g. type="email"): %s',
      (pointerType) => {
        const targetCallbacks = {
          onStartShouldSetResponder: vi.fn(() => true),
          onResponderTerminate: vi.fn(),
          onResponderTerminationRequest: vi.fn(() => false)
        };

        const inputRef = createRef<HTMLInputElement>();

        const Component = () => {
          useResponderEvents(targetRef, targetCallbacks);
          return (
            <div>
              <div ref={targetRef} />
              <input ref={inputRef} type="email" />
            </div>
          );
        };

        // render
        render(<Component />);
        act(() => {
          domEvent.pointerdown(targetRef.current, { pointerType });
          domEvent.select(inputRef.current);
        });
        // responder terminates (fail-open)
        expect(targetCallbacks.onResponderTerminate).toHaveBeenCalledOnce();
        // responder should not be set
        expect(getResponderNode()).toBeNull();
      }
    );

    test.for(pointerTypes)(
      'is called if "selectionchange" occurs: %s',
      (pointerType) => {
        const targetCallbacks = {
          onStartShouldSetResponder: vi.fn(() => true),
          onResponderTerminate: vi.fn()
        };

        const Component = () => {
          useResponderEvents(targetRef, targetCallbacks);
          return <div ref={targetRef}>text selection test</div>;
        };

        // render
        render(<Component />);
        const text = targetRef.current?.firstChild;
        assert(text != null);
        act(() => {
          window.getSelection()?.setBaseAndExtent(text, 0, text, 4);
          domEvent.pointerdown(targetRef.current, { pointerType });
          domEvent.pointermove(targetRef.current, { pointerType });
          domEvent.selectionchange();
        });
        // responder terminates
        expect(targetCallbacks.onResponderTerminate).toHaveBeenCalledOnce();
        // responder should not be set
        expect(getResponderNode()).toBeNull();
      }
    );

    test('is called if ancestor scrolls', () => {
      const pointerType = 'touch';
      const parentRef = createRef<HTMLDivElement>();

      const targetCallbacks = {
        onStartShouldSetResponder: vi.fn(() => true),
        onResponderTerminate: vi.fn()
      };

      const Component = () => {
        useResponderEvents(targetRef, targetCallbacks);
        return (
          <div ref={parentRef}>
            <div ref={targetRef} />
          </div>
        );
      };

      // render
      render(<Component />);
      // gesture start & scroll
      domEvent.pointerdown(targetRef.current, { pointerType });
      // ancestor scrolls
      domEvent.scroll(parentRef.current);
      // responder terminates
      expect(targetCallbacks.onResponderTerminate).toHaveBeenCalledOnce();
      // no responder should be set
      expect(getResponderNode()).toBeNull();
    });

    test('is called if document scrolls', () => {
      const pointerType = 'touch';
      const parentRef = createRef<HTMLDivElement>();

      const targetCallbacks = {
        onStartShouldSetResponder: vi.fn(() => true),
        onResponderTerminate: vi.fn()
      };

      const Component = () => {
        useResponderEvents(targetRef, targetCallbacks);
        return (
          <div ref={parentRef}>
            <div ref={targetRef} />
          </div>
        );
      };

      // render
      render(<Component />);
      // gesture start & scroll
      domEvent.pointerdown(targetRef.current, { pointerType });
      // document scrolls
      domEvent.scroll(document);
      // responder end
      expect(targetCallbacks.onResponderTerminate).toHaveBeenCalledOnce();
      // no responder should be set
      expect(getResponderNode()).toBeNull();
    });

    test('is not called if sibling scrolls', () => {
      const pointerType = 'touch';
      const siblingRef = createRef<HTMLDivElement>();

      const targetCallbacks = {
        onStartShouldSetResponder: vi.fn(() => true),
        onResponderTerminate: vi.fn()
      };

      const Component = () => {
        useResponderEvents(targetRef, targetCallbacks);
        return (
          <div>
            <div ref={targetRef} />
            <div ref={siblingRef} />
          </div>
        );
      };

      // render
      render(<Component />);
      // gesture start & scroll
      domEvent.pointerdown(targetRef.current, { pointerType });
      // sibling scrolls
      domEvent.scroll(siblingRef.current);
      // responder doesn't terminate
      expect(targetCallbacks.onResponderTerminate).not.toHaveBeenCalled();
      // responder should still be set
      expect(getResponderNode()).toBe(targetRef.current);
    });

    test('is called if responder blurs', () => {
      const pointerType = 'touch';
      const targetCallbacks = {
        onStartShouldSetResponder: vi.fn(() => true),
        onResponderTerminate: vi.fn(),
        onResponderTerminationRequest: vi.fn(() => false)
      };

      const Component = () => {
        useResponderEvents(targetRef, targetCallbacks);
        return <div ref={targetRef} />;
      };

      // render
      render(<Component />);
      // gesture start & blur
      domEvent.pointerdown(targetRef.current, { pointerType });
      domEvent.focus(document, { relatedTarget: targetRef.current });
      // responder terminates
      expect(targetCallbacks.onResponderTerminate).toHaveBeenCalledOnce();
      // responder should still be set
      expect(getResponderNode()).toBeNull();
    });

    test('is called if window blurs', () => {
      const pointerType = 'touch';
      const targetCallbacks = {
        onStartShouldSetResponder: vi.fn(() => true),
        onResponderTerminate: vi.fn(),
        onResponderTerminationRequest: vi.fn(() => false)
      };

      const Component = () => {
        useResponderEvents(targetRef, targetCallbacks);
        return <div ref={targetRef} />;
      };

      // render
      render(<Component />);
      // gesture start & blur
      domEvent.pointerdown(targetRef.current, { pointerType });
      domEvent.blur(window, { relatedTarget: targetRef.current });
      // responder terminates
      expect(targetCallbacks.onResponderTerminate).toHaveBeenCalledOnce();
      // responder should not be set
      expect(getResponderNode()).toBeNull();
    });

    test('is not called if sibling blurs', () => {
      const pointerType = 'touch';
      const siblingRef = createRef<HTMLDivElement>();

      const targetCallbacks = {
        onStartShouldSetResponder: vi.fn(() => true),
        onResponderTerminate: vi.fn()
      };

      const Component = () => {
        useResponderEvents(targetRef, targetCallbacks);
        return (
          <div>
            <div ref={targetRef} />
            <div ref={siblingRef} />
          </div>
        );
      };

      // render
      render(<Component />);
      // gesture start & blur
      domEvent.pointerdown(targetRef.current, { pointerType });
      // sibling blurs
      domEvent.blur(siblingRef.current, { relatedTarget: targetRef.current });
      // responder doesn't terminate
      expect(targetCallbacks.onResponderTerminate).not.toHaveBeenCalled();
      // responder should still be set
      expect(getResponderNode()).toBe(targetRef.current);
    });

    test('is called if contextmenu opens', () => {
      // only test 'touch' because nothing can become the responder
      // when using mouse right-click to open a context menu
      const pointerType = 'touch';
      const targetCallbacks = {
        onStartShouldSetResponder: vi.fn(() => true),
        onResponderTerminate: vi.fn(),
        onResponderTerminationRequest: vi.fn()
      };

      const Component = () => {
        useResponderEvents(targetRef, targetCallbacks);
        return <div ref={targetRef} />;
      };

      // render
      render(<Component />);
      // contextmenu sequence includes pointerdown "start"
      domEvent.contextmenu(targetRef.current, { pointerType });
      // responder terminates
      expect(targetCallbacks.onResponderTerminate).toHaveBeenCalledOnce();
      // responder should not be set
      expect(getResponderNode()).toBeNull();
    });

    test('can be denied for "contextmenu", "scroll", and "selectionchange" events', () => {
      const targetCallbacks = {
        onStartShouldSetResponder: vi.fn(() => true),
        onResponderTerminate: vi.fn(),
        onResponderTerminationRequest: vi.fn(() => false)
      };

      const Component = () => {
        useResponderEvents(targetRef, targetCallbacks);
        return <div ref={targetRef} />;
      };

      function assertAndCleanUp() {
        expect(targetCallbacks.onResponderTerminate).not.toHaveBeenCalled();
        expect(getResponderNode()).toBe(targetRef.current);
        terminateResponder();
        releasePointers();
        targetCallbacks.onResponderTerminate.mockClear();
      }

      // render
      render(<Component />);
      // contextmenu
      domEvent.contextmenu(targetRef.current, { pointerType: 'touch' });
      assertAndCleanUp();
      // scroll
      domEvent.pointerdown(targetRef.current, { pointerType: 'touch' });
      domEvent.scroll(document);
      assertAndCleanUp();
      // selectionchange
      act(() => {
        domEvent.pointerdown(targetRef.current, { pointerType: 'mouse' });
        domEvent.selectionchange();
      });
      assertAndCleanUp();
    });
  });

  /**
   * Negotiation of responder from common ancestor
   */

  describe('Negotiation', () => {
    let grandParentRef: DivRef;
    let parentRef: DivRef;
    let siblingRef: DivRef;
    let targetRef: DivRef;

    beforeEach(() => {
      grandParentRef = createRef<HTMLDivElement>();
      parentRef = createRef<HTMLDivElement>();
      siblingRef = createRef<HTMLDivElement>();
      targetRef = createRef<HTMLDivElement>();
    });

    /**
     * When there is an active responder, negotiation of the active pointer captures to
     * and bubbles from the closest common ancestor registered with the system. The
     * responder is transferred and maintained for subsequent events of the same type.
     */
    test('negotiates single-touch from first registered ancestor of responder and transfers', () => {
      const pointerType = 'touch';
      const eventLog: string[] = [];
      const grandParentCallbacks = {
        onStartShouldSetResponderCapture() {
          eventLog.push('grandParent: onStartShouldSetResponderCapture');
          return false;
        },
        onStartShouldSetResponder() {
          eventLog.push('grandParent: onStartShouldSetResponder');
          return false;
        },
        onMoveShouldSetResponderCapture() {
          eventLog.push('grandParent: onMoveShouldSetResponderCapture');
          return false;
        },
        onMoveShouldSetResponder() {
          eventLog.push('grandParent: onMoveShouldSetResponder');
          return true;
        },
        onResponderGrant() {
          eventLog.push('grandParent: onResponderGrant');
        },
        onResponderStart() {
          eventLog.push('grandParent: onResponderStart');
        },
        onResponderMove() {
          eventLog.push('grandParent: onResponderMove');
        },
        onResponderEnd() {
          eventLog.push('grandParent: onResponderEnd');
        },
        onResponderRelease() {
          eventLog.push('grandParent: onResponderRelease');
        },
        onResponderTerminate() {
          eventLog.push('grandParent: onResponderTerminate');
        },
        onResponderTerminationRequest() {
          eventLog.push('grandParent: onResponderTerminationRequest');
          return true;
        }
      };
      const parentCallbacks = {
        onStartShouldSetResponderCapture() {
          eventLog.push('parent: onStartShouldSetResponderCapture');
          return false;
        },
        onStartShouldSetResponder() {
          eventLog.push('parent: onStartShouldSetResponder');
          return false;
        },
        onMoveShouldSetResponderCapture() {
          eventLog.push('parent: onMoveShouldSetResponderCapture');
          return false;
        },
        onMoveShouldSetResponder() {
          eventLog.push('parent: onMoveShouldSetResponder');
          return false;
        },
        onResponderGrant() {
          eventLog.push('parent: onResponderGrant');
        },
        onResponderStart() {
          eventLog.push('parent: onResponderStart');
        },
        onResponderMove() {
          eventLog.push('parent: onResponderMove');
        },
        onResponderEnd() {
          eventLog.push('parent: onResponderEnd');
        },
        onResponderRelease() {
          eventLog.push('parent: onResponderRelease');
        },
        onResponderTerminate() {
          eventLog.push('parent: onResponderTerminate');
        },
        onResponderTerminationRequest() {
          eventLog.push('parent: onResponderTerminationRequest');
          return true;
        }
      };
      const targetCallbacks = {
        onStartShouldSetResponderCapture() {
          eventLog.push('target: onStartShouldSetResponderCapture');
          return false;
        },
        onStartShouldSetResponder() {
          eventLog.push('target: onStartShouldSetResponder');
          return true;
        },
        onMoveShouldSetResponderCapture() {
          eventLog.push('target: onMoveShouldSetResponderCapture');
          return false;
        },
        onMoveShouldSetResponder() {
          eventLog.push('target: onMoveShouldSetResponder');
          return false;
        },
        onResponderGrant() {
          eventLog.push('target: onResponderGrant');
        },
        onResponderStart() {
          eventLog.push('target: onResponderStart');
        },
        onResponderMove() {
          eventLog.push('target: onResponderMove');
        },
        onResponderEnd() {
          eventLog.push('target: onResponderEnd');
        },
        onResponderRelease() {
          eventLog.push('target: onResponderRelease');
        },
        onResponderTerminate() {
          eventLog.push('target: onResponderTerminate');
        },
        onResponderTerminationRequest() {
          eventLog.push('target: onResponderTerminationRequest');
          return true;
        }
      };

      const Component = () => {
        useResponderEvents(grandParentRef, grandParentCallbacks);
        useResponderEvents(parentRef, parentCallbacks);
        useResponderEvents(targetRef, targetCallbacks);
        return (
          <div ref={grandParentRef}>
            <div ref={parentRef}>
              <div ref={targetRef} />
            </div>
          </div>
        );
      };

      // render
      render(<Component />);

      // gesture start
      domEvent.pointerdown(targetRef.current, { pointerType, pointerId: 1 });
      domEvent.pointermove(targetRef.current, { pointerType, pointerId: 1 });
      domEvent.pointermove(targetRef.current, { pointerType, pointerId: 1 });
      expect(eventLog).toEqual([
        'grandParent: onStartShouldSetResponderCapture',
        'parent: onStartShouldSetResponderCapture',
        'target: onStartShouldSetResponderCapture',
        'target: onStartShouldSetResponder',
        'target: onResponderGrant',
        'target: onResponderStart',
        'grandParent: onMoveShouldSetResponderCapture',
        'parent: onMoveShouldSetResponderCapture',
        'parent: onMoveShouldSetResponder',
        'grandParent: onMoveShouldSetResponder',
        'target: onResponderTerminationRequest',
        'target: onResponderTerminate',
        'grandParent: onResponderGrant',
        'grandParent: onResponderMove',
        // Continues calling 'move' rather than entering into negotiation again
        'grandParent: onResponderMove'
      ]);
    });

    /**
     * When there is an active responder, negotiation of a second pointer captures to
     * and bubbles from the closest common ancestor registered with the system. The
     * responder is transferred andvthe relevant termination events are called.
     */
    test('negotiates multi-touch from first registered ancestor of responder and transfers', () => {
      const pointerType = 'touch';
      let eventLog: string[] = [];
      const grandParentCallbacks = {
        onStartShouldSetResponderCapture() {
          eventLog.push('grandParent: onStartShouldSetResponderCapture');
          return false;
        },
        onStartShouldSetResponder() {
          eventLog.push('grandParent: onStartShouldSetResponder');
          return false;
        },
        onMoveShouldSetResponderCapture() {
          eventLog.push('grandParent: onMoveShouldSetResponderCapture');
          return false;
        },
        onMoveShouldSetResponder() {
          eventLog.push('grandParent: onMoveShouldSetResponder');
          return true;
        },
        onResponderGrant() {
          eventLog.push('grandParent: onResponderGrant');
        },
        onResponderStart() {
          eventLog.push('grandParent: onResponderStart');
        },
        onResponderMove() {
          eventLog.push('grandParent: onResponderMove');
        },
        onResponderEnd() {
          eventLog.push('grandParent: onResponderEnd');
        },
        onResponderRelease() {
          eventLog.push('grandParent: onResponderRelease');
        },
        onResponderTerminate() {
          eventLog.push('grandParent: onResponderTerminate');
        },
        onResponderTerminationRequest() {
          eventLog.push('grandParent: onResponderTerminationRequest');
          return true;
        }
      };
      const parentCallbacks = {
        onStartShouldSetResponderCapture() {
          eventLog.push('parent: onStartShouldSetResponderCapture');
          return false;
        },
        onStartShouldSetResponder() {
          eventLog.push('parent: onStartShouldSetResponder');
          return false;
        },
        onMoveShouldSetResponderCapture() {
          eventLog.push('parent: onMoveShouldSetResponderCapture');
          return false;
        },
        onMoveShouldSetResponder() {
          eventLog.push('parent: onMoveShouldSetResponder');
          return true;
        },
        onResponderGrant() {
          eventLog.push('parent: onResponderGrant');
        },
        onResponderStart() {
          eventLog.push('parent: onResponderStart');
        },
        onResponderMove() {
          eventLog.push('parent: onResponderMove');
        },
        onResponderEnd() {
          eventLog.push('parent: onResponderEnd');
        },
        onResponderRelease() {
          eventLog.push('parent: onResponderRelease');
        },
        onResponderTerminate() {
          eventLog.push('parent: onResponderTerminate');
        },
        onResponderTerminationRequest() {
          eventLog.push('parent: onResponderTerminationRequest');
          return true;
        }
      };
      const targetCallbacks = {
        onStartShouldSetResponderCapture() {
          eventLog.push('target: onStartShouldSetResponderCapture');
          return false;
        },
        onStartShouldSetResponder() {
          eventLog.push('target: onStartShouldSetResponder');
          return true;
        },
        onMoveShouldSetResponderCapture() {
          eventLog.push('target: onMoveShouldSetResponderCapture');
          return false;
        },
        onMoveShouldSetResponder() {
          eventLog.push('target: onMoveShouldSetResponder');
          return false;
        },
        onResponderGrant() {
          eventLog.push('target: onResponderGrant');
        },
        onResponderStart() {
          eventLog.push('target: onResponderStart');
        },
        onResponderMove() {
          eventLog.push('target: onResponderMove');
        },
        onResponderEnd() {
          eventLog.push('target: onResponderEnd');
        },
        onResponderRelease() {
          eventLog.push('target: onResponderRelease');
        },
        onResponderTerminate() {
          eventLog.push('target: onResponderTerminate');
        },
        onResponderTerminationRequest() {
          eventLog.push('target: onResponderTerminationRequest');
          return true;
        }
      };

      const Component = () => {
        useResponderEvents(grandParentRef, grandParentCallbacks);
        useResponderEvents(parentRef, parentCallbacks);
        useResponderEvents(targetRef, targetCallbacks);
        return (
          <div ref={grandParentRef}>
            <div ref={parentRef}>
              <div ref={targetRef} />
            </div>
          </div>
        );
      };

      // render
      render(<Component />);

      // gesture start
      domEvent.pointerdown(targetRef.current, { pointerType, pointerId: 1 });
      // target becomes responder
      expect(getResponderNode()).toBe(targetRef.current);
      expect(eventLog).toEqual([
        'grandParent: onStartShouldSetResponderCapture',
        'parent: onStartShouldSetResponderCapture',
        'target: onStartShouldSetResponderCapture',
        'target: onStartShouldSetResponder',
        'target: onResponderGrant',
        'target: onResponderStart'
      ]);
      eventLog = [];
      // second gesture start
      domEvent.pointerdown(targetRef.current, { pointerType, pointerId: 2 });
      // target remains responder for start event
      expect(getResponderNode()).toBe(targetRef.current);
      expect(eventLog).toEqual([
        'grandParent: onStartShouldSetResponderCapture',
        'parent: onStartShouldSetResponderCapture',
        'parent: onStartShouldSetResponder',
        'grandParent: onStartShouldSetResponder',
        'target: onResponderStart'
      ]);
      eventLog = [];
      // first move gesture
      domEvent.pointermove(targetRef.current, { pointerType, pointerId: 1 });
      // parent becomes responder, target terminates
      expect(getResponderNode()).toBe(parentRef.current);
      expect(eventLog).toEqual([
        'grandParent: onMoveShouldSetResponderCapture',
        'parent: onMoveShouldSetResponderCapture',
        'parent: onMoveShouldSetResponder',
        'target: onResponderTerminationRequest',
        'target: onResponderTerminate',
        'parent: onResponderGrant',
        'parent: onResponderMove'
      ]);
      eventLog = [];
      // second move gesture
      domEvent.pointermove(targetRef.current, { pointerType, pointerId: 1 });
      domEvent.pointermove(targetRef.current, { pointerType, pointerId: 2 });
      // grand parent becomes responder, parent terminates
      expect(getResponderNode()).toBe(grandParentRef.current);
      expect(eventLog).toEqual([
        'grandParent: onMoveShouldSetResponderCapture',
        'grandParent: onMoveShouldSetResponder',
        'parent: onResponderTerminationRequest',
        'parent: onResponderTerminate',
        'grandParent: onResponderGrant',
        'grandParent: onResponderMove',
        'grandParent: onResponderMove'
      ]);
      eventLog = [];
      // end gestures
      domEvent.pointerup(targetRef.current, { pointerType, pointerId: 2 });
      domEvent.pointerup(targetRef.current, { pointerType, pointerId: 1 });
      expect(getResponderNode()).toBeNull();
      expect(eventLog).toEqual([
        'grandParent: onResponderEnd',
        'grandParent: onResponderEnd',
        'grandParent: onResponderRelease'
      ]);
    });

    /**
     * If nothing is responder, then the negotiation should propagate directly to
     * the deepest target in the second touch. Once there are no more pointers
     * that started within the responder, it should be released (even if there are
     * active pointers elsewhere on the screen)
     */
    test('negotiates with deepest target on second touch if nothing is responder', () => {
      const pointerType = 'touch';
      let eventLog: string[] = [];
      const grandParentCallbacks = {
        onStartShouldSetResponderCapture() {
          eventLog.push('grandParent: onStartShouldSetResponderCapture');
          return false;
        },
        onStartShouldSetResponder() {
          eventLog.push('grandParent: onStartShouldSetResponder');
          return false;
        },
        onMoveShouldSetResponderCapture() {
          eventLog.push('grandParent: onMoveShouldSetResponderCapture');
          return false;
        },
        onMoveShouldSetResponder() {
          eventLog.push('grandParent: onMoveShouldSetResponder');
          return false;
        }
      };
      const parentCallbacks = {
        onStartShouldSetResponderCapture() {
          eventLog.push('parent: onStartShouldSetResponderCapture');
          return false;
        },
        onStartShouldSetResponder() {
          eventLog.push('parent: onStartShouldSetResponder');
          return false;
        },
        onMoveShouldSetResponderCapture() {
          eventLog.push('parent: onMoveShouldSetResponderCapture');
          return false;
        },
        onMoveShouldSetResponder() {
          eventLog.push('parent: onMoveShouldSetResponder');
          return false;
        }
      };
      const targetCallbacks = {
        onStartShouldSetResponderCapture() {
          eventLog.push('target: onStartShouldSetResponderCapture');
          return false;
        },
        onStartShouldSetResponder() {
          eventLog.push('target: onStartShouldSetResponder');
          return true;
        },
        onResponderGrant() {
          eventLog.push('target: onResponderGrant');
        },
        onResponderStart() {
          eventLog.push('target: onResponderStart');
        },
        onResponderMove() {
          eventLog.push('target: onResponderMove');
        },
        onResponderEnd() {
          eventLog.push('target: onResponderEnd');
        },
        onResponderRelease() {
          eventLog.push('target: onResponderRelease');
        }
      };

      const Component = () => {
        useResponderEvents(grandParentRef, grandParentCallbacks);
        useResponderEvents(parentRef, parentCallbacks);
        useResponderEvents(targetRef, targetCallbacks);
        return (
          <div ref={grandParentRef}>
            <div ref={parentRef}>
              <div ref={targetRef} />
            </div>
          </div>
        );
      };

      // render
      render(<Component />);

      // gesture start on parent
      domEvent.pointerdown(parentRef.current, { pointerType, pointerId: 1 });
      // initially nothing wants to become the responder
      expect(getResponderNode()).toBeNull();
      expect(eventLog).toEqual([
        'grandParent: onStartShouldSetResponderCapture',
        'parent: onStartShouldSetResponderCapture',
        'parent: onStartShouldSetResponder',
        'grandParent: onStartShouldSetResponder'
      ]);
      eventLog = [];
      // second gesture start on target
      domEvent.pointerdown(targetRef.current, { pointerType, pointerId: 2 });
      // target should become responder
      expect(getResponderNode()).toBe(targetRef.current);
      expect(eventLog).toEqual([
        'grandParent: onStartShouldSetResponderCapture',
        'parent: onStartShouldSetResponderCapture',
        'target: onStartShouldSetResponderCapture',
        'target: onStartShouldSetResponder',
        'target: onResponderGrant',
        'target: onResponderStart'
      ]);
      eventLog = [];
      // remove first touch, keep second touch that
      // started within the current responder (target).
      domEvent.pointerup(parentRef.current, { pointerType, pointerId: 1 });
      // responder doesn't change, "end" event called on responder
      expect(getResponderNode()).toBe(targetRef.current);
      expect(eventLog).toEqual(['target: onResponderEnd']);
      eventLog = [];
      // add touch back on parent
      domEvent.pointerdown(parentRef.current, { pointerType, pointerId: 1 });
      // responder doesn't change, "start" event called on responder
      expect(getResponderNode()).toBe(targetRef.current);
      expect(eventLog).toEqual([
        'grandParent: onStartShouldSetResponderCapture',
        'parent: onStartShouldSetResponderCapture',
        'parent: onStartShouldSetResponder',
        'grandParent: onStartShouldSetResponder',
        'target: onResponderStart'
      ]);
      eventLog = [];
      // move touch on parent
      domEvent.pointermove(parentRef.current, { pointerType, pointerId: 1 });
      // responder doesn't change, "move" event dispatched on responder
      expect(getResponderNode()).toBe(targetRef.current);
      expect(eventLog).toEqual([
        'grandParent: onMoveShouldSetResponderCapture',
        'parent: onMoveShouldSetResponderCapture',
        'parent: onMoveShouldSetResponder',
        'grandParent: onMoveShouldSetResponder',
        'target: onResponderMove'
      ]);
      eventLog = [];
      // remove touch that started within current responder
      domEvent.pointerup(targetRef.current, { pointerType, pointerId: 2 });
      // responder is released
      expect(getResponderNode()).toBeNull();
      expect(eventLog).toEqual([
        'target: onResponderEnd',
        'target: onResponderRelease'
      ]);
    });

    /**
     * If a node is responder, then the negotiation with a sibling should
     * capture to and bubble from the first common ancestor.
     */
    test('negotiate from first common ancestor when there are siblings', () => {
      const pointerType = 'touch';
      let eventLog: string[] = [];
      const parentCallbacks = {
        onStartShouldSetResponderCapture() {
          eventLog.push('parent: onStartShouldSetResponderCapture');
          return false;
        },
        onStartShouldSetResponder() {
          eventLog.push('parent: onStartShouldSetResponder');
          return false;
        },
        onMoveShouldSetResponderCapture() {
          eventLog.push('parent: onMoveShouldSetResponderCapture');
          return false;
        },
        onMoveShouldSetResponder() {
          eventLog.push('parent: onMoveShouldSetResponder');
          return false;
        },
        onResponderGrant() {
          eventLog.push('parent: onResponderGrant');
        },
        onResponderStart() {
          eventLog.push('parent: onResponderStart');
        }
      };
      const targetCallbacks = {
        onStartShouldSetResponderCapture() {
          eventLog.push('target: onStartShouldSetResponderCapture');
          return false;
        },
        onStartShouldSetResponder() {
          eventLog.push('target: onStartShouldSetResponder');
          return true;
        },
        onMoveShouldSetResponderCapture() {
          eventLog.push('target: onMoveShouldSetResponderCapture');
          return false;
        },
        onMoveShouldSetResponder() {
          eventLog.push('target: onMoveShouldSetResponder');
          return false;
        },
        onResponderGrant() {
          eventLog.push('target: onResponderGrant');
        },
        onResponderStart() {
          eventLog.push('target: onResponderStart');
        },
        onResponderMove() {
          eventLog.push('target: onResponderMove');
        }
      };
      const siblingCallbacks = {
        onStartShouldSetResponderCapture() {
          eventLog.push('sibling: onStartShouldSetResponderCapture');
          return true;
        },
        onResponderGrant() {
          eventLog.push('sibling: onResponderGrant');
        },
        onResponderStart() {
          eventLog.push('sibling: onResponderStart');
        }
      };

      const Component = () => {
        useResponderEvents(parentRef, parentCallbacks);
        useResponderEvents(targetRef, targetCallbacks);
        useResponderEvents(siblingRef, siblingCallbacks);
        return (
          <div ref={grandParentRef}>
            <div ref={parentRef}>
              <div ref={targetRef} />
              <div ref={siblingRef} />
            </div>
          </div>
        );
      };

      // render
      render(<Component />);
      // gesture start on target
      domEvent.pointerdown(targetRef.current, { pointerType, pointerId: 1 });
      expect(getResponderNode()).toBe(targetRef.current);
      expect(eventLog).toEqual([
        'parent: onStartShouldSetResponderCapture',
        'target: onStartShouldSetResponderCapture',
        'target: onStartShouldSetResponder',
        'target: onResponderGrant',
        'target: onResponderStart'
      ]);
      eventLog = [];
      // second gesture start on sibling
      domEvent.pointerdown(siblingRef.current, { pointerType, pointerId: 2 });
      // target remains responder
      expect(getResponderNode()).toBe(targetRef.current);
      // negotiates from first common ancestor of current responder and sibling (i.e., parent)
      expect(eventLog).toEqual([
        'parent: onStartShouldSetResponderCapture',
        'parent: onStartShouldSetResponder',
        'target: onResponderStart'
      ]);
      eventLog = [];
      // gesture move on target
      domEvent.pointermove(targetRef.current, { pointerType, pointerId: 1 });
      // target remains responder
      expect(getResponderNode()).toBe(targetRef.current);
      // negotiates from first common ancestor
      expect(eventLog).toEqual([
        'parent: onMoveShouldSetResponderCapture',
        'parent: onMoveShouldSetResponder',
        'target: onResponderMove'
      ]);
      eventLog = [];
      // gesture move on sibling
      domEvent.pointermove(siblingRef.current, { pointerType, pointerId: 2 });
      // target remains responder
      expect(getResponderNode()).toBe(targetRef.current);
      // negotiates from first common ancestor
      expect(eventLog).toEqual([
        'parent: onMoveShouldSetResponderCapture',
        'parent: onMoveShouldSetResponder',
        'target: onResponderMove'
      ]);
    });

    /**
     * If siblings are connected to the responder system but have no ancestors
     * connected, there should be no negotiation between siblings after one
     * becomes the active responder.
     */
    test('no negotation between siblings with no responder ancestors', () => {
      const pointerType = 'mouse';
      const eventLog: string[] = [];

      const targetConfig = {
        onStartShouldSetResponderCapture(e: ResponderEvent) {
          eventLog.push('target: onStartShouldSetResponderCapture');
          return false;
        },
        onStartShouldSetResponder(e: ResponderEvent) {
          eventLog.push('target: onStartShouldSetResponder');
          return true;
        },
        onMoveShouldSetResponderCapture(e: ResponderEvent) {
          eventLog.push('target: onMoveShouldSetResponderCapture');
          return false;
        },
        onMoveShouldSetResponder(e: ResponderEvent) {
          eventLog.push('target: onMoveShouldSetResponder');
          return false;
        },
        onResponderGrant(e: ResponderEvent) {
          eventLog.push('target: onResponderGrant');
        },
        onResponderStart(e: ResponderEvent) {
          eventLog.push('target: onResponderStart');
        },
        onResponderMove(e: ResponderEvent) {
          eventLog.push('target: onResponderMove');
        }
      };
      const siblingConfig = {
        onStartShouldSetResponderCapture(e: ResponderEvent) {
          eventLog.push('sibling: onStartShouldSetResponderCapture');
          return true;
        },
        onStartShouldSetResponder(e: ResponderEvent) {
          eventLog.push('sibling: onStartShouldSetResponder');
          return true;
        },
        onMoveShouldSetResponderCapture(e: ResponderEvent) {
          eventLog.push('sibling: onMoveShouldSetResponderCapture');
          return true;
        },
        onMoveShouldSetResponder(e: ResponderEvent) {
          eventLog.push('sibling: onMoveShouldSetResponder');
          return true;
        },
        onResponderGrant(e: ResponderEvent) {
          eventLog.push('sibling: onResponderGrant');
        },
        onResponderStart(e: ResponderEvent) {
          eventLog.push('sibling: onResponderStart');
        },
        onResponderMove(e: ResponderEvent) {
          eventLog.push('sibling: onResponderMove');
        }
      };

      const Component = () => {
        useResponderEvents(targetRef, targetConfig);
        useResponderEvents(siblingRef, siblingConfig);
        return (
          <div id="grandParent">
            <div id="parent">
              <div id="target" ref={targetRef} />
              <div id="sibling" ref={siblingRef} />
            </div>
          </div>
        );
      };

      // render
      render(<Component />);
      // gesture start and move on target
      domEvent.pointerdown(targetRef.current, { pointerType });
      domEvent.pointermove(targetRef.current, { pointerType });
      domEvent.pointermove(siblingRef.current, { pointerType });
      // target remains responder, no negotation occurs
      expect(eventLog).toEqual([
        'target: onStartShouldSetResponderCapture',
        'target: onStartShouldSetResponder',
        'target: onResponderGrant',
        'target: onResponderStart',
        'target: onResponderMove',
        'target: onResponderMove'
      ]);
    });

    /**
     * If a node is responder and it rejects a termination request, it
     * should continue to receive responder events.
     */
    test('negotiation rejects and current responder receives events', () => {
      const pointerType = 'touch';
      let eventLog: string[] = [];
      const grandParentCallbacks = {
        onStartShouldSetResponderCapture() {
          eventLog.push('grandParent: onStartShouldSetResponderCapture');
          return false;
        },
        onStartShouldSetResponder() {
          eventLog.push('grandParent: onStartShouldSetResponder');
          return false;
        },
        onMoveShouldSetResponderCapture() {
          eventLog.push('grandParent: onMoveShouldSetResponderCapture');
          return false;
        },
        onMoveShouldSetResponder() {
          eventLog.push('grandParent: onMoveShouldSetResponder');
          return false;
        }
      };
      const parentCallbacks = {
        onStartShouldSetResponderCapture() {
          eventLog.push('parent: onStartShouldSetResponderCapture');
          return false;
        },
        onStartShouldSetResponder() {
          eventLog.push('parent: onStartShouldSetResponder');
          return true;
        },
        onMoveShouldSetResponderCapture() {
          eventLog.push('parent: onMoveShouldSetResponderCapture');
          return false;
        },
        onMoveShouldSetResponder() {
          eventLog.push('parent: onMoveShouldSetResponder');
          return true;
        },
        onResponderReject() {
          eventLog.push('parent: onResponderReject');
        }
      };
      const targetCallbacks = {
        onStartShouldSetResponderCapture() {
          eventLog.push('target: onStartShouldSetResponderCapture');
          return false;
        },
        onStartShouldSetResponder() {
          eventLog.push('target: onStartShouldSetResponder');
          return true;
        },
        onResponderGrant() {
          eventLog.push('target: onResponderGrant');
        },
        onResponderStart() {
          eventLog.push('target: onResponderStart');
        },
        onResponderMove() {
          eventLog.push('target: onResponderMove');
        },
        onResponderTerminationRequest() {
          eventLog.push('target: onResponderTerminationRequest');
          return false;
        }
      };

      const Component = () => {
        useResponderEvents(grandParentRef, grandParentCallbacks);
        useResponderEvents(parentRef, parentCallbacks);
        useResponderEvents(targetRef, targetCallbacks);
        return (
          <div ref={grandParentRef}>
            <div ref={parentRef}>
              <div ref={targetRef} />
            </div>
          </div>
        );
      };

      // render
      render(<Component />);
      // first touch
      domEvent.pointerdown(targetRef.current, { pointerType });
      // target becomes responder
      expect(getResponderNode()).toBe(targetRef.current);
      expect(eventLog).toEqual([
        'grandParent: onStartShouldSetResponderCapture',
        'parent: onStartShouldSetResponderCapture',
        'target: onStartShouldSetResponderCapture',
        'target: onStartShouldSetResponder',
        'target: onResponderGrant',
        'target: onResponderStart'
      ]);
      eventLog = [];
      // move first touch
      domEvent.pointermove(targetRef.current, { pointerType });
      // target remains responder, parent was rejected
      expect(getResponderNode()).toBe(targetRef.current);
      expect(eventLog).toEqual([
        'grandParent: onMoveShouldSetResponderCapture',
        'parent: onMoveShouldSetResponderCapture',
        'parent: onMoveShouldSetResponder',
        'target: onResponderTerminationRequest',
        'parent: onResponderReject',
        'target: onResponderMove'
      ]);
      eventLog = [];
      // add second touch
      domEvent.pointerdown(targetRef.current, { pointerType, pointerId: 2 });
      // target remains responder, parent was rejected
      expect(getResponderNode()).toBe(targetRef.current);
      expect(eventLog).toEqual([
        'grandParent: onStartShouldSetResponderCapture',
        'parent: onStartShouldSetResponderCapture',
        'parent: onStartShouldSetResponder',
        'target: onResponderTerminationRequest',
        'parent: onResponderReject',
        'target: onResponderStart'
      ]);
    });

    test('negotiate scroll', () => {
      const pointerType = 'touch';
      let eventLog: string[] = [];
      const grandParentCallbacks = {
        onStartShouldSetResponderCapture() {
          eventLog.push('grandParent: onStartShouldSetResponderCapture');
          return false;
        },
        onStartShouldSetResponder() {
          eventLog.push('grandParent: onStartShouldSetResponder');
          return false;
        },
        onScrollShouldSetResponderCapture() {
          eventLog.push('grandParent: onScrollShouldSetResponderCapture');
          return false;
        },
        onScrollShouldSetResponder() {
          eventLog.push('grandParent: onScrollShouldSetResponder');
          return false;
        }
      };
      const parentCallbacks = {
        onStartShouldSetResponderCapture() {
          eventLog.push('parent: onStartShouldSetResponderCapture');
          return false;
        },
        onStartShouldSetResponder() {
          eventLog.push('parent: onStartShouldSetResponder');
          return false;
        },
        onScrollShouldSetResponderCapture() {
          eventLog.push('parent: onScrollShouldSetResponderCapture');
          return false;
        },
        onScrollShouldSetResponder() {
          eventLog.push('parent: onScrollShouldSetResponder');
          return true;
        },
        onResponderGrant() {
          eventLog.push('parent: onResponderGrant');
        },
        onResponderReject() {
          eventLog.push('parent: onResponderReject');
        }
      };
      const targetCallbacks = {
        onStartShouldSetResponderCapture() {
          eventLog.push('target: onStartShouldSetResponderCapture');
          return false;
        },
        onStartShouldSetResponder() {
          eventLog.push('target: onStartShouldSetResponder');
          return true;
        },
        onResponderGrant() {
          eventLog.push('target: onResponderGrant');
        },
        onResponderStart() {
          eventLog.push('target: onResponderStart');
        },
        onResponderMove() {
          eventLog.push('target: onResponderMove');
        },
        onResponderTerminate() {
          eventLog.push('target: onResponderTerminate');
        },
        onResponderTerminationRequest() {
          eventLog.push('target: onResponderTerminationRequest');
          // responders can avoid termination only for scroll events
          return false;
        }
      };

      const Component = () => {
        useResponderEvents(grandParentRef, grandParentCallbacks);
        useResponderEvents(parentRef, parentCallbacks);
        useResponderEvents(targetRef, targetCallbacks);
        return (
          <div ref={grandParentRef}>
            <div ref={parentRef}>
              <div ref={targetRef} />
            </div>
          </div>
        );
      };

      // render
      render(<Component />);
      // first touch
      domEvent.pointerdown(targetRef.current, { pointerType });
      // target becomes responder
      expect(getResponderNode()).toBe(targetRef.current);
      expect(eventLog).toEqual([
        'grandParent: onStartShouldSetResponderCapture',
        'parent: onStartShouldSetResponderCapture',
        'target: onStartShouldSetResponderCapture',
        'target: onStartShouldSetResponder',
        'target: onResponderGrant',
        'target: onResponderStart'
      ]);
      eventLog = [];
      // then scroll
      domEvent.scroll(parentRef.current);
      // target remains responder, parent rejected
      expect(getResponderNode()).toBe(targetRef.current);
      expect(eventLog).toEqual([
        'grandParent: onScrollShouldSetResponderCapture',
        'parent: onScrollShouldSetResponderCapture',
        'parent: onScrollShouldSetResponder',
        'target: onResponderTerminationRequest',
        'parent: onResponderReject'
      ]);
      eventLog = [];
      // now let the parent scroll take over
      targetCallbacks.onResponderTerminationRequest = function () {
        eventLog.push('target: onResponderTerminationRequest');
        return true;
      };
      // scroll
      domEvent.scroll(parentRef.current);
      expect(getResponderNode()).toBe(parentRef.current);
      expect(eventLog).toEqual([
        'grandParent: onScrollShouldSetResponderCapture',
        'parent: onScrollShouldSetResponderCapture',
        'parent: onScrollShouldSetResponder',
        'target: onResponderTerminationRequest',
        'target: onResponderTerminate',
        'parent: onResponderGrant'
      ]);
    });

    test('event stopPropagation  ', () => {
      const pointerType = 'touch';
      const eventLog: string[] = [];
      const grandParentCallbacks = {
        onStartShouldSetResponderCapture() {
          eventLog.push('grandParent: onStartShouldSetResponderCapture');
          return false;
        },
        onStartShouldSetResponder() {
          eventLog.push('grandParent: onStartShouldSetResponder');
          return false;
        }
      };
      const parentCallbacks = {
        onStartShouldSetResponderCapture(e: ResponderEvent) {
          eventLog.push('parent: onStartShouldSetResponderCapture');
          e.stopPropagation();
          return false;
        },
        onStartShouldSetResponder() {
          eventLog.push('parent: onStartShouldSetResponder');
          return false;
        }
      };
      const targetCallbacks = {
        onStartShouldSetResponderCapture() {
          eventLog.push('target: onStartShouldSetResponderCapture');
          return false;
        },
        onStartShouldSetResponder() {
          eventLog.push('target: onStartShouldSetResponder');
          return true;
        }
      };

      const Component = () => {
        useResponderEvents(grandParentRef, grandParentCallbacks);
        useResponderEvents(parentRef, parentCallbacks);
        useResponderEvents(targetRef, targetCallbacks);
        return (
          <div ref={grandParentRef}>
            <div ref={parentRef}>
              <div ref={targetRef} />
            </div>
          </div>
        );
      };

      // render
      render(<Component />);
      domEvent.pointerdown(targetRef.current, { pointerType });
      expect(eventLog).toEqual([
        'grandParent: onStartShouldSetResponderCapture',
        'parent: onStartShouldSetResponderCapture'
      ]);
      expect(getResponderNode()).toBeNull();
    });
  });
});
