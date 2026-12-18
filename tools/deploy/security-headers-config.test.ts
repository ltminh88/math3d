import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  parseCsp,
  readSecurityHeaders,
  SECURITY_HEADERS_SOURCE,
  VERCEL_JSON_PATH,
} from './security-headers-config';

const EXPECTED_CSP: Record<string, string[]> = {
  'default-src': ["'self'"],
  'script-src': ["'self'"],
  'style-src': ["'self'"],
  'style-src-attr': ["'unsafe-inline'"],
  'img-src': ["'self'", 'data:'],
  'font-src': ["'self'"],
  'media-src': ["'self'", 'data:'],
  'connect-src': ["'self'"],
  'worker-src': ["'self'"],
  'manifest-src': ["'self'"],
  'object-src': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
  'frame-ancestors': ["'none'"],
};

const DENIED_FEATURES = [
  'accelerometer',
  'camera',
  'display-capture',
  'geolocation',
  'gyroscope',
  'magnetometer',
  'microphone',
  'midi',
  'payment',
  'usb',
];

describe('security headers in public/vercel.json', () => {
  const headers = readSecurityHeaders();

  it('applies to every path through the catch-all source', () => {
    const config = JSON.parse(readFileSync(VERCEL_JSON_PATH, 'utf8'));
    const sources = config.headers.map((rule: { source: string }) => rule.source);
    expect(sources).toContain(SECURITY_HEADERS_SOURCE);
  });

  it('sends a CSP with exactly the expected directives and sources', () => {
    const csp = parseCsp(headers['Content-Security-Policy'] ?? '');
    expect(Object.fromEntries(csp)).toEqual(EXPECTED_CSP);
  });

  it('lets pack audio play from data: URLs and nowhere outside', () => {
    const media = parseCsp(headers['Content-Security-Policy'] ?? '').get('media-src') ?? [];
    expect(media).toEqual(["'self'", 'data:']);
    expect(media.join(' ')).not.toMatch(/https?:|\*|blob:/);
  });

  it('allows no inline or eval script and no remote origin anywhere in the CSP', () => {
    const policy = headers['Content-Security-Policy'] ?? '';
    const script = parseCsp(policy).get('script-src') ?? [];
    expect(script).not.toContain("'unsafe-inline'");
    expect(script).not.toContain("'unsafe-eval'");
    expect(policy).not.toMatch(/https?:|\*/);
  });

  it('sends nosniff, a strict referrer policy, frame denial and an isolated opener', () => {
    expect(headers['X-Content-Type-Options']).toBe('nosniff');
    expect(headers['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['X-Frame-Options']).toBe('DENY');
    expect(headers['Cross-Origin-Opener-Policy']).toBe('same-origin');
  });

  it('denies device features the game never uses and keeps fullscreen and autoplay', () => {
    const features = new Map(
      (headers['Permissions-Policy'] ?? '').split(',').map((entry) => {
        const [name = '', allow = ''] = entry.trim().split('=');
        return [name, allow] as const;
      }),
    );
    for (const feature of DENIED_FEATURES) expect(features.get(feature), feature).toBe('()');
    expect(features.get('fullscreen')).toBe('(self)');
    expect(features.get('autoplay')).toBe('(self)');
  });

  it('keeps the cache headers and the SPA rewrite', () => {
    const config = JSON.parse(readFileSync(VERCEL_JSON_PATH, 'utf8'));
    const sources = config.headers.map((rule: { source: string }) => rule.source);
    expect(sources).toEqual(
      expect.arrayContaining(['/sw.js', '/manifest.webmanifest', '/assets/(.*)']),
    );
    expect(config.rewrites[0].destination).toBe('/index.html');
  });
});

describe('parseCsp', () => {
  it('splits directives, lower-cases names and ignores empty parts', () => {
    const csp = parseCsp("Default-Src 'self';  img-src 'self' data: ;;");
    expect(Object.fromEntries(csp)).toEqual({
      'default-src': ["'self'"],
      'img-src': ["'self'", 'data:'],
    });
  });

  it('returns an empty map for an empty header', () => {
    expect(parseCsp('').size).toBe(0);
  });
});
