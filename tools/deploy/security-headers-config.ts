// Reads the security headers that the Vercel deploy sends on every path. `public/vercel.json` is
// the single source: the build copies it into the deploy folder, the unit test checks it, and the
// e2e preview server sends exactly these headers.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const VERCEL_JSON_PATH = fileURLToPath(new URL('../../public/vercel.json', import.meta.url));
export const SECURITY_HEADERS_SOURCE = '/(.*)';

interface VercelHeaderRule {
  readonly source: string;
  readonly headers: readonly { readonly key: string; readonly value: string }[];
}

interface VercelConfig {
  readonly headers?: readonly VercelHeaderRule[];
}

/** The headers of the catch-all rule, keyed by header name. */
export function readSecurityHeaders(path: string = VERCEL_JSON_PATH): Record<string, string> {
  const config = JSON.parse(readFileSync(path, 'utf8')) as VercelConfig;
  const rule = config.headers?.find((r) => r.source === SECURITY_HEADERS_SOURCE);
  return Object.fromEntries((rule?.headers ?? []).map((h) => [h.key, h.value]));
}

/** Splits a CSP header into directive name -> source list. */
export function parseCsp(policy: string): Map<string, string[]> {
  const directives = new Map<string, string[]>();
  for (const part of policy.split(';')) {
    const [name, ...sources] = part.trim().split(/\s+/);
    if (name) directives.set(name.toLowerCase(), sources);
  }
  return directives;
}
