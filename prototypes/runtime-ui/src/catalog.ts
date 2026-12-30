import { CommonSchemas } from '@a2ui/web_core/v1_0';
import { z } from 'zod3';
import { ALL_MANIFESTS } from '../../../server/registry.js';

/**
 * The components an agent may use, as an A2UI 1.0 catalog.
 *
 * `derive` lists props whose schema comes straight from the Lucent manifest.
 * `custom` covers props that need a different shape at runtime: child ids in
 * place of ReactNode, named actions in place of callbacks, plain data in place
 * of render functions.
 */

export const CATALOG_ID = 'https://lucentui.ai/a2ui/catalogs/prototype-1';

interface CustomProp {
  schema: z.ZodTypeAny;
  /** Shown to the model. */
  type: string;
  description: string;
}

const children: CustomProp = {
  schema: CommonSchemas.ChildList,
  type: 'ids',
  description: 'Ids of the child components, in order.',
};
const text = (description: string): CustomProp => ({
  schema: CommonSchemas.DynamicString,
  type: 'string',
  description,
});

const fieldValue = text('Bind with {"@path": "/field"} so the entered value is stored and can be sent by an action.');

const SPEC: Record<string, { derive: string[]; custom?: Record<string, CustomProp> }> = {
  Stack: { derive: ['gap', 'align', 'justify'], custom: { children } },
  Row: { derive: ['gap', 'align', 'justify', 'wrap'], custom: { children } },
  Card: { derive: ['variant', 'padding', 'status'], custom: { children } },
  Text: {
    derive: ['as', 'size', 'weight', 'color', 'align'],
    custom: { text: text('The text to show.') },
  },
  Badge: { derive: ['variant', 'size', 'dot'], custom: { text: text('One to three words.') } },
  Alert: { derive: ['variant', 'title'], custom: { text: text('The message.') } },
  Button: {
    derive: ['variant', 'size', 'disabled', 'fullWidth'],
    custom: {
      text: text('The button label.'),
      action: {
        schema: CommonSchemas.Action,
        type: 'action',
        description: 'Sent back to you when clicked.',
      },
    },
  },
  Input: {
    derive: ['label', 'type', 'placeholder', 'helperText', 'disabled'],
    custom: { value: fieldValue },
  },
  Select: {
    derive: ['label', 'placeholder', 'helperText', 'disabled'],
    custom: {
      value: fieldValue,
      options: {
        schema: z.array(z.object({ value: z.string(), label: z.string() }).strict()).min(1),
        type: '{value, label}[]',
        description: 'The choices.',
      },
    },
  },
  Toggle: {
    derive: ['label', 'helperText', 'disabled'],
    custom: {
      checked: {
        schema: CommonSchemas.DynamicBoolean,
        type: 'boolean',
        description: 'Bind with {"@path": "/field"} so the choice is stored.',
      },
    },
  },
  DataTable: {
    derive: ['pageSize'],
    custom: {
      columns: {
        schema: z
          .array(
            z
              .object({
                key: z.string(),
                header: z.string(),
                sortable: z.boolean().optional(),
                filterable: z.boolean().optional(),
                align: z.enum(['left', 'center', 'right']).optional(),
              })
              .strict(),
          )
          .min(1),
        type: '{key, header, sortable?, filterable?, align?}[]',
        description: 'Columns, where key is a field of each row. align is left, center or right.',
      },
      rows: {
        schema: CommonSchemas.DynamicValue,
        type: 'object[]',
        description: 'Row objects with plain values, or a binding to an array of them.',
      },
    },
  },
  BarChart: {
    derive: ['height', 'color', 'showValues', 'ariaLabel'],
    custom: {
      data: {
        schema: CommonSchemas.DynamicValue,
        type: '{label, value}[]',
        description: 'Bars, or a binding to an array of them. value is a number.',
      },
    },
  },
};

export interface CatalogProp {
  name: string;
  type: string;
  required: boolean;
  description: string;
  source: 'manifest' | 'custom';
}

export interface CatalogEntry {
  name: string;
  description: string;
  props: CatalogProp[];
  schema: z.AnyZodObject;
}

function deriveSchema(component: string, prop: { name: string; tsType?: string; enumValues?: readonly string[] }) {
  if (prop.enumValues) return z.enum(prop.enumValues as [string, ...string[]]);
  // `string & {}`-style unions such as "accent" | string print as plain string.
  switch (prop.tsType) {
    case 'string':
      return CommonSchemas.DynamicString;
    case 'number':
      return CommonSchemas.DynamicNumber;
    case 'boolean':
      return CommonSchemas.DynamicBoolean;
  }
  throw new Error(`${component}.${prop.name}: no runtime schema for type "${prop.tsType}"; add it to "custom"`);
}

export const CATALOG: CatalogEntry[] = Object.entries(SPEC).map(([name, spec]) => {
  const manifest = ALL_MANIFESTS.find((m) => m.name === name);
  if (!manifest) throw new Error(`No Lucent manifest named "${name}"`);

  const shape: z.ZodRawShape = {};
  const props: CatalogProp[] = [];

  for (const [propName, custom] of Object.entries(spec.custom ?? {})) {
    shape[propName] = custom.schema;
    props.push({
      name: propName,
      type: custom.type,
      required: !custom.schema.isOptional(),
      description: custom.description,
      source: 'custom',
    });
  }
  for (const propName of spec.derive) {
    const prop = manifest.props.find((p) => p.name === propName);
    if (!prop) throw new Error(`${name} has no prop "${propName}"`);
    const schema = deriveSchema(name, prop);
    shape[propName] = prop.required ? schema : schema.optional();
    props.push({
      name: propName,
      type: prop.enumValues?.join('|') ?? prop.tsType!,
      required: prop.required,
      description: prop.description,
      source: 'manifest',
    });
  }

  return { name, description: manifest.description, props, schema: z.object(shape).strict() };
});

/** What the model reads. Generated, so it can't disagree with validation. */
export function describeCatalog(): string {
  return CATALOG.map(({ name, description, props }) => {
    const lines = props.map(
      (p) => `  - ${p.name}${p.required ? ' (required)' : ''}: ${p.type}. ${p.description}`,
    );
    return `${name}: ${description}\n${lines.join('\n')}`;
  }).join('\n\n');
}
