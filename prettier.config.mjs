// Prettier config as ESM so each option can be documented inline.
// Absorbed the useful parts of the former .editorconfig; everything else it
// declared (UTF-8, final newline, trailing-whitespace trim) Prettier already
// enforces automatically, so it isn't repeated here.

/** @type {import('prettier').Config} */
export default {
  singleQuote: true, // prefer ' over " (matches the existing codebase)
  bracketSpacing: false, // {foo} instead of { foo } — tighter object literals
  printWidth: 80, // wrap lines at 80 columns
  tabWidth: 2, // 2-space indentation (was indent_size in .editorconfig)
  endOfLine: 'lf', // force LF endings (was end_of_line=lf) — avoids CRLF churn on Windows/WSL
};
