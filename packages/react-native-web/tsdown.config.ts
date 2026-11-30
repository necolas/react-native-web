import { glob, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { defineConfig } from 'tsdown';

function getReferencePathRegExp(fileName: string): RegExp {
  const escaped = fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^/// <reference path="(?:[^"]*/)?${escaped}" />$`, 'gm');
}

export default defineConfig({
  entry: ['./src/**/*.{ts,tsx}', '!./src/**/__tests__'],
  tsconfig: '../../tsconfig.lib.json',
  platform: 'neutral',
  target: ['chrome96', 'firefox94', 'safari15.1', 'ios15.1'],

  deps: {
    neverBundle: true,
    dts: { alwaysBundle: ['react-native', '@react-native/virtualized-lists'] }
  },

  treeshake: false,
  checks: { moduleLevelDirective: false },

  outDir: './dist',
  format: 'module',
  unbundle: true,
  sourcemap: false,
  dts: true,

  ...(process.env.MINIFY === 'true'
    ? { minify: true, define: { 'process.env.NODE_ENV': '"production"' } }
    : { minify: false }),

  logLevel: 'warn',

  // Remove the globals.d.ts reference that the bundled react-native types add
  async onSuccess({ outDir }) {
    const files = glob('**/*.d.ts', { cwd: outDir });
    const regExp = getReferencePathRegExp('globals.d.ts');

    for await (const file of files) {
      const filePath = join(outDir, file);
      const content = await readFile(filePath, 'utf-8');
      await writeFile(filePath, content.replace(regExp, ''));
    }
  }
});
