import type { ComponentManifest } from '../src/manifest/types.js';
import { COMPONENT_PROPS } from '../src/manifest/generated/component-props.js';
import { SOURCE_MANIFESTS } from './manifests.js';

/**
 * Manifests as served over MCP: prose comes from the hand-written manifest,
 * while required flags, enum values and types come from the component source.
 */
export const ALL_MANIFESTS: readonly ComponentManifest[] = SOURCE_MANIFESTS.map((manifest) => {
  const facts = new Map((COMPONENT_PROPS[manifest.id] ?? []).map((p) => [p.name, p]));
  return {
    ...manifest,
    props: manifest.props.flatMap((prop) => {
      const fact = facts.get(prop.name);
      if (!fact) return []; // not in the source, so an assistant must never see it
      return [{ ...prop, ...fact, ...(fact.enumValues && { type: 'enum' }) }];
    }),
  };
});
