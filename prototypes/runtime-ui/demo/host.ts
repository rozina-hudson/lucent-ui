// Stands in for a chat app: runs the built view in a sandboxed iframe with no
// network access and shows the messages it sends back.
import { AppBridge, PostMessageTransport } from '@modelcontextprotocol/ext-apps/app-bridge';
import html from '../dist/view.html?raw';
import { EXAMPLES } from './examples.js';

const CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:";

const frame = document.querySelector<HTMLIFrameElement>('#view')!;
const log = document.querySelector('#log')!;
const params = new URLSearchParams(location.search);
const active = params.get('example') ?? Object.keys(EXAMPLES)[0]!;

document.querySelector('#examples')!.append(
  ...Object.keys(EXAMPLES).map((name) => {
    const link = document.createElement('a');
    link.href = `?example=${name}`;
    link.textContent = name;
    return link;
  }),
);

const bridge = new AppBridge(
  null,
  { name: 'local-host', version: '0.0.1' },
  { message: { text: {} } },
  { hostContext: { theme: params.get('theme') === 'dark' ? 'dark' : 'light' } },
);
bridge.onmessage = async ({ content }) => {
  log.textContent = content.map((c) => (c.type === 'text' ? c.text : '')).join('');
  return {};
};
bridge.onsizechange = ({ height }) => {
  if (height) frame.style.height = `${height}px`;
};
bridge.oninitialized = () => {
  const spec = EXAMPLES[active]!;
  void bridge.sendToolInput({ arguments: { ...spec } });
  void bridge.sendToolResult({ content: [], structuredContent: { ...spec } });
};

await bridge.connect(new PostMessageTransport(frame.contentWindow!, frame.contentWindow!));
frame.srcdoc = html.replace('<head>', `<head><meta http-equiv="Content-Security-Policy" content="${CSP}">`);
