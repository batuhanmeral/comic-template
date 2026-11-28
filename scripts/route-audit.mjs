import assert from 'node:assert/strict';

export function assertAsciiRoute(path) {
  const pathname = new URL(path, 'https://example.com').pathname;
  const decoded = decodeURIComponent(pathname);
  assert.equal(Buffer.byteLength(decoded), decoded.length, `Non-ASCII route: ${path}`);
}
