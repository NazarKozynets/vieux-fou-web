import fs from 'node:fs/promises';
import path from 'node:path';
import openapiTS, { astToString } from 'openapi-typescript';

// Offline by design: only the vendored contract participates in generation.
const contract = JSON.parse(await fs.readFile('contracts/openapi.json', 'utf8'));
function checkReferences(value) {
  if (!value || typeof value !== 'object') return;
  if ('$ref' in value && !String(value.$ref).startsWith('#/'))
    throw new Error('Contract contains an external $ref. Vendor it before generation.');
  for (const nested of Object.values(value)) checkReferences(nested);
}
checkReferences(contract);
const output = astToString(await openapiTS(contract));
const target = 'src/shared/api/generated/schema.d.ts';
if (process.argv.includes('--check')) {
  const existing = await fs.readFile(target, 'utf8').catch(() => '');
  if (existing.replaceAll('\r\n', '\n') !== output.replaceAll('\r\n', '\n')) {
    console.error(
      'API types are stale. Run npm run api:generate and commit the contract and generated types together.',
    );
    process.exitCode = 1;
  } else console.log('Vendored OpenAPI types are current.');
} else {
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, output);
  console.log(`Generated ${target} from contracts/openapi.json.`);
}
