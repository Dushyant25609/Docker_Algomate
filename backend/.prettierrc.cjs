// .prettierrc.cjs
module.exports = {
  // Basic Formatting
  printWidth: 80,
  tabWidth: 2,
  useTabs: false,
  semi: true,
  singleQuote: true,
  quoteProps: 'as-needed',

  // JSX Formatting
  jsxSingleQuote: false,
  jsxBracketSameLine: false,

  // Trailing Commas
  trailingComma: 'es5',

  // Spacing
  bracketSpacing: true,
  arrowParens: 'always',

  // Special Treatment
  proseWrap: 'preserve',
  htmlWhitespaceSensitivity: 'css',
  vueIndentScriptAndStyle: false,
  endOfLine: 'lf',

  // File Patterns
  overrides: [
    {
      files: '*.ts',
      options: {
        parser: 'typescript',
      },
    },
    {
      files: '*.tsx',
      options: {
        parser: 'typescript',
        jsxBracketSameLine: false,
      },
    },
    {
      files: '*.json',
      options: {
        parser: 'json',
      },
    },
    {
      files: '*.css',
      options: {
        parser: 'css',
      },
    },
  ],

  // Plugins
  plugins: [],
};
