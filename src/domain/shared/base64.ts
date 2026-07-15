// Unicode-safe base64 (replaces the js-base64 dependency).
// `btoa`/`atob` only handle Latin1, so round-trip through UTF-8 bytes to keep
// emoji and other non-Latin1 characters intact in export strings.

export function encodeBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export function decodeBase64(base64: string): string {
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
