import path from 'node:path';
import ts from 'typescript';
import { expect, test } from 'vitest';
import type { ComponentManifest, CompositionPattern } from '../src/manifest/types.js';
import { ROOT, loadCompilerOptions } from './component-api.mjs';

// Assistants copy these snippets verbatim, so they have to compile.

const manifests = import.meta.glob<{ COMPONENT_MANIFEST: ComponentManifest }>('../src/components/**/*.manifest.ts', { eager: true });
const patterns = import.meta.glob<{ PATTERN: CompositionPattern }>('../src/manifest/patterns/*.pattern.ts', { eager: true });

const snippets = [
  ...Object.values(manifests).flatMap(({ COMPONENT_MANIFEST: m }) =>
    m.usageExamples.map((e) => ({ label: `${m.name}: ${e.title}`, code: e.code })),
  ),
  ...Object.values(patterns).flatMap(({ PATTERN: p }) => [
    { label: `${p.name} pattern`, code: p.code },
    ...(p.variants ?? []).map((v) => ({ label: `${p.name} pattern: ${v.title}`, code: v.code })),
  ]),
];

const HOOKS = ['useState', 'useEffect', 'useRef', 'useMemo', 'useCallback'];
const UNDECLARED = new Set([2304, 2552, 18004]); // cannot find name …
const IGNORED = new Set([
  2307, // third-party module, e.g. react-router-dom
  2451, // snippet redeclares a name we import for it
]);

const parsed = new Map<string, ts.SourceFile | undefined>(); // shared between passes

function compile(sources: Map<string, string>, options: ts.CompilerOptions) {
  const host = ts.createCompilerHost(options);
  const { getSourceFile, fileExists, readFile } = host;
  host.fileExists = (f) => sources.has(f) || fileExists(f);
  host.readFile = (f) => sources.get(f) ?? readFile(f);
  host.getSourceFile = (f, ...rest) =>
    sources.has(f)
      ? ts.createSourceFile(f, sources.get(f)!, ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX)
      : (parsed.has(f) ? parsed : parsed.set(f, getSourceFile(f, ...rest))).get(f);
  const program = ts.createProgram([...sources.keys()], options, host);
  return [...sources.keys()].map((f) => {
    const file = program.getSourceFile(f)!;
    return [...program.getSyntacticDiagnostics(file), ...program.getSemanticDiagnostics(file)];
  });
}

test('every usage example and pattern compiles', { timeout: 120_000 }, () => {
  // Typical consumer settings, not this repo's stricter ones.
  const options: ts.CompilerOptions = {
    ...loadCompilerOptions(),
    exactOptionalPropertyTypes: false,
    noUncheckedIndexedAccess: false,
    noImplicitAny: false,
  };

  const entry = path.join(ROOT, 'src/index.ts');
  const program = ts.createProgram([entry], options);
  const checker = program.getTypeChecker();
  const library = checker
    .getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(entry)!)!)
    .map((s) => s.name);

  const build = (code: string, i: number, declared: string[]) => {
    const own = (name: string) => new RegExp(`(import[^;]*|const |function )\\b${name}\\b`).test(code);
    const pick = (names: string[]) => names.filter((n) => !own(n)).join(', ');
    const imports = (code.match(/^\s*import .*$/gm) ?? []).join('\n').replaceAll("'lucent-ui'", "'./index.js'");
    const body = code.replace(/^\s*import .*$/gm, '').trim();
    const isJsx = body.startsWith('<') || body.startsWith('{/*');
    return [
      path.join(ROOT, `src/__example_${i}.tsx`),
      [
        "import * as React from 'react';",
        `import { ${pick(HOOKS)} } from 'react';`,
        `import { ${pick(library)} } from './index.js';`,
        imports,
        ...declared.map((n) => `declare const ${n}: any;`),
        isJsx ? `export const example = <>${body.replace(/;$/, '')}</>;` : body,
      ].join('\n'),
    ] as const;
  };

  // First pass finds the app-specific names a snippet leaves out (`users`,
  // `handleSave`); the second declares them as `any` and checks the rest.
  const first = compile(new Map(snippets.map((s, i) => build(s.code, i, []))), options);
  const declared = first.map((diagnostics) => [
    ...new Set(
      diagnostics
        .filter((d) => UNDECLARED.has(d.code))
        .map((d) => d.file!.text.slice(d.start!, d.start! + d.length!)),
    ),
  ]);
  const second = compile(new Map(snippets.map((s, i) => build(s.code, i, declared[i]!))), options);

  const failures = second.flatMap((diagnostics, i) =>
    diagnostics
      .filter((d) => !IGNORED.has(d.code))
      .map((d) => `${snippets[i]!.label}: ${ts.flattenDiagnosticMessageText(d.messageText, ' ')}`),
  );
  expect(failures).toEqual([]);
});
