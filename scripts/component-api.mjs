// Reads the real component API out of the TypeScript sources, so manifests
// never have to be trusted for facts the compiler already knows.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ts = createRequire(import.meta.url)('typescript');

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const GENERATED_FILE = path.join(ROOT, 'src/manifest/generated/component-props.ts');

/** Manifests whose name is not itself the exported component. */
const EXPORT_NAME = { Toast: 'ToastProvider' };

export function loadCompilerOptions() {
  const config = ts.readConfigFile(path.join(ROOT, 'tsconfig.json'), ts.sys.readFile).config;
  return ts.parseJsonConfigFileContent(config, ts.sys, ROOT).options;
}

/**
 * Compares manifests with the source and extracts the facts the server serves.
 *
 * Dotted prop names document related API: `Table.Head` (a static on the
 * component), `MenuItem.onSelect` (another component's prop) or
 * `ToastOptions.title` (a field of an exported type).
 */
export function readComponentApi(manifests) {
  const entry = path.join(ROOT, 'src/index.ts');
  const program = ts.createProgram([entry], loadCompilerOptions());
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(entry);
  const resolve = (s) => (s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s);
  const exported = new Map(
    checker.getExportsOfModule(checker.getSymbolAtLocation(source)).map((s) => [s.name, resolve(s)]),
  );

  const valueType = (symbol) => checker.getTypeOfSymbolAtLocation(symbol, source);

  /** Prop name → { symbols, required, own } for a component or object type. */
  const membersOf = (exportName) => {
    const symbol = exported.get(exportName);
    if (!symbol) return null;
    let type;
    if (symbol.flags & ts.SymbolFlags.Value) {
      const param = valueType(symbol).getCallSignatures()[0]?.parameters[0];
      type = param && valueType(param);
    } else {
      type = checker.getDeclaredTypeOfSymbol(symbol);
    }
    if (!type) return new Map();

    const variants = type.isUnion() ? type.types : [type];
    const members = new Map();
    for (const variant of variants) {
      for (const prop of checker.getPropertiesOfType(variant)) {
        const member = members.get(prop.name) ?? { symbols: [], own: false };
        member.symbols.push(prop);
        member.own ||= (prop.declarations ?? []).some((d) =>
          d.getSourceFile().fileName.startsWith(path.join(ROOT, 'src') + '/'),
        );
        members.set(prop.name, member);
      }
    }
    for (const member of members.values()) {
      member.required =
        member.symbols.length === variants.length &&
        member.symbols.every((s) => !(s.flags & ts.SymbolFlags.Optional));
    }
    return members;
  };

  const describe = (name, member) => {
    const types = member.symbols.map((s) => checker.getNonNullableType(valueType(s)));
    const parts = types.flatMap((t) => (t.isUnion() ? t.types : [t]));
    const isEnum = parts.every((t) => t.isStringLiteral());
    const text = (t) => checker.typeToString(t, undefined, ts.TypeFormatFlags.NoTruncation);
    return {
      name,
      required: member.required,
      ...(isEnum
        ? { enumValues: [...new Set(parts.map((t) => t.value))] }
        : { tsType: [...new Set(types.map(text))].join(' | ') }),
    };
  };

  const props = {};
  const problems = [];

  for (const manifest of manifests) {
    const exportName = EXPORT_NAME[manifest.name] ?? manifest.name;
    const members = membersOf(exportName);
    if (!members) {
      problems.push(`${manifest.name}: "${exportName}" is not exported from src/index.ts`);
      continue;
    }

    const documented = new Set(manifest.props.map((p) => p.name));
    for (const [name, member] of members) {
      if (member.own && !documented.has(name)) {
        problems.push(`${manifest.name}: prop "${name}" is not documented in the manifest`);
      }
    }

    props[manifest.id] = manifest.props.flatMap(({ name }) => {
      const [owner, field] = name.split('.');
      const isStatic =
        field && owner === exportName && valueType(exported.get(owner)).getProperty(field);
      if (isStatic) return [{ name, required: false }];

      const member = field ? membersOf(owner)?.get(field) : members.get(name);
      if (!member) {
        problems.push(`${manifest.name}: documented prop "${name}" does not exist`);
        return [];
      }
      return [describe(name, member)];
    });
  }

  // Companions such as RadioGroup or MenuItem have no manifest of their own, so
  // their props must be documented on a related one.
  const covered = new Set(
    manifests.flatMap((m) => [
      EXPORT_NAME[m.name] ?? m.name,
      ...m.props.filter((p) => p.name.includes('.')).map((p) => p.name.split('.')[0]),
    ]),
  );
  for (const [name, symbol] of exported) {
    const file = symbol.declarations?.[0]?.getSourceFile().fileName ?? '';
    const isComponent =
      /^[A-Z][a-z]/.test(name) &&
      symbol.flags & ts.SymbolFlags.Value &&
      file.startsWith(path.join(ROOT, 'src/components') + '/') &&
      valueType(symbol).getCallSignatures().length > 0;
    if (isComponent && !covered.has(name)) {
      problems.push(`${name}: exported component is not documented in any manifest`);
    }
  }

  return { props, problems };
}

export function renderGeneratedFile(props) {
  return `// Generated by \`pnpm generate:props\` from the component types. Do not edit.
import type { PropDescriptor } from '../types.js';

export type PropFacts = Pick<PropDescriptor, 'name' | 'required' | 'tsType' | 'enumValues'>;

export const COMPONENT_PROPS: Record<string, readonly PropFacts[]> = ${JSON.stringify(props, null, 2)};
`;
}
