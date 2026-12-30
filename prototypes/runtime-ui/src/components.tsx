import { createComponentImplementation } from '@a2ui/react';
import type { ReactNode } from 'react';
import { Alert, Badge, BarChart, Button, Card, DataTable, Input, Row, Select, Stack, Text, Toggle } from 'lucent-ui';
import { CATALOG } from './catalog.js';

type Props = Record<string, any>;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
/** Bound data can be anything at runtime, so never trust its shape. */
const records = (value: unknown) => (Array.isArray(value) ? value.filter(isRecord) : []);

/** Drops the setters and validation fields the A2UI binder adds, which are not Lucent props. */
function lucentProps(name: string, props: Props) {
  const derived = CATALOG.find((c) => c.name === name)!.props.filter((p) => p.source === 'manifest');
  return Object.fromEntries(
    derived.filter((p) => props[p.name] !== undefined).map((p) => [p.name, props[p.name]]),
  );
}

const RENDER: Record<string, (props: Props, own: Props, children: ReactNode) => ReactNode> = {
  Stack: (_, own, children) => <Stack {...own}>{children}</Stack>,
  Row: (_, own, children) => <Row {...own}>{children}</Row>,
  Card: (_, own, children) => <Card {...own}>{children}</Card>,
  Text: (p, own) => <Text {...own}>{p.text}</Text>,
  // Wrapped because a badge placed directly in a Stack stretches to full width.
  Badge: (p, own) => (
    <div>
      <Badge {...own}>{p.text}</Badge>
    </div>
  ),
  Alert: (p, own) => <Alert {...own}>{p.text}</Alert>,
  Button: (p, own) => (
    <Button {...own} onClick={() => p.action()}>
      {p.text}
    </Button>
  ),
  Input: (p, own) => (
    <Input {...own} value={p.value ?? ''} onChange={(e) => p.setValue?.(e.target.value)} />
  ),
  Select: (p, own) => (
    <Select {...own} options={p.options} value={p.value ?? ''} onChange={(e) => p.setValue?.(e.target.value)} />
  ),
  Toggle: (p, own) => (
    <Toggle {...own} checked={p.checked ?? false} onChange={(e) => p.setChecked?.(e.target.checked)} />
  ),
  DataTable: (p, own) => <DataTable {...own} columns={p.columns} rows={records(p.rows)} />,
  BarChart: (p, own) => (
    <BarChart
      {...own}
      data={records(p.data).map((d) => ({ label: String(d.label), value: Number(d.value) || 0 }))}
    />
  ),
};

export const COMPONENTS = CATALOG.map(({ name, schema }) =>
  createComponentImplementation({ name, schema }, ({ props, buildChild }) => {
    const p = props as Props;
    const children = (p.children as unknown[] | undefined)?.map((child) =>
      typeof child === 'string'
        ? buildChild(child)
        : buildChild((child as { id: string }).id, (child as { basePath?: string }).basePath),
    );
    return <>{RENDER[name]!(p, lucentProps(name, p), children)}</>;
  }),
);
