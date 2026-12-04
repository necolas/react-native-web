/**
 * Copyright (c) Nicolas Gallagher.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { beforeEach, describe, expect, test } from 'vitest';

import createOrderedCSSStyleSheet from '../dom/createOrderedCSSStyleSheet';

const insertStyleElement = () => {
  const element = document.createElement('style');
  const head = document.head;
  head.insertBefore(element, head.firstChild);
  return element;
};

const removeStyleElement = (element: HTMLStyleElement) => {
  document.head.removeChild(element);
};

describe('createOrderedCSSStyleSheet', () => {
  describe('#insert', () => {
    test('insertion order for same group', () => {
      const sheet = createOrderedCSSStyleSheet();

      expect(sheet.getTextContent()).toMatchInlineSnapshot(`""`);

      sheet.insert('.a {}', 0);
      expect(sheet.getTextContent()).toMatchInlineSnapshot(`
       "[stylesheet-group="0"]{}
       .a {}"
      `);

      sheet.insert('.b {}', 0);
      expect(sheet.getTextContent()).toMatchInlineSnapshot(`
       "[stylesheet-group="0"]{}
       .a {}
       .b {}"
      `);

      sheet.insert('.c {}', 0);
      expect(sheet.getTextContent()).toMatchInlineSnapshot(`
       "[stylesheet-group="0"]{}
       .a {}
       .b {}
       .c {}"
      `);
    });

    test('deduplication for same group', () => {
      const sheet = createOrderedCSSStyleSheet();

      sheet.insert('.a {}', 0);
      sheet.insert('.a {}', 0);
      sheet.insert('.a {}', 0);

      expect(sheet.getTextContent()).toMatchInlineSnapshot(`
       "[stylesheet-group="0"]{}
       .a {}"
      `);
    });

    test('order for same group', () => {
      const sheet = createOrderedCSSStyleSheet();

      sheet.insert('.c {}', 0);
      sheet.insert('.b {}', 0);
      sheet.insert('.a {}', 0);

      expect(sheet.getTextContent()).toMatchInlineSnapshot(`
       "[stylesheet-group="0"]{}
       .a {}
       .b {}
       .c {}"
      `);
    });

    test('insertion order for different groups', () => {
      const sheet = createOrderedCSSStyleSheet();

      sheet.insert('.nine-1 {}', 9.9);
      sheet.insert('.nine-2 {}', 9.9);
      sheet.insert('.three {}', 3);
      sheet.insert('.one {}', 1);
      sheet.insert('.two {}', 2.2);
      sheet.insert('.four-1 {}', 4);
      sheet.insert('.four-2 {}', 4);
      sheet.insert('.twenty {}', 20);
      sheet.insert('.ten {}', 10);
      sheet.insert('.twenty-point2 {}', 20.2);

      expect(sheet.getTextContent()).toMatchInlineSnapshot(`
       "[stylesheet-group="1"]{}
       .one {}
       [stylesheet-group="2.2"]{}
       .two {}
       [stylesheet-group="3"]{}
       .three {}
       [stylesheet-group="4"]{}
       .four-1 {}
       .four-2 {}
       [stylesheet-group="9.9"]{}
       .nine-1 {}
       .nine-2 {}
       [stylesheet-group="10"]{}
       .ten {}
       [stylesheet-group="20"]{}
       .twenty {}
       [stylesheet-group="20.2"]{}
       .twenty-point2 {}"
      `);
    });
  });

  describe('client-side hydration', () => {
    let element: HTMLStyleElement;

    beforeEach(() => {
      if (element != null) {
        removeStyleElement(element);
      }
      element = insertStyleElement();
    });

    test('from SSR CSS', () => {
      // Setup SSR CSS
      const serverSheet = createOrderedCSSStyleSheet();
      serverSheet.insert('.one { width: 10px; }', 1);
      serverSheet.insert('.two-1 { height: 20px; }', 2);
      serverSheet.insert('.two-2 { color: red; }', 2);
      serverSheet.insert('@keyframes anim { 0% { opacity: 1; } }', 2);
      const textContent = serverSheet.getTextContent();

      // Add SSR CSS to client style sheet
      element.appendChild(document.createTextNode(textContent));
      const clientSheet = createOrderedCSSStyleSheet(element.sheet);
      expect(clientSheet.getTextContent()).toMatchInlineSnapshot(`
        "[stylesheet-group="1"] { }
        .one { width: 10px; }
        [stylesheet-group="2"] { }
        .two-1 { height: 20px; }
        .two-2 { color: red; }
        @keyframes anim { 0% { opacity: 1; } }"
      `);
    });

    test('works when the group marker is in single quotes', () => {
      // Setup SSR CSS
      const serverSheet = createOrderedCSSStyleSheet();
      serverSheet.insert('.a { color: red }', 0);
      serverSheet.insert('.b { color: red }', 1);
      const textContent = serverSheet.getTextContent().replace(/"/g, "'");

      // Add SSR CSS to client style sheet
      element.appendChild(document.createTextNode(textContent));
      const clientSheet = createOrderedCSSStyleSheet(element.sheet);
      clientSheet.insert('.c { color: red }', 0);
      expect(clientSheet.getTextContent()).toMatchInlineSnapshot(`
        "[stylesheet-group='0'] { }
        .a { color: red; }
        .c { color: red }
        [stylesheet-group='1'] { }
        .b { color: red; }"
      `);
    });

    test('deduplicates @supports rules reformatted by the browser', () => {
      element.appendChild(
        document.createTextNode(
          '[stylesheet-group="0"]{}\n@supports (color: mark) { :host, :root { --rnw-mark: mark; } }'
        )
      );
      const sheet = createOrderedCSSStyleSheet(element.sheet);
      sheet.insert('@supports (color:mark){:host,:root{--rnw-mark:mark;}}', 0);
      expect(element.sheet?.cssRules).toHaveLength(2);
    });

    test('ignores rules before the first group', () => {
      element.appendChild(
        document.createTextNode(
          '.page { color: blue }\n[stylesheet-group="0"]{}\n.a { color: red }'
        )
      );

      const sheet = createOrderedCSSStyleSheet(element.sheet);
      sheet.insert('.b { color: red }', 0);
      sheet.insert('.c { color: red }', 1);

      expect(sheet.getTextContent()).toMatchInlineSnapshot(`
        "[stylesheet-group="0"] { }
        .a { color: red; }
        .b { color: red }
        [stylesheet-group="1"]{}
        .c { color: red }"
      `);

      expect(
        Array.from(element.sheet?.cssRules ?? []).map((rule) => rule.cssText)
      ).toMatchInlineSnapshot(`
        [
          ".page { color: blue; }",
          "[stylesheet-group="0"] { }",
          ".a { color: red; }",
          ".b { color: red; }",
          "[stylesheet-group="1"] { }",
          ".c { color: red; }",
        ]
      `);
    });
  });
});
