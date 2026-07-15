// Allow-list for the poe.ninja API resource string the content script asks the
// background worker to fetch. The worker interpolates this into the request URL,
// so constraining it to the known overview endpoints closes off using the proxy
// channel to hit arbitrary poe.ninja paths or smuggling control characters in.
// Pure + host-agnostic so it unit-tests without a worker; see [[bt-message-protocol]].

// /data/{currency|item}overview?type=<Word>[&league=<url-encoded>]
// The league value is always `encodeURIComponent(...)` on the caller side, so the
// class mirrors exactly what that emits: the unreserved set `A-Za-z0-9-_.!~*'()`
// plus `%` for escapes. Anchored + flat char classes → no host/path escape, no
// query smuggling, no ReDoS. (`$` with no `m` flag rejects trailing CR/LF.)
const ALLOWED_RESOURCE =
  /^\/data\/(?:currency|item)overview\?type=[A-Za-z]+(?:&league=[A-Za-z0-9%._~!*'()-]+)?$/;

export function isAllowedPoeNinjaResource(resource: string): boolean {
  return ALLOWED_RESOURCE.test(resource);
}

// Returns the full poe.ninja API URL for an allowed resource, or null when the
// resource is not on the allow-list (the worker then rejects the request).
export function poeNinjaApiUrl(resource: string): string | null {
  return isAllowedPoeNinjaResource(resource)
    ? `https://poe.ninja/api${resource}`
    : null;
}
