/**
 * Copyright (c) Nicolas Gallagher.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { assert, describe, expect, onTestFinished, test } from 'vitest';

import { createSheet } from '../dom';

describe('createSheet', () => {
  test('creates a sheet on the client', () => {
    const sheet = createSheet();
    expect(sheet.id).toMatchInlineSnapshot(`"react-native-stylesheet"`);
    expect(sheet.getTextContent()).toBeTypeOf('string');
    expect(sheet.insert).toBeTypeOf('function');
  });

  test('supports multiple documents with same styles', () => {
    const sheet = createSheet();
    sheet.insert('.test-sheet { opacity: 1 }', 3);

    // Iframe -----
    const iframe = document.createElement('iframe');
    document.body.appendChild(iframe);
    onTestFinished(() => iframe.remove());
    const iframeDoc = iframe.contentWindow?.document;
    assert(iframeDoc != null);
    const iframeRootTag = document.createElement('div');
    iframeDoc.body.appendChild(iframeRootTag);
    const iframeSheet = createSheet(iframeRootTag);

    // Did we generate a new sheet?
    expect(sheet).not.toBe(iframeSheet);
    expect(iframeSheet.id).toMatchInlineSnapshot(`"react-native-stylesheet"`);
    expect(iframeSheet.insert).toBeTypeOf('function');
    expect(iframeDoc.getElementById('react-native-stylesheet')).not.toBeNull();
    // Does the content match existing sheets?
    expect(iframeSheet.getTextContent().includes('test-sheet')).toBe(true);
    // Does the content update when other sheets are updated?
    sheet.insert('.test-iframe { opacity: 0 }', 3);
    expect(iframeSheet.getTextContent().includes('test-iframe')).toBe(true);

    // ShadowDOM -----
    const div = document.createElement('div');
    const shadowRoot = div.attachShadow({ mode: 'open' });
    const shadowRootTag = document.createElement('div');
    shadowRoot.appendChild(shadowRootTag);
    document.body.appendChild(div);
    onTestFinished(() => div.remove());
    const shadowSheet = createSheet(shadowRootTag);

    // Did we generate a new sheet?
    expect(sheet).not.toBe(shadowSheet);
    expect(shadowSheet.id).toMatchInlineSnapshot(`"react-native-stylesheet"`);
    expect(shadowSheet.insert).toBeTypeOf('function');
    // Does the content match existing sheets?
    expect(shadowSheet.getTextContent().includes('test-sheet')).toBe(true);
    // Does the content update when other sheets are updated?
    sheet.insert('.test-shadow { opacity: 0 }', 3);
    expect(shadowSheet.getTextContent().includes('test-shadow')).toBe(true);
  });
});
