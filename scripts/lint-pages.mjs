// Generates public/lint/index.html and one public/lint/<rule>.html per rule of adorn's ESLint plugin (adorn/eslint),
// the pages each rule's meta.docs.url points at (https://adorn-ts.dev/lint/<rule>).
//
//   npm run lint-pages   (reads $ADORN_DIR/dist, ADORN_DIR defaulting to ../adorn)
//
// What a rule says about itself (its ADN id, description, preset levels, fix, options and the exact text of every
// message) is read from the built plugin; only the prose in scripts/lint-docs.mjs is written by hand.
// `npm run check` renders the pages again and fails if the files on disk differ, if a rule has no page, or if a page
// names no rule.
import {mkdirSync, readdirSync, unlinkSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {LINT_DOCS, RUNTIME_CODES} from './lint-docs.mjs';

const here = dirname(fileURLToPath(import.meta.url));
export const LINT_DIR = resolve(here, '../public/lint');

/** The built plugin: adorn/eslint's default export. */
export function loadPlugin(adornDir) {
    const require = createRequire(resolve(adornDir, 'package.json'));
    const mod = require(resolve(adornDir, 'dist/addons/eslint/index.js'));
    return mod.default ?? mod;
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** A rule's level in a preset, as written in a config: `error`, `warn`, `off`, or `error, {defaults: true}`. */
function level(entry) {
    if (entry === undefined) return 'not set';
    if (!Array.isArray(entry)) return String(entry);
    const [sev, ...opts] = entry;
    const shown = opts.map(o =>
        '{' + Object.entries(o).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(', ') + '}');
    return [sev, ...shown].join(', ');
}

function levelPill(entry) {
    const text = level(entry);
    const sev = Array.isArray(entry) ? entry[0] : entry;
    const cls = sev === 'error' ? 'bad' : sev === 'warn' ? 'warn' : 'brass';
    return `<span class="pill ${cls}">${esc(text)}</span>`;
}

const stripDecs = s => s.replace(/\s*\((?:DEC-\d+(?:,\s*)?)+\)/g, '').replace(/`([^`]+)`/g, '$1');

function page({title, description, canonical, body}) {
    return `<!doctype html>
<html lang="en" class="no-js">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#f6f3ec" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#131219" media="(prefers-color-scheme: dark)">
  <link rel="canonical" href="${esc(canonical)}">
  <link rel="icon" href="/assets/logo.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;1,9..144,500&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap">
  <script>try{var t=localStorage.getItem('adorn-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}</script>
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>

  <header class="site-header">
    <div class="container header-inner">
      <a class="logo" href="/" aria-label="adorn home">
        <img class="logo-mark" src="/assets/logo.svg" alt="" width="32" height="32">
        adorn <span class="logo-version">0.5</span>
      </a>
      <nav class="site-nav" id="siteNav" aria-label="Site">
        <a href="/">Overview</a>
        <a href="/playground.html">Playground</a>
        <a href="/architecture.html">Architecture</a>
        <a href="/reference.html">Reference</a>
        <a href="/lint/" aria-current="page">Lint</a>
      </nav>
      <div class="header-actions">
        <button class="icon-button" type="button" data-theme-toggle aria-label="Toggle theme">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
        </button>
        <a class="icon-button" href="https://github.com/natwhite/adorn" aria-label="adorn on GitHub">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0C17.3 4.8 18.3 5 18.3 5c.6 1.6.2 2.8.1 3.1.8.8 1.2 1.9 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5z"/></svg>
        </a>
        <button class="icon-button menu-toggle" type="button" aria-expanded="false" aria-controls="siteNav" aria-label="Menu">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
      </div>
    </div>
  </header>

  <main id="main">
${body}
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <span>adorn · contract-driven development for TypeScript · MIT © <span data-year>2026</span> natwhite</span>
      <nav class="footer-links" aria-label="Footer">
        <a href="/">Overview</a>
        <a href="/architecture.html">Architecture</a>
        <a href="/reference.html">Reference</a>
        <a href="/lint/">Lint rules</a>
        <a href="https://github.com/natwhite/adorn/issues">Issues</a>
        <a href="https://github.com/natwhite/adorn">GitHub</a>
      </nav>
    </div>
  </footer>

  <script src="/app.js"></script>
</body>
</html>
`;
}

const code = (label, src, lang = 'ts') =>
    `<figure class="code"><div class="code-head"><span>${esc(label)}</span><button class="copy" type="button">copy</button></div>
<pre data-lang="${lang}">
${esc(src)}
</pre></figure>`;

function rulePage(name, rule, plugin) {
    const docs = LINT_DOCS[name];
    const meta = rule.meta;
    const id = meta.docs.adornId;
    const description = stripDecs(meta.docs.description);
    const rec = plugin.configs.recommended.rules[`adorn/${name}`];
    const strict = plugin.configs.strict.rules[`adorn/${name}`];
    const fix = meta.fixable ? 'yes (<code>--fix</code>)' : 'no';
    const typedInfo = meta.docs.requiresTypeChecking
        ? 'yes: a typed config (<code>parserOptions.projectService</code>)'
        : 'no: it also runs in an untyped config';
    const options = (meta.schema || []).flatMap(s =>
        Object.entries(s.properties || {}).map(([k, v]) => {
            const dflt = rule.defaultOptions?.[0]?.[k];
            return `<tr><td><code>${esc(k)}</code></td><td><code>${esc(v.type)}</code></td><td><code>${esc(JSON.stringify(dflt))}</code></td><td>${esc(v.description || '')}</td></tr>`;
        }));
    const messages = Object.entries(meta.messages).map(([mid, text]) =>
        `<tr><td><code>${esc(mid)}</code></td><td>${esc(text)}</td></tr>`);

    const body = `    <div class="doc-hero">
      <div class="container">
        <p class="eyebrow">Lint rule · ${esc(id)}</p>
        <h1><code>adorn/${esc(name)}</code></h1>
        <p class="lede">${esc(description)}</p>
      </div>
    </div>

    <div class="container doc-layout">
      <nav class="toc" aria-label="On this page">
        <p>On this page</p>
        <ol>
          <li><a href="#reports">What it reports</a></li>
          <li><a href="#why">Why</a></li>
          <li><a href="#examples">Examples</a></li>
          <li><a href="#details">Details</a></li>
          ${options.length ? '<li><a href="#options">Options</a></li>' : ''}
          <li><a href="#messages">Messages</a></li>
          <li><a href="/lint/">All rules</a></li>
        </ol>
      </nav>

      <article class="doc">
        <section id="reports">
          <div class="table-wrap">
            <table>
              <tbody>
                <tr><th>Id</th><td><code>${esc(id)}</code>, the prefix of every message</td></tr>
                <tr><th><code>recommended</code></th><td>${levelPill(rec)}</td></tr>
                <tr><th><code>strict</code></th><td>${levelPill(strict)}</td></tr>
                <tr><th>Fixable</th><td>${fix}</td></tr>
                <tr><th>Needs type information</th><td>${typedInfo}</td></tr>
              </tbody>
            </table>
          </div>
          <h2>What it reports</h2>
          ${docs.reports}
        </section>

        <section id="why">
          <h2>Why</h2>
          ${docs.why}
        </section>

        <section id="examples">
          <h2>Examples</h2>
          <h3>Reported</h3>
          ${code('reported by adorn/' + name, docs.bad)}
          <h3>Accepted</h3>
          ${code('accepted', docs.good)}
        </section>

        <section id="details">
          <h2>Details</h2>
          ${docs.notes}
          <p>To keep a finding on purpose, disable it with a reason, which <a href="/lint/justify-opt-out"><code>justify-opt-out</code></a> checks: <code>// eslint-disable-next-line adorn/${esc(name)} -- &lt;why&gt;</code>.</p>
        </section>
${options.length ? `
        <section id="options">
          <h2>Options</h2>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Option</th><th>Type</th><th>Default</th><th>Effect</th></tr></thead>
              <tbody>
                ${options.join('\n                ')}
              </tbody>
            </table>
          </div>
        </section>
` : ''}
        <section id="messages">
          <h2>Messages</h2>
          <p>The text ESLint prints, read from the rule itself. <code>{{…}}</code> is filled in for each finding.</p>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Message id</th><th>Text</th></tr></thead>
              <tbody>
                ${messages.join('\n                ')}
              </tbody>
            </table>
          </div>
          <p><a href="/lint/">All rules</a> · <a href="https://github.com/natwhite/adorn/blob/master/docs/add-ons.md#adorneslint--build-time-contract-lint">the adorn/eslint guide</a></p>
        </section>
      </article>
    </div>`;

    return page({
        title: `adorn/${name} | adorn lint rule ${id}`,
        description: `adorn/${name} (${id}): ${description}`,
        canonical: `https://adorn-ts.dev/lint/${name}`,
        body,
    });
}

function indexPage(plugin) {
    const rows = Object.entries(plugin.rules).map(([name, rule]) => {
        const rec = plugin.configs.recommended.rules[`adorn/${name}`];
        const strict = plugin.configs.strict.rules[`adorn/${name}`];
        return `<tr><td style="white-space:nowrap"><a href="/lint/${esc(name)}"><code>${esc(name)}</code></a></td><td><code>${esc(rule.meta.docs.adornId)}</code></td><td>${levelPill(rec)}</td><td>${levelPill(strict)}</td><td>${rule.meta.fixable ? 'yes' : ''}</td><td>${esc(stripDecs(rule.meta.docs.description))}</td></tr>`;
    });
    const codes = RUNTIME_CODES.map(([codeId, what, rule]) => {
        if (rule && plugin.rules[rule]?.meta.docs.adornId !== codeId)
            throw new Error(`lint-docs RUNTIME_CODES: ${codeId} names rule ${rule}, which does not carry that id`);
        return `<tr><td><code>${esc(codeId)}</code></td><td>${what}</td><td>${rule ? `<a href="/lint/${esc(rule)}"><code>${esc(rule)}</code></a>` : 'runtime only'}</td></tr>`;
    });

    const body = `    <div class="doc-hero">
      <div class="container">
        <p class="eyebrow">Lint · adorn/eslint</p>
        <h1>Contract mistakes, caught at build time.</h1>
        <p class="lede">A typed typescript-eslint plugin that ships inside adorn as the <code>adorn/eslint</code> subpath. It moves adorn's runtime refusals, and the contracts that would silently go unenforced, into the editor and CI. Every message starts with an <code>ADN</code> id, the same id the runtime's development diagnostic for that problem carries.</p>
      </div>
    </div>

    <div class="container doc-layout">
      <nav class="toc" aria-label="On this page">
        <p>On this page</p>
        <ol>
          <li><a href="#setup">Setup</a></li>
          <li><a href="#presets">Presets</a></li>
          <li><a href="#rules">Rules</a></li>
          <li><a href="#opt-outs">Opt-outs say why</a></li>
          <li><a href="#codes">Runtime diagnostic codes</a></li>
        </ol>
      </nav>

      <article class="doc">
        <section id="setup">
          <h2>Setup</h2>
          ${code('terminal', 'npm i -D eslint typescript-eslint', 'bash')}
          ${code('eslint.config.mjs', `import tseslint from 'typescript-eslint';
import adorn from 'adorn/eslint';

export default tseslint.config(
    ...tseslint.configs.recommended,
    { languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } } },
    adorn.configs.recommended, // or adorn.configs.strict, or ...adorn.boundary(['src/api/**', 'src/tools/**'])
);`, 'js')}
          <p>Several rules read the type checker, so the config must be typed (<code>projectService</code> or <code>project</code>). A rule decides what is adorn's from adorn's own declared types and exported names, resolved through the checker, so an import alias still counts and a local function that happens to be called <code>Contract</code> does not. <code>eslint</code> and <code>@typescript-eslint/utils</code> are optional peers: only this subpath loads them, and <code>import 'adorn'</code> never does.</p>
        </section>

        <section id="presets">
          <h2>Presets</h2>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Preset</th><th>What it is for</th></tr></thead>
              <tbody>
                <tr><td><code>configs.recommended</code></td><td>Code that is wrong whatever your style: each rule moves a runtime refusal, or a contract that would silently go unenforced, to build time. The opt-out reason and <code>@Optional()</code> on a TypeScript-required parameter warn; contract coverage is off.</td></tr>
                <tr><td><code>configs.strict</code></td><td>recommended plus the paradigm: every rule is an error, a TypeScript default must be published with <code>@Default()</code>, and every export that takes input has a contract. adorn's own examples and tests pass it in CI.</td></tr>
                <tr><td><code>boundary(globs)</code></td><td>recommended everywhere and strict on the files you name, such as API handlers and LLM tool modules. Spread it: <code>...adorn.boundary(['src/api/**'])</code>.</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section id="rules">
          <h2>Rules</h2>
          <p>Each rule has its own page. Levels, fixes and descriptions are read from the plugin.</p>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Rule</th><th>Id</th><th><code>recommended</code></th><th><code>strict</code></th><th>Fix</th><th>Checks that</th></tr></thead>
              <tbody>
                ${rows.join('\n                ')}
              </tbody>
            </table>
          </div>
        </section>

        <section id="opt-outs">
          <h2>Opt-outs say why</h2>
          <p>adorn is strict by default, with explicit opt-outs: <code>{extra: 'allow'}</code> on an object, <code>extraArgs: 'allow'</code> on a signature, and <code>disableGuardEnforcement()</code>. Each one carries its reason in an <code>adorn-allow</code> comment, on the opt-out's own lines or the line above it. The lint checks it; the runtime never reads it, and the contract never stores it, so a reason changes no snapshot or diff.</p>
          ${code('an opt-out with its reason', `import { ObjectContracts, StringContracts } from 'adorn';

// adorn-allow: the upstream webhook adds fields we do not read
const payload = ObjectContracts.Fields({ id: StringContracts.NotEmpty() }, { extra: 'allow' });`)}
          <p>A finding you keep on purpose is disabled with ESLint's own description, which the same rule checks: <code>// eslint-disable-next-line adorn/installer-present -- &lt;why&gt;</code>. See <a href="/lint/justify-opt-out"><code>justify-opt-out</code></a>.</p>
        </section>

        <section id="codes">
          <h2>Runtime diagnostic codes</h2>
          <p>In development, adorn reports problems it can only see at runtime through <code>setContractDiagnosticsSink</code>. Each diagnostic carries a stable code as data, beside the unchanged message: <code>setContractDiagnosticsSink((message, { code }) =&gt; …)</code>. Where a lint rule finds the same problem, it carries the same id.</p>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Code</th><th>Problem</th><th>Lint rule</th></tr></thead>
              <tbody>
                ${codes.join('\n                ')}
              </tbody>
            </table>
          </div>
        </section>
      </article>
    </div>`;

    return page({
        title: 'adorn lint rules | adorn/eslint',
        description: "adorn/eslint: a typed typescript-eslint plugin that moves adorn's contract refusals to build time. Every rule, its ADN id, presets and opt-out reasons.",
        canonical: 'https://adorn-ts.dev/lint/',
        body,
    });
}

/** Every lint page, as {file name in public/lint: html}. Throws when the hand-written docs and the plugin disagree. */
export function renderLintPages(plugin) {
    const names = Object.keys(plugin.rules);
    const missing = names.filter(n => !LINT_DOCS[n]);
    const extra = Object.keys(LINT_DOCS).filter(n => !plugin.rules[n]);
    if (missing.length || extra.length) {
        throw new Error(
            `lint-docs.mjs and the plugin disagree: ${missing.length ? `no docs for ${missing.join(', ')}` : ''}` +
                `${missing.length && extra.length ? '; ' : ''}${extra.length ? `docs for non-rules ${extra.join(', ')}` : ''}`,
        );
    }
    const pages = {'index.html': indexPage(plugin)};
    for (const name of names) {
        const url = plugin.rules[name].meta.docs.url;
        if (url !== `https://adorn-ts.dev/lint/${name}`) throw new Error(`rule ${name}: meta.docs.url is ${url}`);
        pages[`${name}.html`] = rulePage(name, plugin.rules[name], plugin);
    }
    return pages;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
    const adornDir = resolve(process.env.ADORN_DIR ?? resolve(here, '../../adorn'));
    const pages = renderLintPages(loadPlugin(adornDir));
    mkdirSync(LINT_DIR, {recursive: true});
    for (const f of readdirSync(LINT_DIR)) if (f.endsWith('.html') && !pages[f]) unlinkSync(resolve(LINT_DIR, f));
    for (const [f, html] of Object.entries(pages)) writeFileSync(resolve(LINT_DIR, f), html);
    console.log(`wrote ${Object.keys(pages).length} pages to public/lint/`);
}
