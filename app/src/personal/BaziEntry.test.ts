// BaZi in the ordinary calendar must not be able to keep birth details.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';

it('keeps storage, export and the other chart methods out of the BaZi entry', () => {
  const source = readFileSync(resolve(__dirname, 'BaziEntry.tsx'), 'utf8');
  const imports = [...source.matchAll(/^import\s+(?!type)[^;]*?'([^']+)';/gm)].map((match) => match[1]!);
  expect(imports.length).toBeGreaterThan(5);
  expect(imports.filter((path) => /vault|history|report|pair|ziwei|order|repository/i.test(path))).toEqual(
    [],
  );
  expect(source).not.toMatch(/indexedDB|localStorage|sessionStorage/);
});
