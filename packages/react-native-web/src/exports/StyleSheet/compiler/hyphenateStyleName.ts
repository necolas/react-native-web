/**
 * Copyright (c) Nicolas Gallagher.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

const uppercasePattern = /[A-Z]/g;
const cache = new Map<string, string>();

function toHyphenLower(match: string) {
  return '-' + match.toLowerCase();
}

function hyphenateStyleName(name: string): string {
  const cachedName = cache.get(name);

  if (cachedName != null) {
    return cachedName;
  }

  const hyphenatedName = name.replace(uppercasePattern, toHyphenLower);
  cache.set(name, hyphenatedName);
  return hyphenatedName;
}

export default hyphenateStyleName;
