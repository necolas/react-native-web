import { glob, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { defineConfig } from 'tsdown';

function getReferencePathRegExp(fileName: string): RegExp {
  const escaped = fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^/// <reference path="(?:[^"]*/)?${escaped}" />$`, 'gm');
}

export default defineConfig({
  entry: ['./src/**/*.{ts,tsx}', '!./src/**/__tests__'],
  platform: 'neutral',
  target: ['chrome96', 'firefox94', 'safari15.1', 'ios15.1'],
  tsconfig: '../../tsconfig.lib.json',

  deps: {
    neverBundle: true,
    dts: { alwaysBundle: ['react-native', '@react-native/virtualized-lists'] }
  },

  checks: { moduleLevelDirective: false },
  treeshake: false,

  outDir: './dist',
  format: 'module',
  unbundle: true,
  dts: true,
  sourcemap: false,

  ...(process.env.MINIFY === 'true'
    ? {
        define: { 'process.env.NODE_ENV': '"production"' },
        minify: true,
        outputOptions: { comments: false }
      }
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
