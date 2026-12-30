import { Catalog, MessageProcessor, STRICT_VALIDATION, type ComponentApi } from '@a2ui/web_core';
import { CATALOG, CATALOG_ID } from './catalog.js';

export interface UiSpec {
  /** Flat A2UI component list. One component must have the id "root". */
  components: Record<string, unknown>[];
  /** Initial data model that `{"@path": ...}` bindings read and write. */
  data?: Record<string, unknown>;
}

export const SURFACE_ID = 'lucent';

/**
 * A2UI ids must be Unicode identifiers, so "chart-card" is invalid, yet models
 * write ids like that constantly. Rewrites ids and the references to them.
 */
function normalizeIds(components: UiSpec['components']): UiSpec['components'] {
  const fix = (id: unknown) => (typeof id === 'string' ? id.replace(/[^\p{ID_Continue}]/gu, '_') : id);
  return components.map((component) => {
    const { children } = component;
    return {
      ...component,
      id: fix(component.id),
      ...(Array.isArray(children) && { children: children.map(fix) }),
      ...(children instanceof Object &&
        'componentId' in children && { children: { ...children, componentId: fix(children.componentId) } }),
    };
  });
}

/** Wraps a spec in the single A2UI 1.0 message that creates the whole screen. */
export function toMessage({ components, data }: UiSpec) {
  return {
    version: '1.0' as const,
    createSurface: {
      surfaceId: SURFACE_ID,
      catalogId: CATALOG_ID,
      components: normalizeIds(components),
      dataModel: data ?? {},
    },
  };
}

export function createProcessor<T extends ComponentApi>(components: T[]): MessageProcessor<T> {
  return new MessageProcessor<T>([new Catalog<T, never>(CATALOG_ID, '1.0', components)], undefined, {
    validationConfig: STRICT_VALIDATION,
  });
}

/** Returns what is wrong with a spec, in words the model can act on. */
export function validateSpec(spec: UiSpec): string[] {
  const problems: string[] = [];

  for (const { id, component, ...rest } of normalizeIds(spec.components)) {
    const entry = CATALOG.find((c) => c.name === component);
    if (!entry) {
      const names = CATALOG.map((c) => c.name).join(', ');
      problems.push(`"${id}": there is no component "${component}". Use one of: ${names}.`);
      continue;
    }
    // Names starting with "@" belong to the protocol, which checks them itself.
    const props = Object.fromEntries(Object.entries(rest).filter(([key]) => !key.startsWith('@')));
    for (const issue of entry.schema.safeParse(props).error?.issues ?? []) {
      const [name, ...path] = issue.path;
      const prop = entry.props.find((p) => p.name === name);
      const detail =
        issue.code === 'invalid_union' && prop
          ? `${name in props ? 'expected' : 'required,'} ${prop.type}`
          : issue.message;
      problems.push(`"${id}" (${component})${name ? `, ${[name, ...path].join('.')}` : ''}: ${detail}`);
    }
  }
  if (!spec.components.some((c) => c.id === 'root')) {
    problems.push('One component must have the id "root".');
  }
  if (problems.length > 0) return problems;

  try {
    createProcessor(CATALOG).processMessages([toMessage(spec) as never]);
  } catch (error) {
    problems.push(error instanceof Error ? error.message : String(error));
  }
  return problems;
}
