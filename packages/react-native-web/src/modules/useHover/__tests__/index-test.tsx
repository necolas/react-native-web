/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { render } from '@testing-library/react';
import { domEvent } from 'dom-event-testing-library';
import { type RefObject, createRef } from 'react';
import { type Mock, describe, expect, test, vi } from 'vitest';

import useHover from '..';

type DivRef = RefObject<HTMLDivElement | null>;
type HoverMock = Mock<(e: PointerEvent) => void>;
type HoverChangeMock = Mock<(isHovered: boolean) => void>;

describe('useHover', () => {
  describe('nested targets', () => {
    let onHoverChange: HoverChangeMock,
      onHoverStart: HoverMock,
      onHoverEnd: HoverMock,
      ref: DivRef,
      childRef: DivRef;

    const componentInit = () => {
      onHoverChange = vi.fn();
      onHoverStart = vi.fn();
      onHoverEnd = vi.fn();
      ref = createRef<HTMLDivElement>();
      childRef = createRef<HTMLDivElement>();
      const Component = () => {
        useHover(ref, {
          onHoverChange,
          onHoverStart,
          onHoverEnd
        });
        useHover(childRef, {});
        return (
          <div ref={ref}>
            <div ref={childRef} />
          </div>
        );
      };
      render(<Component />);
    };

    test('contains the hover gesture', () => {
      componentInit();
      domEvent.pointerover(ref.current);
      domEvent.pointerout(ref.current);
      domEvent.pointerover(childRef.current);
      expect(onHoverEnd).toHaveBeenCalled();
      domEvent.pointerout(childRef.current, {
        relatedTarget: ref.current
      });
      expect(onHoverStart).toHaveBeenCalledTimes(2);
    });

    test('does not restart the hover gesture when leaving the target and child together', () => {
      componentInit();
      domEvent.pointerover(ref.current);
      domEvent.pointerout(ref.current, {
        relatedTarget: childRef.current
      });
      domEvent.pointerover(childRef.current);
      domEvent.pointerout(childRef.current, {
        relatedTarget: document.body
      });
      expect(onHoverStart).toHaveBeenCalledOnce();
      expect(onHoverEnd).toHaveBeenCalledOnce();
    });

    test('only changes the nearest ancestor', () => {
      onHoverStart = vi.fn();
      onHoverEnd = vi.fn();
      ref = createRef<HTMLDivElement>();
      childRef = createRef<HTMLDivElement>();
      const grandchildRef = createRef<HTMLDivElement>();
      const Component = () => {
        useHover(ref, { onHoverStart, onHoverEnd });
        useHover(childRef, {});
        useHover(grandchildRef, {});
        return (
          <div ref={ref}>
            <div ref={childRef}>
              <div ref={grandchildRef} />
            </div>
          </div>
        );
      };
      render(<Component />);
      domEvent.pointerover(ref.current);
      domEvent.pointerout(ref.current, {
        relatedTarget: childRef.current
      });
      domEvent.pointerover(childRef.current);
      domEvent.pointerout(childRef.current, {
        relatedTarget: grandchildRef.current
      });
      domEvent.pointerover(grandchildRef.current);
      domEvent.pointerout(grandchildRef.current, {
        relatedTarget: childRef.current
      });
      expect(onHoverStart).toHaveBeenCalledOnce();
      expect(onHoverEnd).toHaveBeenCalledOnce();
    });
  });

  describe('disabled', () => {
    let onHoverChange: HoverChangeMock,
      onHoverStart: HoverMock,
      onHoverEnd: HoverMock,
      ref: DivRef;

    const componentInit = () => {
      onHoverChange = vi.fn();
      onHoverStart = vi.fn();
      onHoverEnd = vi.fn();
      ref = createRef<HTMLDivElement>();
      const Component = () => {
        useHover(ref, {
          disabled: true,
          onHoverChange,
          onHoverStart,
          onHoverEnd
        });
        return <div ref={ref} />;
      };
      render(<Component />);
    };

    test('does not call callbacks', () => {
      componentInit();
      domEvent.pointerover(ref.current);
      domEvent.pointerout(ref.current);
      expect(onHoverChange).not.toHaveBeenCalled();
      expect(onHoverStart).not.toHaveBeenCalled();
      expect(onHoverEnd).not.toHaveBeenCalled();
    });
  });

  describe('onHoverStart', () => {
    let onHoverStart: HoverMock, ref: DivRef;

    const componentInit = () => {
      onHoverStart = vi.fn();
      ref = createRef<HTMLDivElement>();
      const Component = () => {
        useHover(ref, { onHoverStart });
        return <div ref={ref} />;
      };
      render(<Component />);
    };

    test('is called for mouse pointers', () => {
      componentInit();
      domEvent.pointerover(ref.current, { pointerType: 'mouse' });
      expect(onHoverStart).toHaveBeenCalledOnce();
    });

    test('is not called for touch pointers', () => {
      componentInit();
      domEvent.press(ref.current, { pointerType: 'touch' });
      expect(onHoverStart).not.toHaveBeenCalled();
    });

    test('is called if a mouse pointer is used after a touch pointer', () => {
      componentInit();
      domEvent.press(ref.current, { pointerType: 'touch' });
      domEvent.pointerover(ref.current, { pointerType: 'mouse' });
      expect(onHoverStart).toHaveBeenCalledOnce();
    });
  });

  describe('onHoverChange', () => {
    let onHoverChange: HoverChangeMock, ref: DivRef;

    const componentInit = () => {
      onHoverChange = vi.fn();
      ref = createRef<HTMLDivElement>();
      const Component = () => {
        useHover(ref, { onHoverChange });
        return <div ref={ref} />;
      };
      render(<Component />);
    };

    test('is called for mouse pointers', () => {
      componentInit();
      domEvent.pointerover(ref.current);
      expect(onHoverChange).toHaveBeenCalledExactlyOnceWith(true);
      domEvent.pointerout(ref.current);
      expect(onHoverChange).toHaveBeenCalledTimes(2);
      expect(onHoverChange).toHaveBeenCalledWith(false);
    });

    test('is not called for touch pointers', () => {
      componentInit();
      domEvent.press(ref.current, { pointerType: 'touch' });
      expect(onHoverChange).not.toHaveBeenCalled();
    });
  });

  describe('onHoverEnd', () => {
    let onHoverEnd: HoverMock, ref: DivRef, childRef: DivRef;

    const componentInit = () => {
      onHoverEnd = vi.fn();
      ref = createRef<HTMLDivElement>();
      childRef = createRef<HTMLDivElement>();
      const Component = () => {
        useHover(ref, { onHoverEnd });
        return (
          <div ref={ref}>
            <div ref={childRef} />
          </div>
        );
      };
      render(<Component />);
    };

    test('is called for mouse pointers', () => {
      componentInit();
      domEvent.pointerover(ref.current);
      domEvent.pointerout(ref.current);
      expect(onHoverEnd).toHaveBeenCalledOnce();
    });

    test('is not called for touch pointers', () => {
      componentInit();
      domEvent.press(ref.current, { pointerType: 'touch' });
      expect(onHoverEnd).not.toHaveBeenCalled();
    });

    test('is not called when entering children of the target', () => {
      componentInit();
      domEvent.pointerover(ref.current);
      domEvent.pointerout(ref.current, {
        relatedTarget: childRef.current
      });
      domEvent.pointerover(childRef.current, {
        relatedTarget: ref.current
      });
      expect(onHoverEnd).not.toHaveBeenCalled();
    });
  });

  describe('repeat use', () => {
    let onHoverChange: HoverChangeMock,
      onHoverStart: HoverMock,
      onHoverEnd: HoverMock,
      ref: DivRef;

    const componentInit = () => {
      onHoverChange = vi.fn();
      onHoverStart = vi.fn();
      onHoverEnd = vi.fn();
      ref = createRef<HTMLDivElement>();
      const Component = () => {
        useHover(ref, {
          onHoverChange,
          onHoverStart,
          onHoverEnd
        });
        return <div ref={ref} />;
      };
      render(<Component />);
    };

    test('callbacks are called each time', () => {
      componentInit();
      domEvent.pointerover(ref.current);
      domEvent.pointerout(ref.current);
      expect(onHoverStart).toHaveBeenCalledOnce();
      expect(onHoverEnd).toHaveBeenCalledOnce();
      expect(onHoverChange).toHaveBeenCalledTimes(2);
      domEvent.pointerover(ref.current);
      domEvent.pointerout(ref.current);
      expect(onHoverStart).toHaveBeenCalledTimes(2);
      expect(onHoverEnd).toHaveBeenCalledTimes(2);
      expect(onHoverChange).toHaveBeenCalledTimes(4);
    });
  });
});
