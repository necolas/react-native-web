/**
 * Copyright (c) Nicolas Gallagher.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { act } from '@testing-library/react';
import { createElement, useEffect } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import AppRegistry from '..';
import type { Application } from '../renderApplication';

const NoopComponent = () => createElement('div');

describe.each([['concurrent'], ['legacy']] as const)('AppRegistry', (mode) => {
  describe('runApplication', () => {
    let rootTag: HTMLDivElement;

    beforeEach(() => {
      rootTag = document.createElement('div');
      rootTag.id = 'react-root';
      document.body.appendChild(rootTag);
    });

    afterEach(() => {
      document.body.removeChild(rootTag);
    });

    test('callback after render', () => {
      const callback = vi.fn();
      AppRegistry.registerComponent('App', () => NoopComponent);
      act(() => {
        AppRegistry.runApplication('App', {
          initialProps: {},
          rootTag,
          callback,
          mode
        });
      });
      expect(callback).toHaveBeenCalledOnce();
    });

    test('unmount ran application', () => {
      const setMountedState = vi.fn();
      const MountedStateComponent = () => {
        useEffect(() => {
          setMountedState(true);
          return () => {
            setMountedState(false);
          };
        }, []);
        return <NoopComponent />;
      };

      AppRegistry.registerComponent('App', () => MountedStateComponent);
      let application: Application;
      act(() => {
        application = AppRegistry.runApplication('App', {
          initialProps: {},
          rootTag,
          mode
        });
      });
      expect(setMountedState).toHaveBeenCalledOnce();
      expect(setMountedState).toHaveBeenLastCalledWith(true);
      act(() => {
        application.unmount();
      });
      expect(setMountedState).toHaveBeenCalledTimes(2);
      expect(setMountedState).toHaveBeenLastCalledWith(false);
    });

    test('styles roots in different documents', () => {
      AppRegistry.registerComponent('App', () => NoopComponent);
      act(() => {
        AppRegistry.runApplication('App', { initialProps: {}, rootTag, mode });
      });
      // Create iframe context
      const iframe = document.createElement('iframe');
      document.body.appendChild(iframe);

      const iframeRootTag = document.createElement('div');
      iframeRootTag.id = 'react-iframe-root';
      iframe.contentWindow?.document.body.appendChild(iframeRootTag);

      // Run in iframe
      AppRegistry.registerComponent('App', () => NoopComponent);
      act(() => {
        AppRegistry.runApplication('App', {
          initialProps: {},
          rootTag: iframeRootTag,
          mode
        });
      });

      const iframedoc = iframeRootTag.ownerDocument;
      expect(iframedoc).toBe(iframe.contentWindow?.document);
      expect(iframedoc).not.toBe(document);

      const cssText = Array.prototype.slice
        .call(
          (
            iframedoc.getElementById(
              'react-native-stylesheet'
            ) as HTMLStyleElement
          ).sheet?.cssRules
        )
        .map((cssRule: CSSRule) => cssRule.cssText);

      expect(cssText).toMatchSnapshot();
    });
  });
});
