import fs from 'node:fs';
import path from 'node:path';

const basePath = process.env.BASE_PATH ?? '';

const pages = fs
  .readdirSync(path.resolve(import.meta.dirname, 'src/pages'), {
    withFileTypes: true
  })
  .filter((dirent) => dirent.isDirectory())
  .map((dirent) => dirent.name);

export default {
  basePath,
  distDir: 'dist',
  output: 'export',
  trailingSlash: true,
  typescript: {
    // `pnpm typecheck` checks the types
    ignoreBuildErrors: true,
    tsconfigPath: '../../tsconfig.app.json'
  },
  env: {
    basePath,
    pages: JSON.stringify(pages)
  },
  webpack: (config) => {
    config.resolve.alias['react-native'] = 'react-native-web';
    return config;
  }
};
