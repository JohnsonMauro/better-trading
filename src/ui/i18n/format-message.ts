// Minimal ICU-subset message formatter. Supports the two shapes the legacy
// translations actually use:
//   - simple interpolation:  "Max. {maximum} sockets"
//   - plural:                "{count, plural, =0 {} =1 {1 result} other {# results}}"
// `#` inside a plural branch is replaced with the argument value. Branch text
// may itself contain `{...}` placeholders, which are formatted recursively.

export type MessageParams = Record<string, string | number>;

export function formatMessage(
  template: string,
  params: MessageParams = {},
): string {
  let out = '';
  let i = 0;

  while (i < template.length) {
    if (template[i] === '{') {
      const {body, end} = readBraceBlock(template, i);
      out += renderPlaceholder(body, params);
      i = end;
    } else {
      out += template[i];
      i += 1;
    }
  }

  return out;
}

// Reads a `{...}` block starting at `open`, honouring nested braces. Returns the
// inner text and the index just past the matching `}`.
function readBraceBlock(
  template: string,
  open: number,
): {body: string; end: number} {
  let depth = 0;
  for (let i = open; i < template.length; i += 1) {
    if (template[i] === '{') depth += 1;
    else if (template[i] === '}') {
      depth -= 1;
      if (depth === 0) return {body: template.slice(open + 1, i), end: i + 1};
    }
  }
  // Unbalanced — treat the rest as literal so we never throw on bad input.
  return {body: template.slice(open + 1), end: template.length};
}

function renderPlaceholder(body: string, params: MessageParams): string {
  const pluralMatch = /^\s*(\w+)\s*,\s*plural\s*,/.exec(body);
  if (pluralMatch && pluralMatch[1] !== undefined) {
    const argName = pluralMatch[1];
    const value = Number(params[argName] ?? 0);
    return renderPlural(
      body.slice(pluralMatch[0].length),
      argName,
      value,
      params,
    );
  }

  const name = body.trim();
  const value = params[name];
  return value === undefined ? '' : String(value);
}

function renderPlural(
  branchesSrc: string,
  argName: string,
  value: number,
  params: MessageParams,
): string {
  const branches = parseBranches(branchesSrc);
  const exact = branches.get(`=${value}`);
  const chosen = exact ?? branches.get('other') ?? '';

  return formatMessage(chosen.replace(/#/g, String(value)), {
    ...params,
    [argName]: value,
  });
}

// Parses a run of `selector {text}` pairs into a selector → text map.
function parseBranches(src: string): Map<string, string> {
  const branches = new Map<string, string>();
  let i = 0;

  while (i < src.length) {
    const selectorMatch = /\S+/.exec(src.slice(i));
    if (!selectorMatch) break;

    const selector = selectorMatch[0];
    const braceStart = src.indexOf('{', i + selectorMatch.index);
    if (braceStart === -1) break;

    const {body, end} = readBraceBlock(src, braceStart);
    branches.set(selector, body);
    i = end;
  }

  return branches;
}
