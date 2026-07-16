// Bundles the extension for every browser target with esbuild and writes
// a per-target manifest + static assets into dist/<target>/.
//
//   node scripts/build.mjs            one-shot production build
//   node scripts/build.mjs --watch    rebuild on change (dev)

import {build, context} from 'esbuild';
import {readFile, mkdir, copyFile, writeFile, readdir, access, stat} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TARGETS = ['chrome', 'firefox'];
const WATCH = process.argv.includes('--watch');

// Per-entry size budgets for the minified production bundles (bytes). The
// content script parses on the trade site's main thread, so it is kept under the
// 150 KB target from the perf guidance; the worker is tiny. A production build
// that blows a budget fails so regressions are caught in CI, not by users.
const BUNDLE_BUDGETS = {
  'content-script.js': 150 * 1024,
  'service-worker.js': 50 * 1024,
};

const {buildManifest} = await import('./manifest.mjs');
const {writeChangelogModule} = await import('./changelog.mjs');
const pkg = JSON.parse(await readFile(join(ROOT, 'package.json'), 'utf8'));

// Regenerate the changelog data module so the bundle always ships the newest
// changelog without a markdown renderer at runtime.
await writeChangelogModule();

const ENTRIES = {
  'content-script': join(ROOT, 'src/content-script/main.ts'),
  'service-worker': join(ROOT, 'src/background/service-worker.ts'),
};

function esbuildOptions(outdir) {
  return {
    entryPoints: ENTRIES,
    outdir,
    bundle: true,
    format: 'iife', // MV3 content scripts are classic scripts, not ES modules
    target: ['chrome120', 'firefox128'],
    minify: !WATCH,
    sourcemap: WATCH ? 'inline' : false,
    logLevel: 'info',
  };
}

async function writeStaticAssets(target, outdir) {
  const hasContentCss = existsSync(join(outdir, 'content-script.css'));
  const manifest = buildManifest(target, pkg, {hasContentCss});
  await writeFile(join(outdir, 'manifest.json'), JSON.stringify(manifest, null, 2));

  const extensionDir = join(ROOT, 'extension');
  for (const file of await readdir(extensionDir)) {
    if (file.endsWith('.png')) await copyFile(join(extensionDir, file), join(outdir, file));
  }

  // Folder icons are referenced from the content script via runtime.getURL and
  // declared as web-accessible resources in the manifest.
  const iconsSrc = join(ROOT, 'public/assets/images/bookmark-folder');
  const iconsDest = join(outdir, 'images/bookmark-folder');
  await mkdir(iconsDest, {recursive: true});
  for (const file of await readdir(iconsSrc)) {
    if (file.endsWith('.png')) await copyFile(join(iconsSrc, file), join(iconsDest, file));
  }

  // Brand logo shown in the panel header (referenced via runtime.getURL and
  // declared web-accessible in the manifest).
  await copyFile(
    join(ROOT, 'public/assets/images/logo.png'),
    join(outdir, 'images/logo.png'),
  );
}

async function checkBudgets(target, outdir) {
  const violations = [];
  for (const [file, max] of Object.entries(BUNDLE_BUDGETS)) {
    const filePath = join(outdir, file);
    if (!existsSync(filePath)) continue;
    const {size} = await stat(filePath);
    const kb = (size / 1024).toFixed(1);
    const maxKb = (max / 1024).toFixed(0);
    if (size > max) {
      violations.push(`${target}/${file}: ${kb} KB exceeds ${maxKb} KB budget`);
    } else {
      console.log(`[budget] ${target}/${file}: ${kb} KB / ${maxKb} KB`);
    }
  }
  return violations;
}

async function buildTarget(target) {
  const outdir = join(ROOT, 'dist', target);
  await mkdir(outdir, {recursive: true});

  if (WATCH) {
    const ctx = await context({
      ...esbuildOptions(outdir),
      plugins: [
        {
          name: 'bt-static-assets',
          setup(b) {
            b.onEnd(() => writeStaticAssets(target, outdir));
          },
        },
      ],
    });
    await ctx.watch();
    return [];
  }

  await build(esbuildOptions(outdir));
  await writeStaticAssets(target, outdir);
  return checkBudgets(target, outdir);
}

await access(ENTRIES['content-script']).catch(() => {
  throw new Error(`Missing entry: ${ENTRIES['content-script']}`);
});

const violations = (await Promise.all(TARGETS.map(buildTarget))).flat();

if (WATCH) {
  console.log('[build] watching for changes…');
} else if (violations.length > 0) {
  console.error('[build] bundle budget exceeded:');
  for (const violation of violations) console.error(`  - ${violation}`);
  process.exit(1);
} else {
  console.log(`[build] done → dist/{${TARGETS.join(',')}}`);
}
