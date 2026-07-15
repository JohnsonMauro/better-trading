// Design tokens for the injected UI, exported as a CSS string so they can be
// adopted inside each component's shadow root (page CSS can't reach shadow DOM).
// Values ported from the legacy _variables.scss. `:host` scopes them to the
// custom element; children read them via `var(--bt-*)`.

export const EXTENSION_WIDTH = 400;

export const tokensCss = `
:host {
  /* palette */
  --bt-black: #161616;
  --bt-gray: #373737;
  --bt-gray-alt: #7a7a7a;
  --bt-white: #fff;
  --bt-beige: #fff8e1;
  --bt-blue: #0f304d;
  --bt-blue-alt: #4c4c7d;
  --bt-gold: #5a3806;
  --bt-gold-alt: #8a5609;
  --bt-red: #5a0a09;
  --bt-red-alt: #6d2725;
  --bt-yellow: #666521;
  --bt-yellow-alt: #7a7921;
  --bt-green: #4b7e42;
  --bt-green-alt: #5e9954;

  /* typography */
  --bt-font-primary: 'FontinSmallcaps', serif;
  --bt-font-default: Verdana, Arial, Helvetica, sans-serif;

  /* spacing */
  --bt-space-y: 5px;
  --bt-space-x: 10px;
  --bt-radius: 3px;

  color: var(--bt-beige);
  font-family: var(--bt-font-default);
  font-size: 13px;
  line-height: 1.4;
}

*, *::before, *::after { box-sizing: border-box; }
`;
