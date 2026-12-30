import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { ComponentManifest } from '../src/manifest/types.js';
import { ALL_MANIFESTS } from './registry.js';
import { SOURCE_MANIFESTS } from './manifests.js';
import { GENERATED_FILE, readComponentApi, renderGeneratedFile } from '../scripts/component-api.mjs';

const files = import.meta.glob<{ COMPONENT_MANIFEST: ComponentManifest }>(
  '../src/components/**/*.manifest.ts',
  { eager: true },
);

describe('MCP registry', () => {
  test('serves every component manifest, once', () => {
    const onDisk = Object.values(files).map((m) => m.COMPONENT_MANIFEST.id).sort();
    expect(ALL_MANIFESTS.map((m) => m.id).sort()).toEqual(onDisk);
    expect(new Set(onDisk).size).toBe(onDisk.length);
  });

  test('documents exactly the props the components accept', { timeout: 60_000 }, () => {
    const { props, problems } = readComponentApi(SOURCE_MANIFESTS);
    expect(problems).toEqual([]);
    expect(
      readFileSync(GENERATED_FILE, 'utf8') === renderGeneratedFile(props),
      'component props changed: run `pnpm generate:props` and commit the result',
    ).toBe(true);
  });

  test('takes facts from the source and prose from the manifest', () => {
    const checkbox = ALL_MANIFESTS.find((m) => m.id === 'checkbox')!;
    const onChange = checkbox.props.find((p) => p.name === 'onChange')!;
    expect(onChange.tsType).toContain('ChangeEvent');
    expect(onChange.description).not.toBe('');
  });
});
