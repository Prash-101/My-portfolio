import pluginVue from 'eslint-plugin-vue';

/** Flat ESLint config: Vue 3 essential rules + a few house rules. */
export default [
  ...pluginVue.configs['flat/essential'],
  {
    files: ['**/*.js', '**/*.vue'],
    rules: {
      'vue/multi-word-component-names': 'off',
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    },
  },
  { ignores: ['dist/', 'node_modules/', 'test-results/'] },
];
