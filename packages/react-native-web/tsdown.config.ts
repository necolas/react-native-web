import { glob, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { defineConfig } from 'tsdown';

const minify = process.env.MINIFY === 'true';

function getReferencePathRegExp(fileName: string): RegExp {
  const escaped = fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^/// <reference path="(?:[^"]*/)?${escaped}" />$`, 'gm');
}

export default defineConfig({
  entry: ['./src/**/*.{ts,tsx}', '!./src/**/__tests__'],
  tsconfig: '../../tsconfig.lib.json',
  platform: 'neutral',
  target: ['chrome96', 'firefox94', 'safari15.1', 'ios15.1'],

  treeshake: false,
  dts: true,
  checks: { moduleLevelDirective: false },

  deps: {
    neverBundle: true,
    dts: { alwaysBundle: ['react-native', '@react-native/virtualized-lists'] }
  },

  outDir: './dist',
  format: 'module',
  unbundle: true,
  sourcemap: false,

  outputOptions: {
    comments: !minify,
    // Bundled dependency types go to dist/external instead of their absolute path
    entryFileNames: (chunk) =>
      `${chunk.name.replace(/^(?:.*\/)?node_modules\//, 'external/')}.js`
  },

  minify,
  ...(minify && {
    define: { 'process.env.NODE_ENV': '"production"' }
  }),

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
