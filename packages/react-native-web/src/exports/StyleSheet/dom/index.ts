/**
 * Copyright (c) Nicolas Gallagher.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import canUseDOM from '../../../modules/canUseDom';
import { systemColorRules } from '../../../modules/systemColors';
import createCSSStyleSheet from './createCSSStyleSheet';
import createOrderedCSSStyleSheet, {
  type OrderedCSSStyleSheet
} from './createOrderedCSSStyleSheet';

type Sheet = OrderedCSSStyleSheet & {
  id: string;
};

const defaultId = 'react-native-stylesheet';
const roots = new WeakMap<Node, number>();
const sheets: Array<OrderedCSSStyleSheet> = [];

const initialRules = [
  // minimal top-level reset
  'html{-webkit-text-size-adjust:100%;-webkit-tap-highlight-color:rgba(0,0,0,0);}',
  'body{margin:0;}',
  // minimal form pseudo-element reset
  'button::-moz-focus-inner,input::-moz-focus-inner{border:0;padding:0;}',
  'input::-webkit-search-cancel-button,input::-webkit-search-decoration,input::-webkit-search-results-button,input::-webkit-search-results-decoration{display:none;}',
  // system colors not supported by every browser
  ...systemColorRules
];

export function createSheet(root?: HTMLElement, id: string = defaultId): Sheet {
  let sheet: OrderedCSSStyleSheet;

  if (canUseDOM) {
    const rootNode: Node = root != null ? root.getRootNode() : document;
    // Create the initial style sheet
    if (sheets.length === 0) {
      sheet = createOrderedCSSStyleSheet(createCSSStyleSheet(id));
      initialRules.forEach((rule) => {
        sheet.insert(rule, 0);
      });
      roots.set(rootNode, sheets.length);
      sheets.push(sheet);
    } else {
      const index = roots.get(rootNode);
      const existingSheet = index != null ? sheets[index] : null;
      if (existingSheet == null) {
        const initialSheet = sheets[0];
        // If we're creating a new sheet, populate it with existing styles
        const textContent =
          initialSheet != null ? initialSheet.getTextContent() : '';
        sheet = createOrderedCSSStyleSheet(
          createCSSStyleSheet(
            id,
            rootNode as Document | ShadowRoot,
            textContent
          )
        );
        roots.set(rootNode, sheets.length);
        sheets.push(sheet);
      } else {
        sheet = existingSheet;
      }
    }
  } else {
    const initialSheet = sheets[0];
    // Create the initial style sheet
    if (initialSheet == null) {
      sheet = createOrderedCSSStyleSheet(createCSSStyleSheet(id));
      initialRules.forEach((rule) => {
        sheet.insert(rule, 0);
      });
      sheets.push(sheet);
    } else {
      sheet = initialSheet;
    }
  }

  return {
    getTextContent() {
      return sheet.getTextContent();
    },
    id,
    insert(cssText: string, groupValue: number) {
      sheets.forEach((s) => {
        s.insert(cssText, groupValue);
      });
    }
  };
}
