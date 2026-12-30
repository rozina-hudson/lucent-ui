import type { UiSpec } from '../src/protocol.js';

/** First attempts, unedited, by an agent that saw only the tool description. */
const agentWritten = Object.fromEntries(
  Object.entries(import.meta.glob<UiSpec>('./agent-written/*.json', { eager: true, import: 'default' })).map(
    ([file, spec]) => [file.replace(/^.*\/|\.json$/g, ''), spec],
  ),
);

export const EXAMPLES: Record<string, UiSpec> = {

  refund: {
    components: [
      { id: 'root', component: 'Card', children: ['body'] },
      { id: 'body', component: 'Stack', gap: '4', children: ['head', 'why', 'amount', 'reason', 'notify', 'actions'] },
      { id: 'head', component: 'Row', justify: 'between', align: 'center', children: ['title', 'state'] },
      { id: 'title', component: 'Text', as: 'h2', size: 'lg', weight: 'semibold', text: 'Refund order #1042' },
      { id: 'state', component: 'Badge', variant: 'warning', dot: true, text: 'Needs approval' },
      { id: 'why', component: 'Alert', variant: 'info', text: 'The package arrived damaged. Photos match the claim.' },
      { id: 'amount', component: 'Input', label: 'Amount', type: 'number', value: { '@path': '/amount' } },
      {
        id: 'reason', component: 'Select', label: 'Reason', value: { '@path': '/reason' },
        options: [{ value: 'damaged', label: 'Damaged' }, { value: 'late', label: 'Arrived late' }],
      },
      { id: 'notify', component: 'Toggle', label: 'Email the customer', checked: { '@path': '/notify' } },
      { id: 'actions', component: 'Row', gap: '2', children: ['approve', 'reject'] },
      {
        id: 'approve', component: 'Button', text: 'Approve refund',
        action: {
          event: {
            name: 'approve_refund',
            context: { order: '1042', amount: { '@path': '/amount' }, reason: { '@path': '/reason' }, notify: { '@path': '/notify' } },
          },
        },
      },
      {
        id: 'reject', component: 'Button', variant: 'ghost', text: 'Reject',
        action: { event: { name: 'reject_refund', context: { order: '1042' } } },
      },
    ],
    data: { amount: '48.00', reason: 'damaged', notify: true },
  },
  sales: {
    components: [
      { id: 'root', component: 'Stack', gap: '4', children: ['title', 'chart', 'table'] },
      { id: 'title', component: 'Text', as: 'h2', size: 'lg', weight: 'semibold', text: 'Sales by region' },
      { id: 'chart', component: 'BarChart', data: { '@path': '/totals' }, showValues: true, ariaLabel: 'North leads with 82, then West with 64.' },
      {
        id: 'table', component: 'DataTable', rows: { '@path': '/deals' }, pageSize: 5,
        columns: [
          { key: 'account', header: 'Account', sortable: true },
          { key: 'region', header: 'Region', filterable: true },
          { key: 'value', header: 'Value', sortable: true, align: 'right' },
        ],
      },
    ],
    data: {
      totals: [{ label: 'North', value: 82 }, { label: 'South', value: 41 }, { label: 'West', value: 64 }],
      deals: [
        { account: 'Acme', region: 'North', value: 52 },
        { account: 'Globex', region: 'West', value: 64 },
        { account: 'Initech', region: 'South', value: 41 },
        { account: 'Umbrella', region: 'North', value: 30 },
      ],
    },
  },
  ...agentWritten,
};
