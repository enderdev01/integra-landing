import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

function load(file, imports = {}) {
  const source = readFileSync(new URL(file, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  vm.runInNewContext(outputText, { module, exports: module.exports, URL, Response, require: (id) => imports[id] }, { filename: file });
  return module.exports;
}

const i18n = load('../src/i18n/index.ts', { './en': {}, './es': {} });
const { englishRedirect } = load('../src/lib/language-redirect.ts', { '../i18n/index': i18n });
const visit = (path, language, cookie) =>
  englishRedirect(
    new Request(`https://site.test${path}`, {
      headers: { ...(language && { 'Accept-Language': language }), ...(cookie && { Cookie: cookie }) },
    }),
  );

test('English browsers go to the English page and keep the query', () => {
  for (const [from, to] of [
    ['/', '/en'],
    ['/servicios', '/en/services'],
    ['/agendar?servicio=ventas', '/en/schedule?servicio=ventas'],
    ['/contacto', '/en/contact'],
  ]) {
    const response = visit(from, 'en-US,en;q=0.9,es;q=0.8');
    assert.equal(response.status, 307);
    assert.equal(response.headers.get('location'), to);
  }
  assert.equal(visit('/', 'EN').status, 307);
});

test('everyone else stays on the requested page', () => {
  assert.equal(visit('/'), null);
  assert.equal(visit('/', 'es-PE,es;q=0.9,en;q=0.8'), null);
  assert.equal(visit('/', 'enm'), null);
  assert.equal(visit('/', 'en-US', 'other=1; lang=es'), null);
  assert.equal(visit('/en', 'en-US'), null);
  assert.equal(visit('/legal/privacidad', 'en-US'), null);
});

test('a cookie whose name only ends in "lang" does not count as a choice', () => {
  assert.equal(visit('/', 'en-US', 'notlang=es').status, 307);
});
