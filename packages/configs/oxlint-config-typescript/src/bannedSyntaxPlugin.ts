import eslintRules from 'oxlint-plugin-eslint';

export default {
  meta: { name: 'banned-syntax' },
  rules: { 'no-restricted-syntax': eslintRules.rules['no-restricted-syntax'] },
};
