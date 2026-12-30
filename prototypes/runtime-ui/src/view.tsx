import { A2uiSurface } from '@a2ui/react';
import { useApp } from '@modelcontextprotocol/ext-apps/react';
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { LucentProvider, Text } from 'lucent-ui';
import { COMPONENTS } from './components.js';
import { SURFACE_ID, createProcessor, toMessage, type UiSpec } from './protocol.js';

function View() {
  const [spec, setSpec] = useState<UiSpec>();
  const [failure, setFailure] = useState<string>();
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  const { app, error } = useApp({
    appInfo: { name: 'lucent-runtime-ui', version: '0.0.1' },
    capabilities: {},
    onAppCreated: (created) => {
      created.ontoolresult = (result) => {
        if (result.isError) setFailure('The assistant sent an invalid screen and can try again.');
        else setSpec(result.structuredContent as unknown as UiSpec);
      };
      created.onhostcontextchanged = (context) => context.theme && setTheme(context.theme);
    },
  });

  useEffect(() => {
    const hostTheme = app?.getHostContext()?.theme;
    if (hostTheme) setTheme(hostTheme);
  }, [app]);

  const [processor] = useState(() => createProcessor(COMPONENTS));
  const [surface, setSurface] = useState<ReturnType<typeof processor.model.getSurface>>();

  useEffect(() => {
    if (!spec || !app) return;
    if (processor.model.getSurface(SURFACE_ID)) {
      processor.processMessages([{ version: '1.0', deleteSurface: { surfaceId: SURFACE_ID } }]);
    }
    processor.processMessages([toMessage(spec) as never]);
    const created = processor.model.getSurface(SURFACE_ID)!;
    setSurface(created);

    const subscription = created.onAction.subscribe(async ({ name, context }) => {
      const text = `I clicked "${name}" in the interface. Values: ${JSON.stringify(context)}`;
      const sent = await app.sendMessage({ role: 'user', content: [{ type: 'text', text }] });
      if (sent.isError) setFailure('The app you are using did not accept this action.');
    });
    return () => subscription.unsubscribe();
  }, [spec, app, processor]);

  const notice = error?.message ?? failure;
  return (
    <LucentProvider theme={theme}>
      <div style={{ padding: 'var(--lucent-space-4)', background: 'var(--lucent-bg-base)' }}>
        {notice && (
          <Text size="sm" color="danger">
            {notice}
          </Text>
        )}
        {surface && <A2uiSurface surface={surface} />}
      </div>
    </LucentProvider>
  );
}

createRoot(document.getElementById('root')!).render(<View />);
