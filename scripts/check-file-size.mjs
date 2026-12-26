import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const roots = ['client/src', 'server/src', 'server/tests', 'scripts'];
const sourceFiles = ['client/vite.config.js'];
const sourceExtensions = new Set(['.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx', '.css']);
const maximumLines = 400;
const violations = [];

async function checkDirectory(directory) {
  const entries = await readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    const filePath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await checkDirectory(filePath);
      continue;
    }

    if (!sourceExtensions.has(path.extname(entry.name))) continue;

    await checkFile(filePath);
  }
}

async function checkFile(filePath) {
  const contents = await readFile(filePath, 'utf8');
  const lineCount = contents.split(/\r?\n/).length - (contents.endsWith('\n') ? 1 : 0);
  if (lineCount > maximumLines) violations.push({ filePath, lineCount });
}

for (const root of roots) await checkDirectory(root);
for (const filePath of sourceFiles) await checkFile(filePath);

if (violations.length > 0) {
  for (const { filePath, lineCount } of violations) {
    console.error(`${filePath}: ${lineCount} lines (maximum ${maximumLines})`);
  }
  process.exitCode = 1;
} else {
  console.log(`Source-file size check passed (maximum ${maximumLines} lines).`);
}
