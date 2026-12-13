// Fails if the site drifts from the library:
//
// - the API index (public/reference-data.js): every runtime export of adorn, adorn/schema, adorn/introspection,
//   adorn/observe, adorn/privacy, adorn/test, adorn/otel and adorn/eslint must have exactly one entry, and no entry
//   may name a non-export;
// - the lint pages (public/lint/): one page per rule of the adorn/eslint plugin plus the index, each equal to what
//   scripts/lint-pages.mjs renders from the plugin now, and every page listed in public/sitemap.xml.
//
//   npm run check
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import {LINT_DIR, loadPlugin, renderLintPages} from './lint-pages.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const adornDir = resolve(process.env.ADORN_DIR ?? resolve(here, '../../adorn'));
const require = createRequire(resolve(adornDir, 'package.json'));

const modules = {
    adorn: require(resolve(adornDir, 'dist/index.js')),
    'adorn/schema': require(resolve(adornDir, 'dist/schema.js')),
    'adorn/introspection': require(resolve(adornDir, 'dist/introspection.js')),
    'adorn/observe': require(resolve(adornDir, 'dist/observe.js')),
    'adorn/privacy': require(resolve(adornDir, 'dist/privacy.js')),
    'adorn/test': require(resolve(adornDir, 'dist/addons/test/index.js')),
    'adorn/otel': require(resolve(adornDir, 'dist/addons/otel/index.js')),
    'adorn/eslint': require(resolve(adornDir, 'dist/addons/eslint/index.js')),
    'adorn/effects': require(resolve(adornDir, 'dist/addons/effects/index.js')),
    'adorn/record': require(resolve(adornDir, 'dist/addons/record/index.js')),
};

const sandbox = {window: {}};
vm.runInNewContext(readFileSync(resolve(here, '../public/reference-data.js'), 'utf8'), sandbox);
const entries = sandbox.window.ADORN_REFERENCE;
const categories = sandbox.window.ADORN_REFERENCE_CATEGORIES;

const problems = [];
const seen = new Set();
for (const e of entries) {
    const key = `${e.module}:${e.name}`;
    if (seen.has(key)) problems.push(`duplicate entry ${key}`);
    seen.add(key);
    if (!modules[e.module]) problems.push(`${key}: unknown module`);
    else if (!(e.name in modules[e.module])) problems.push(`${key}: documented but not exported`);
    if (!categories[e.cat]) problems.push(`${key}: unknown category '${e.cat}'`);
}
for (const [mod, exports] of Object.entries(modules)) {
    for (const name of Object.keys(exports)) {
        if (name === '__esModule') continue;
        if (!seen.has(`${mod}:${name}`)) problems.push(`${mod}:${name}: exported but not documented`);
    }
}

// The lint pages.
let lintPages = {};
try {
    lintPages = renderLintPages(loadPlugin(adornDir));
} catch (e) {
    problems.push(`lint pages: ${e.message}`);
}
const onDisk = existsSync(LINT_DIR) ? readdirSync(LINT_DIR).filter(f => f.endsWith('.html')) : [];
for (const [file, html] of Object.entries(lintPages)) {
    const path = resolve(LINT_DIR, file);
    if (!existsSync(path)) problems.push(`public/lint/${file}: missing (npm run lint-pages)`);
    else if (readFileSync(path, 'utf8') !== html) problems.push(`public/lint/${file}: out of date (npm run lint-pages)`);
}
for (const file of onDisk) {
    if (!lintPages[file]) problems.push(`public/lint/${file}: names no rule of adorn/eslint`);
}
const sitemap = readFileSync(resolve(here, '../public/sitemap.xml'), 'utf8');
for (const file of Object.keys(lintPages)) {
    const loc = `https://adorn-ts.dev/lint/${file === 'index.html' ? '' : file.replace(/\.html$/, '')}`;
    if (!sitemap.includes(`<loc>${loc}</loc>`)) problems.push(`public/sitemap.xml: missing ${loc}`);
}

const pkgVersion = JSON.parse(readFileSync(resolve(adornDir, 'package.json'), 'utf8')).version;

if (problems.length) {
    console.error(`reference check failed (${problems.length}):\n  ` + problems.join('\n  '));
    process.exit(1);
}
console.log(
    `reference check ok: ${entries.length} entries match the runtime surface of adorn ${pkgVersion}; ` +
        `${Object.keys(lintPages).length} lint pages match its eslint plugin`,
);
