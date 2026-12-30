import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { runnerImport } from 'vite';
import { GENERATED_FILE, ROOT, readComponentApi, renderGeneratedFile } from './component-api.mjs';

const { module } = await runnerImport(path.join(ROOT, 'server/manifests.ts'), {
  root: ROOT,
  configFile: false,
  logLevel: 'error',
});

const { props, problems } = readComponentApi(module.SOURCE_MANIFESTS);
mkdirSync(path.dirname(GENERATED_FILE), { recursive: true });
writeFileSync(GENERATED_FILE, renderGeneratedFile(props));
console.log(`Wrote props for ${Object.keys(props).length} components.`);

if (problems.length > 0) {
  console.error(`\nManifests out of step with the source:\n${problems.map((p) => `  ${p}`).join('\n')}`);
  process.exitCode = 1;
}
