// A second preview server over the built `dist/` that sends the deploy's security headers (read
// from public/vercel.json, the same file Vercel applies), plus a collector for every CSP
// violation a page reports: `securitypolicyviolation` events and CSP/Permissions-Policy console
// messages, kept across reloads.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';
import { type PreviewServer, preview } from 'vite';
import { readSecurityHeaders } from '../../tools/deploy/security-headers-config';

declare global {
  interface Window {
    __cspViolation?: (report: string) => Promise<void>;
  }
}

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const OUT_DIR = process.env.CSP_E2E_DIST ?? 'dist';

export interface HeaderedPreview {
  readonly origin: string;
  close(): Promise<void>;
}

export async function startHeaderedPreview(): Promise<HeaderedPreview> {
  if (!existsSync(`${ROOT}/${OUT_DIR}/index.html`))
    throw new Error(`no build at ${OUT_DIR}/ (the e2e webServer builds it)`);
  const server: PreviewServer = await preview({
    configFile: false,
    root: ROOT,
    logLevel: 'silent',
    build: { outDir: OUT_DIR },
    preview: { host: 'localhost', port: 0, headers: readSecurityHeaders() },
  });
  const address = server.httpServer.address();
  if (!address || typeof address === 'string') throw new Error('preview server has no port');
  return {
    origin: `http://localhost:${address.port}`,
    close: () => server.close(),
  };
}

const POLICY_MESSAGE = /Content.Security.Policy|Permissions.Policy|Refused to/i;

/** Starts collecting violations on this page; the returned list fills as they happen. */
export async function watchCspViolations(page: Page): Promise<string[]> {
  const found: string[] = [];
  await page.exposeBinding('__cspViolation', (_source, report: string) => {
    found.push(report);
  });
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (e) => {
      void window.__cspViolation?.(
        `${e.effectiveDirective} blocked ${e.blockedURI || '(inline)'} at ${e.sourceFile}:${e.lineNumber} ${e.sample}`,
      );
    });
  });
  page.on('console', (message) => {
    if (POLICY_MESSAGE.test(message.text())) found.push(`console: ${message.text()}`);
  });
  return found;
}
