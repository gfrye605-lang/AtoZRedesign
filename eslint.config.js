import js from '@eslint/js'
import ts from 'typescript-eslint'
export default ts.config(js.configs.recommended, ...ts.configs.recommended, {
  files: ['src/**/*.js'],
  languageOptions: {
    globals: Object.fromEntries(
      'document window location navigator crypto TextEncoder fetch URL console history AbortSignal URLSearchParams HTMLDialogElement'
        .split(' ')
        .map((k) => [k, 'readonly']),
    ),
  },
})
