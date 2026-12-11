const globals = Object.fromEntries(
  ['console', 'process', 'fetch', 'URL'].map(name => [name, 'readonly'])
);

export default [
  {
    files: ['**/*.js'],
    languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': ['warn', { args: 'none' }],
      'no-unreachable': 'error',
      'no-dupe-keys': 'error'
    }
  }
];
