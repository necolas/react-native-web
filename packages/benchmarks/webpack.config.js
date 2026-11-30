import path from 'node:path';

import { BundleAnalyzerPlugin } from 'webpack-bundle-analyzer';

const appDirectory = import.meta.dirname;

export default {
  mode: 'production',
  context: appDirectory,
  entry: './src/index',
  output: {
    path: path.resolve(appDirectory, 'dist'),
    filename: 'bundle.js'
  },
  optimization: {
    minimize: process.env.NODE_ENV === 'production'
  },
  module: {
    rules: [
      {
        test: /\.css$/,
        use: [
          'style-loader',
          {
            loader: 'css-loader',
            options: {
              modules: {
                namedExport: false,
                localIdentName: '[hash:base64:8]'
              }
            }
          }
        ]
      },
      {
        test: /\.js$/,
        include: [path.resolve(appDirectory, 'src')],
        resolve: { fullySpecified: false },
        use: {
          loader: 'babel-loader',
          options: {
            cacheDirectory: false,
            presets: [['@babel/preset-react', { runtime: 'automatic' }]]
          }
        }
      }
    ]
  },
  plugins: [
    new BundleAnalyzerPlugin({
      analyzerMode: 'static',
      openAnalyzer: false
    })
  ],
  resolve: {
    alias: {
      'react-native': 'react-native-web'
    }
  }
};
