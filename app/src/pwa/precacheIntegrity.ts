export type Entry = string | { url: string; integrity?: string };
type Lookup = (url: string) => Promise<Response | undefined>;
type Restore = (url: string, integrity: string) => Promise<void>;

export async function matchesIntegrity(response: Response, integrity: string) {
  if (response.status !== 200 || response.redirected || !/^sha384-[A-Za-z0-9+/]{64}$/.test(integrity))
    return false;
  const bytes = await response.arrayBuffer();
  if (!bytes.byteLength) return false;
  const digest = await crypto.subtle.digest('SHA-384', bytes);
  return 'sha384-' + btoa(String.fromCharCode(...new Uint8Array(digest))) === integrity;
}

// Keep the two entry points separate so unused build policies can be removed.
export function verifyPrecache(entries: readonly Entry[], build: string, read: Lookup) {
  const runtime = entries.filter((entry) => {
    const url = typeof entry === 'string' ? entry : entry.url;
    return url === 'index.html' || /\.(js|css|wasm)$/.test(url);
  });
  return verify(runtime, build, read, 'rehearsal', 'pair-build');
}

export function verifyMobilePrecache(
  entries: readonly Entry[],
  build: string,
  read: Lookup,
  restore?: Restore,
) {
  return verify(entries, build, read, 'mobile', 'chart-build', restore);
}

// Workbox uses SRI during installation, but a cache hit skips that fetch.
// Only a second read of an actual stored response can confirm a repair.
async function verify(
  entries: readonly Entry[],
  build: string,
  read: Lookup,
  variant: string,
  key: string,
  restore?: Restore,
) {
  let index = false;
  for (const entry of entries) {
    const url = typeof entry === 'string' ? entry : entry.url;
    const integrity = typeof entry === 'string' ? undefined : entry.integrity;
    if (!integrity || !/^sha384-[A-Za-z0-9+/]{64}$/.test(integrity))
      throw new Error('Missing ' + variant + ' integrity for ' + url);
    const check = async () => {
      const response = await read(url);
      const html = url === 'index.html' && response?.clone();
      if (!response || !(await matchesIntegrity(response, integrity))) return false;
      if (html) {
        const tags = (await html.text()).match(/<meta\s+name="(?:chart|pair)-build"[^>]*>/gi);
        if (!build || tags?.length !== 1 || tags[0] !== `<meta name="${key}" content="${build}">`)
          throw new Error('Page build identity mismatch');
        index = true;
      }
      return true;
    };
    let valid = restore ? await check().catch(() => false) : await check();
    if (!valid && restore) {
      await restore(url, integrity);
      valid = await check();
    }
    if (!valid) throw new Error('Invalid ' + variant + ' cache entry ' + url);
  }
  if (!index) throw new Error('Missing ' + variant + ' index');
}
