import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const root = path.resolve('src');
const ranks = { shared: 0, entities: 1, features: 2, widgets: 3, pages: 4, app: 5 };
const errors = [];
function visit(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      visit(file);
      continue;
    }
    if (!/\.[cm]?[jt]sx?$/.test(entry.name) || entry.name.endsWith('.d.ts')) continue;
    const relative = path.relative(root, file).replaceAll('\\', '/');
    const [declaredLayer, slice] = relative.split('/');
    const layer = relative === 'main.tsx' ? 'app' : declaredLayer;
    if (!(layer in ranks)) errors.push(`${relative}: source must live in an application layer`);
    const source = ts.createSourceFile(
      file,
      fs.readFileSync(file, 'utf8'),
      ts.ScriptTarget.Latest,
      true,
    );
    function inspect(node) {
      let specifier;
      if (
        (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
        node.moduleSpecifier &&
        ts.isStringLiteral(node.moduleSpecifier)
      )
        specifier = node.moduleSpecifier.text;
      if (
        ts.isCallExpression(node) &&
        (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
          (ts.isIdentifier(node.expression) && node.expression.text === 'require')) &&
        node.arguments[0] &&
        ts.isStringLiteral(node.arguments[0])
      )
        specifier = node.arguments[0].text;
      if (specifier) {
        if (
          specifier === '@vieux-fou/shared' ||
          specifier.includes('server/') ||
          specifier.startsWith('file:')
        )
          errors.push(`${relative}: forbidden external repository dependency ${specifier}`);
        if (specifier.startsWith('.')) {
          const target = path.resolve(path.dirname(file), specifier);
          const targetRelative = path.relative(root, target).replaceAll('\\', '/');
          const [targetLayer, targetSlice] = targetRelative.split('/');
          if (targetRelative.startsWith('..'))
            errors.push(`${relative}: import escapes client source: ${specifier}`);
          else if (ranks[targetLayer] > ranks[layer])
            errors.push(`${relative}: ${layer} cannot import ${targetLayer}: ${specifier}`);
          else if (
            targetLayer === layer &&
            ['features', 'entities', 'widgets', 'pages'].includes(layer) &&
            slice !== targetSlice
          )
            errors.push(
              `${relative}: sibling slices must be composed by a higher layer: ${specifier}`,
            );
        }
      }
      ts.forEachChild(node, inspect);
    }
    inspect(source);
  }
}
visit(root);
const manifest = JSON.parse(fs.readFileSync('package.json', 'utf8'));
for (const [name, version] of Object.entries({
  ...manifest.dependencies,
  ...manifest.devDependencies,
})) {
  if (name === '@vieux-fou/shared' || /^(file:|workspace:|link:)/.test(version))
    errors.push(`package.json: non-independent dependency ${name}`);
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else console.log('Client dependency boundaries passed.');
