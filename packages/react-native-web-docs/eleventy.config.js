import fs from 'node:fs';

import eleventyNavigationPlugin from '@11ty/eleventy-navigation';
import eleventySyntaxHighlightPlugin from '@11ty/eleventy-plugin-syntaxhighlight';
import * as csso from 'csso';
import eleventySvgContentsPlugin from 'eleventy-plugin-svg-contents';
import { minify } from 'html-minifier-terser';
import markdown from 'markdown-it';
import markdownAnchor from 'markdown-it-anchor';
import markdownContainer from 'markdown-it-container';
import * as terser from 'terser';

export default function (eleventyConfig) {
  // Merge data instead of overriding
  // https://www.11ty.dev/docs/data-deep-merge/
  eleventyConfig.setDataDeepMerge(true);

  // PLUGINS -----

  // Eleventy Navigation https://www.11ty.dev/docs/plugins/navigation/
  eleventyConfig.addPlugin(eleventyNavigationPlugin);
  // Inline SVG files https://www.npmjs.com/package/eleventy-plugin-svg-contents
  eleventyConfig.addPlugin(eleventySvgContentsPlugin);
  // Syntax Highlighting https://www.11ty.dev/docs/plugins/syntaxhighlight/
  eleventyConfig.addPlugin(eleventySyntaxHighlightPlugin);

  // TRANSFORMS -----

  // Minify HTML output
  eleventyConfig.addTransform('htmlmin', function (content, outputPath) {
    if (typeof outputPath === 'string' && outputPath.includes('.html')) {
      return minify(content, {
        useShortDoctype: true,
        removeComments: true,
        collapseWhitespace: true
      });
    }
    return content;
  });

  // FILTERS -----

  // Date formatting (human readable)
  eleventyConfig.addFilter('readableDate', (dateObj) => {
    const options = { month: 'long', day: 'numeric', year: 'numeric' };
    return new Intl.DateTimeFormat('en-US', options).format(dateObj);
  });

  // Date formatting (machine readable)
  eleventyConfig.addFilter('machineDate', (dateObj) => {
    return dateObj.toISOString();
  });

  // Minify CSS
  eleventyConfig.addFilter('cssmin', function (code) {
    return csso.minify(code).css;
  });

  // Minify JS
  eleventyConfig.addAsyncFilter('jsmin', async function (code) {
    const minified = await terser.minify(code);
    return minified.code;
  });

  // SHORTCODES -----

  eleventyConfig.addShortcode('version', function () {
    return String(Date.now());
  });

  // PASSTHROUGH -----

  const examplesDir = '../react-native-web-examples/dist';

  // The docs embed the examples app, so a build without it fails
  if (
    process.env.ELEVENTY_RUN_MODE === 'build' &&
    !fs.existsSync(examplesDir)
  ) {
    throw new Error(
      'Build the examples app first: run `pnpm build` in packages/react-native-web-docs.'
    );
  }

  eleventyConfig.addPassthroughCopy('src/static');
  eleventyConfig.addPassthroughCopy({
    'src/.nojekyll': '.nojekyll',
    [examplesDir]: 'examples'
  });

  // COLLECTIONS -----

  // Collection of items for navigation
  eleventyConfig.addCollection('nav', function (collection) {
    return collection
      .getAll()
      .filter(function (item) {
        return 'eleventyNavigation' in item.data;
      })
      .sort((a, b) => {
        const keyA = a.data.eleventyNavigation.key;
        const keyB = b.data.eleventyNavigation.key;
        if (keyA > keyB) {
          return 1;
        } else if (keyA < keyB) {
          return -1;
        }
        return 0;
      });
  });

  // MARKDOWN -----

  const options = {
    html: true,
    breaks: true,
    linkify: true,
    typographer: true
  };

  const markdownLib = markdown(options);

  markdownLib
    // Automatically place anchors next to headings
    // https://github.com/valeriangalliat/markdown-it-anchor
    .use(markdownAnchor, {
      level: [2, 3],
      permalink: markdownAnchor.permalink.headerLink({ safariReaderFix: true }),
      // permalinkClass: "direct-link",
      permalinkSymbol: '#'
    })
    // Custom containers (::: name)
    // https://github.com/markdown-it/markdown-it-container
    .use(markdownContainer, 'callout')
    .use(markdownContainer, 'lead');

  eleventyConfig.setLibrary('md', markdownLib);

  // ELEVENTY CONFIG -----

  return {
    templateFormats: ['md', 'njk', 'html'],
    markdownTemplateEngine: 'njk',
    htmlTemplateEngine: 'njk',
    dataTemplateEngine: 'njk',
    passthroughFileCopy: true,
    dir: {
      input: './src',
      includes: 'includes',
      data: 'data',
      output: 'dist'
    },
    // Matches the GitHub Pages subdirectory of the site (necolas.github.io/react-native-web)
    pathPrefix: '/react-native-web/'
  };
}
