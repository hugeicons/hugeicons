import { nodeResolve } from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import sucrase from '@rollup/plugin-sucrase';
import dts from 'rollup-plugin-dts';
import terser from '@rollup/plugin-terser';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const packageName = '@hugeicons/core-free-icons';
const outputDir = 'dist';

// Get all icon files dynamically
const srcDir = './src';
const iconFiles = fs.readdirSync(srcDir)
  .filter(file => file.endsWith('Icon.ts') && file !== 'types.ts')
  .map(file => file.replace('.ts', ''));

const plugins = (minify = false) => [
  commonjs(),
  sucrase({
    exclude: ['node_modules/**'],
    transforms: ['typescript']
  }),
  nodeResolve({
    extensions: ['.ts', '.js', '.json'],
    preferBuiltins: true
  }),
  minify && terser({
    format: {
      comments: false,
      preserve_annotations: true
    },
    compress: {
      pure_getters: true,
      pure_funcs: ['console.log'],
      passes: 2
    },
    mangle: {
      properties: false
    }
  })
].filter(Boolean);

// Main bundle configuration (with tree-shaking support)
const indexConfig = {
  input: 'src/index.ts',
  output: [
    {
      file: `${outputDir}/cjs/index.js`,
      format: 'cjs',
      name: packageName,
      sourcemap: true,
      exports: 'named'
    },
    {
      file: `${outputDir}/cjs/index.min.js`,
      format: 'cjs',
      name: packageName,
      sourcemap: true,
      exports: 'named',
      plugins: [terser()]
    },
    // One flat file with every icon inlined (hugeicons/hugeicons#30, #55). A barrel over the
    // per-icon modules makes Angular's esbuild builder process thousands of files and turns
    // a one-minute build into tens of minutes. Webpack gets the barrel instead (see below).
    // No source map: it would add about 10 MB per package and only map generated icon data.
    {
      file: `${outputDir}/esm/index.js`,
      format: 'esm',
      sourcemap: false
    },
    {
      file: `${outputDir}/esm/index.min.js`,
      format: 'esm',
      sourcemap: true,
      plugins: [terser()]
    }
  ],
  plugins: plugins(false)
};

// Create empty types.js files for runtime (TypeScript types are compile-time only)
const typesJsConfig = {
  input: 'src/types.ts',
  output: [
    {
      file: `${outputDir}/cjs/types.js`,
      format: 'cjs'
    },
    {
      file: `${outputDir}/esm/types.js`,
      format: 'esm'
    }
  ],
  plugins: plugins(false)
};

// rollup-plugin-dts folds the index re-exports into one `export { A as B, ... }` and drops the
// per-specifier JSDoc, so the @deprecated markers on renamed icons never reach consumers.
// Re-emit those names as their own declarations, each with its @deprecated note.
const deprecatedExports = {"ArrowDownAzIcon":"ArrowDownAZIcon","ArrowDownAzFreeIcons":"ArrowDownAZFreeIcons","ArrowUpZaIcon":"ArrowUpZAIcon","ArrowUpZaFreeIcons":"ArrowUpZAFreeIcons","BookUpTwoIcon":"BookUp2Icon","BookUpTwoFreeIcons":"BookUp2FreeIcons","CalendarDateOneIcon":"CalendarDate1Icon","CalendarDateOneFreeIcons":"CalendarDate1FreeIcons","CircleSlashTwoIcon":"CircleSlash2Icon","CircleSlashTwoFreeIcons":"CircleSlash2FreeIcons","ClockHourEightIcon":"ClockHour8Icon","ClockHourEightFreeIcons":"ClockHour8FreeIcons","ClockHourFiveIcon":"ClockHour5Icon","ClockHourFiveFreeIcons":"ClockHour5FreeIcons","ClockHourFourIcon":"ClockHour4Icon","ClockHourFourFreeIcons":"ClockHour4FreeIcons","ClockHourNineIcon":"ClockHour9Icon","ClockHourNineFreeIcons":"ClockHour9FreeIcons","ClockHourOneIcon":"ClockHour1Icon","ClockHourOneFreeIcons":"ClockHour1FreeIcons","ClockHourSevenIcon":"ClockHour7Icon","ClockHourSevenFreeIcons":"ClockHour7FreeIcons","ClockHourSixIcon":"ClockHour6Icon","ClockHourSixFreeIcons":"ClockHour6FreeIcons","ClockHourThreeIcon":"ClockHour3Icon","ClockHourThreeFreeIcons":"ClockHour3FreeIcons","ClockHourTwoIcon":"ClockHour2Icon","ClockHourTwoFreeIcons":"ClockHour2FreeIcons","ColumnsThreeCogIcon":"Columns3CogIcon","ColumnsThreeCogFreeIcons":"Columns3CogFreeIcons","CssThreeIcon":"Css3Icon","CssThreeFreeIcons":"Css3FreeIcons","DiscThreeIcon":"Disc3Icon","DiscThreeFreeIcons":"Disc3FreeIcons","DiscTwoIcon":"Disc2Icon","DiscTwoFreeIcons":"Disc2FreeIcons","FolderGitTwoIcon":"FolderGit2Icon","FolderGitTwoFreeIcons":"FolderGit2FreeIcons","FolderSearchTwoIcon":"FolderSearch2Icon","FolderSearchTwoFreeIcons":"FolderSearch2FreeIcons","GoBackwardFiveSecIcon":"GoBackward5SecIcon","GoBackwardFiveSecFreeIcons":"GoBackward5SecFreeIcons","GoForwardFiveSecIcon":"GoForward5SecIcon","GoForwardFiveSecFreeIcons":"GoForward5SecFreeIcons","Grid2X2CheckIcon":"Grid2x2CheckIcon","Grid2X2CheckFreeIcons":"Grid2x2CheckFreeIcons","Grid2X2Icon":"Grid2x2Icon","Grid2X2FreeIcons":"Grid2x2FreeIcons","Grid2X2PlusIcon":"Grid2x2PlusIcon","Grid2X2PlusFreeIcons":"Grid2x2PlusFreeIcons","Grid2X2XIcon":"Grid2x2XIcon","Grid2X2XFreeIcons":"Grid2x2XFreeIcons","Grid3X2Icon":"Grid3x2Icon","Grid3X2FreeIcons":"Grid3x2FreeIcons","Grid3X3Icon":"Grid3x3Icon","Grid3X3FreeIcons":"Grid3x3FreeIcons","HtmlFiveIcon":"Html5Icon","HtmlFiveFreeIcons":"Html5FreeIcons","LayoutThreeColumnIcon":"Layout3ColumnIcon","LayoutThreeColumnFreeIcons":"Layout3ColumnFreeIcons","LayoutThreeRowIcon":"Layout3RowIcon","LayoutThreeRowFreeIcons":"Layout3RowFreeIcons","LayoutTwoColumnIcon":"Layout2ColumnIcon","LayoutTwoColumnFreeIcons":"Layout2ColumnFreeIcons","LayoutTwoRowIcon":"Layout2RowIcon","LayoutTwoRowFreeIcons":"Layout2RowFreeIcons","MpFour01Icon":"Mp401Icon","MpFour01FreeIcons":"Mp401FreeIcons","MpFour02Icon":"Mp402Icon","MpFour02FreeIcons":"Mp402FreeIcons","MpFourIcon":"Mp4Icon","MpFourFreeIcons":"Mp4FreeIcons","MpThree02Icon":"Mp302Icon","MpThree02FreeIcons":"Mp302FreeIcons","MusicThreeIcon":"Music3Icon","MusicThreeFreeIcons":"Music3FreeIcons","NavigationTwoIcon":"Navigation2Icon","NavigationTwoFreeIcons":"Navigation2FreeIcons","NavigationTwoOffIcon":"Navigation2OffIcon","NavigationTwoOffFreeIcons":"Navigation2OffFreeIcons","RowsFourIcon":"Rows4Icon","RowsFourFreeIcons":"Rows4FreeIcons","RowsThreeIcon":"Rows3Icon","RowsThreeFreeIcons":"Rows3FreeIcons","RowsTwoIcon":"Rows2Icon","RowsTwoFreeIcons":"Rows2FreeIcons","TallyFiveIcon":"Tally5Icon","TallyFiveFreeIcons":"Tally5FreeIcons","TallyFourIcon":"Tally4Icon","TallyFourFreeIcons":"Tally4FreeIcons","TallyOneIcon":"Tally1Icon","TallyOneFreeIcons":"Tally1FreeIcons","TallyThreeIcon":"Tally3Icon","TallyThreeFreeIcons":"Tally3FreeIcons","TallyTwoIcon":"Tally2Icon","TallyTwoFreeIcons":"Tally2FreeIcons","WThreeSchoolsIcon":"W3SchoolsIcon","WThreeSchoolsFreeIcons":"W3SchoolsFreeIcons"};
const deprecatedTypesPlugin = () => ({
  name: 'deprecated-types',
  writeBundle() {
    const names = new Set(Object.keys(deprecatedExports));
    if (names.size === 0) return;
    const file = path.join(outputDir, 'types', 'index.d.ts');
    const declaredAs = {};
    const src = fs.readFileSync(file, 'utf8').replace(/export \{([^}]*)\};/g, (whole, list) => {
      const kept = [];
      for (const spec of list.split(',')) {
        const s = spec.trim();
        if (!s) continue;
        const m = s.match(/^(\S+)(?:\s+as\s+(\S+))?$/);
        const exported = m[2] || m[1];
        if (names.has(exported)) declaredAs[exported] = m[1];
        else kept.push(s);
      }
      return `export { ${kept.join(', ')} };`;
    });
    const lines = Object.entries(deprecatedExports)
      .filter(([name]) => declaredAs[name])
      .map(([name, renamedTo]) =>
        `/** @deprecated Renamed to \`${renamedTo}\`; this alias will be removed in the next major version. */\n` +
        `export declare const ${name}: typeof ${declaredAs[name]};`
      );
    fs.writeFileSync(file, `${src}\n${lines.join('\n')}\n`);
  }
});

// Types for `${packageName}/index.barrel` (hugeicons/hugeicons#62): the same root API, served
// over the per-icon modules so Rollup/Vite can keep an icon in the lazy chunk that uses it.
// exports["./*"].types and typesVersions resolve it to dist/types/index.barrel.d.ts.
const barrelTypesPlugin = () => ({
  name: 'barrel-types',
  writeBundle() {
    fs.writeFileSync(path.join(outputDir, 'types', 'index.barrel.d.ts'), "export * from './index.js';\n");
  }
});

// Types configuration for main index
const typesConfig = {
  input: 'src/index.ts',
  output: [
    {
      file: 'dist/types/index.d.ts',
      format: 'es'
    }
  ],
  plugins: [dts(), deprecatedTypesPlugin(), barrelTypesPlugin()]
};

// Per-icon declaration files so deep imports (`${packageName}/Html5Icon`) are typed:
// exports["./*"].types, the case-only exports entries and typesVersions all point at
// dist/types/<Icon>.d.ts. Every icon module has the same shape, so write them directly
// rather than running dts() over thousands of inputs.
const iconTypesPlugin = () => ({
  name: 'icon-types',
  writeBundle() {
    const typesDir = path.join(outputDir, 'types');
    for (const iconName of iconFiles) {
      const note = deprecatedExports[iconName]
        ? `/** @deprecated Renamed to \`${deprecatedExports[iconName]}\`; this file will be removed in the next major version. */\n`
        : '';
      fs.writeFileSync(
        path.join(typesDir, `${iconName}.d.ts`),
        `import type { IconSvgObject } from './types.js';\n${note}declare const ${iconName}: IconSvgObject;\nexport default ${iconName};\n`
      );
    }
  }
});

const typesModuleConfig = {
  input: 'src/types.ts',
  output: [
    {
      file: 'dist/types/types.d.ts',
      format: 'es'
    }
  ],
  plugins: [dts(), iconTypesPlugin()]
};

// Platform-specific loader configurations
// 1. Web loader (Vite, Webpack, browser)
const loaderWebConfig = {
  input: 'src/loader.web.ts',
  external: [/\.\/.*Icon\.js$/],  // Don't bundle icon files, keep them as external imports
  output: [
    {
      file: `${outputDir}/esm/loader.web.js`,
      format: 'esm',
      sourcemap: true,
      inlineDynamicImports: true  // Keep loader as single file, don't bundle icon imports
    }
  ],
  plugins: plugins(false)
};

const loaderWebTypesConfig = {
  input: 'src/loader.web.ts',
  output: [
    {
      file: 'dist/types/loader.web.d.ts',
      format: 'es'
    }
  ],
  plugins: [dts()]
};

// 2. Node loader (SSR, Next.js server)
const loaderNodeConfig = {
  input: 'src/loader.node.ts',
  external: [/\.\/.*Icon\.js$/],  // Don't bundle icon files, keep them as external imports
  output: [
    {
      file: `${outputDir}/esm/loader.node.js`,
      format: 'esm',
      sourcemap: true,
      inlineDynamicImports: true  // Keep loader as single file, don't bundle icon imports
    }
  ],
  plugins: plugins(false)
};

const loaderNodeTypesConfig = {
  input: 'src/loader.node.ts',
  output: [
    {
      file: 'dist/types/loader.node.d.ts',
      format: 'es'
    }
  ],
  plugins: [dts()]
};

// 3. React Native loader (Metro bundler)
const loaderNativeConfig = {
  input: 'src/loader.native.ts',
  external: [/\.\/.*Icon$/],  // Don't try to resolve require() calls, keep them as-is
  output: [
    {
      file: `${outputDir}/esm/loader.native.js`,
      format: 'esm',
      sourcemap: true,
      inlineDynamicImports: true  // Keep loader as single file
    }
  ],
  plugins: plugins(false)
};

const loaderNativeTypesConfig = {
  input: 'src/loader.native.ts',
  output: [
    {
      file: 'dist/types/loader.native.d.ts',
      format: 'es'
    }
  ],
  plugins: [dts()]
};

// dist/esm/index.barrel.js: the root entry as re-exports over the per-icon modules, served
// to webpack through the `webpack` export condition (hugeicons/hugeicons#34). Webpack then
// parses only the icons it uses, named and deep imports share one module per icon, and
// Next's optimizePackageImports can rewrite named imports. src/index.ts is already that
// barrel, so copy it with ESM-resolvable specifiers.
const barrelPlugin = () => ({
  name: 'barrel',
  writeBundle() {
    const src = fs.readFileSync(path.join(srcDir, 'index.ts'), 'utf8');
    fs.writeFileSync(
      path.join(outputDir, 'esm', 'index.barrel.js'),
      src.replace(/from '\.\/([^']+)';/g, "from './$1.js';")
    );
  }
});

// Per-icon ES modules for deep imports (`${packageName}/Car01Icon`), the loaders and the
// barrel above. Every src/*Icon.ts is an entry, the deprecated-name stubs included, which
// the root index never reaches.
const iconEsmConfig = {
  input: Object.fromEntries(iconFiles.map(name => [name, `src/${name}.ts`])),
  output: {
    dir: `${outputDir}/esm`,
    format: 'esm',
    sourcemap: true,
    entryFileNames: '[name].js'
  },
  plugins: [...plugins(false), barrelPlugin()]
};

// Per-icon CommonJS modules for consumers that resolve the `require` condition of
// exports["./*"] (Jest, webpack require()): dist/cjs/<Icon>.js with module.exports = <Icon>,
// the shape 4.2.3 shipped. The root package.json says "type": "module", so Node would parse
// these .js files as ESM; a nearer package.json scoped to dist/cjs marks them CommonJS so
// plain Node can require() them (and the dist/cjs/index.js that `main` points at) too.
const cjsScopePlugin = () => ({
  name: 'cjs-scope',
  writeBundle() {
    fs.writeFileSync(path.join(outputDir, 'cjs', 'package.json'), '{ "type": "commonjs" }\n');
  }
});

// Case-exact check of what was just built (hugeicons/hugeicons#41): the barrel referenced
// ./Grid2x2Icon.js while a stale macOS dist/ still held Grid2X2Icon.js. macOS resolves both,
// Linux does not. Everything here compares against readdirSync names, never existsSync,
// which is case-insensitive on macOS and would hide exactly this bug.
const verifyDistPlugin = () => ({
  name: 'verify-dist',
  async closeBundle() {
    const onDisk = (dir) => new Set(fs.existsSync(dir) ? fs.readdirSync(dir) : []);
    const esm = onDisk(path.join(outputDir, 'esm'));
    const cjs = onDisk(path.join(outputDir, 'cjs'));
    const types = onDisk(path.join(outputDir, 'types'));
    const failures = [];
    for (const entry of ['index.js', 'index.barrel.js', 'loader.web.js', 'loader.node.js', 'loader.native.js']) {
      const file = path.join(outputDir, 'esm', entry);
      if (!fs.existsSync(file)) { failures.push(`dist/esm/${entry} was not built`); continue; }
      const specs = new Set([...fs.readFileSync(file, 'utf8').matchAll(/(?:from|import\()\s*['"]\.\/([^'"]+)['"]/g)].map(m => m[1]));
      for (const spec of specs) {
        if (!esm.has(spec)) failures.push(`dist/esm/${entry} imports './${spec}' but dist/esm has no such file (case-exact)`);
      }
    }
    // The two root entries must keep their shapes; each one reverting has already broken a release.
    // dist/esm/index.js stays flat, with no imports at all: as a barrel it made Angular/esbuild
    // builds take tens of minutes (hugeicons/hugeicons#30, #55).
    const read = (entry) => { const f = path.join(outputDir, 'esm', entry); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''; };
    if (/^\s*(?:import|export)\b[^;]*\bfrom\s*['"]/m.test(read('index.js'))) {
      failures.push('dist/esm/index.js imports other modules; it must inline every icon (hugeicons/hugeicons#55)');
    }
    // dist/esm/index.barrel.js, which webpack resolves, stays pure re-exports over the per-icon
    // modules (hugeicons/hugeicons#34). JSDoc @deprecated notes and comments are allowed.
    const notReExports = read('index.barrel.js').split('\n')
      .filter(line => line.trim() && !/^export \{[^}]*\} from '\.\/[^']+\.js';$/.test(line) && !/^\s*(?:\/\/|\/\*\*?|\*)/.test(line));
    if (notReExports.length) failures.push(`dist/esm/index.barrel.js is not a pure re-export barrel (${notReExports.length} other lines, first: ${notReExports[0].slice(0, 80)})`);
    // Webpack and everything else must see the same root API: same names, same icon data.
    if (fs.existsSync(path.join(outputDir, 'esm', 'index.js')) && fs.existsSync(path.join(outputDir, 'esm', 'index.barrel.js'))) {
      const load = (entry) => import(pathToFileURL(path.resolve(outputDir, 'esm', entry)).href);
      const [flat, barrel] = await Promise.all([load('index.js'), load('index.barrel.js')]);
      const flatNames = Object.keys(flat).sort();
      const barrelNames = new Set(Object.keys(barrel));
      const onlyFlat = flatNames.filter(n => !barrelNames.has(n));
      const onlyBarrel = [...barrelNames].filter(n => !(n in flat));
      if (onlyFlat.length) failures.push(`${onlyFlat.length} exports only in dist/esm/index.js: ${onlyFlat.slice(0, 5).join(', ')}`);
      if (onlyBarrel.length) failures.push(`${onlyBarrel.length} exports only in dist/esm/index.barrel.js: ${onlyBarrel.slice(0, 5).join(', ')}`);
      const differ = flatNames.filter(n => barrelNames.has(n) && JSON.stringify(flat[n]) !== JSON.stringify(barrel[n]));
      if (differ.length) failures.push(`${differ.length} exports differ between index.js and index.barrel.js: ${differ.slice(0, 5).join(', ')}`);
    }
    if (!types.has('index.barrel.d.ts')) failures.push('dist/types/index.barrel.d.ts was not built; `/index.barrel` imports would be untyped (hugeicons/hugeicons#62)');
    for (const name of iconFiles) {
      if (!esm.has(`${name}.js`)) failures.push(`src/${name}.ts has no case-exact dist/esm/${name}.js`);
      if (!cjs.has(`${name}.js`)) failures.push(`src/${name}.ts has no case-exact dist/cjs/${name}.js`);
      if (!types.has(`${name}.d.ts`)) failures.push(`src/${name}.ts has no case-exact dist/types/${name}.d.ts`);
    }
    const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    const dirs = { esm, cjs, types };
    const check = (target, where) => {
      if (target && typeof target === 'object') { for (const [c, t] of Object.entries(target)) check(t, `${where}.${c}`); return; }
      const m = typeof target === 'string' && target.match(/^\.\/dist\/(esm|cjs|types)\/([^/]+)$/);
      if (m && !dirs[m[1]].has(m[2])) failures.push(`${where} -> ${target} does not exist (case-exact)`);
    };
    for (const [key, cond] of Object.entries(pkg.exports)) if (!key.includes('*')) check(cond, `exports["${key}"]`);
    for (const [key, targets] of Object.entries(pkg.typesVersions?.['*'] ?? {})) if (!key.includes('*')) targets.forEach(t => check(t, `typesVersions["${key}"]`));
    if (failures.length) {
      throw new Error(`dist verification failed (${failures.length}):\n  ` + failures.slice(0, 20).join('\n  ') + (failures.length > 20 ? `\n  … +${failures.length - 20} more` : ''));
    }
    console.log(`verify-dist: ${iconFiles.length} icons, ${esm.size} esm / ${cjs.size} cjs / ${types.size} types files, all specifiers and package.json targets resolve case-exactly`);
  }
});

const iconCjsConfig = {
  input: Object.fromEntries(iconFiles.map(name => [name, `src/${name}.ts`])),
  output: {
    dir: `${outputDir}/cjs`,
    format: 'cjs',
    exports: 'default',
    sourcemap: false,
    entryFileNames: '[name].js'
  },
  // Last config in the list, so verify-dist sees the complete dist/.
  plugins: [...plugins(false), cjsScopePlugin(), verifyDistPlugin()]
};

// IMPORTANT: Building 4500+ icons at once causes memory issues
// For now, we'll only build the main bundles
// Individual icon files can be built on-demand or in a separate process

// Check if we should build individual icons (via environment variable)
const shouldBuildIndividualIcons = process.env.BUILD_INDIVIDUAL_ICONS === 'true';

let exportConfig;

if (shouldBuildIndividualIcons) {
  // If explicitly requested, build a limited batch of icons
  const BATCH_SIZE = 100; // Build only first 100 icons to avoid memory issues
  const iconBatch = iconFiles.slice(0, BATCH_SIZE);
  
  console.log(`Building ${iconBatch.length} individual icons (out of ${iconFiles.length} total)...`);
  
  // Individual icon configurations (limited batch)
  const iconConfigs = iconBatch.map(iconName => ({
    input: `src/${iconName}.ts`,
    external: [/^\.\/types/],
    output: [
      {
        file: `${outputDir}/cjs/${iconName}.js`,
        format: 'cjs',
        sourcemap: false,
        exports: 'default',
        paths: {
          './types': './types.js'
        }
      },
      {
        file: `${outputDir}/esm/${iconName}.js`,
        format: 'esm',
        sourcemap: false,
        paths: {
          './types': './types.js'
        }
      }
    ],
    plugins: plugins(true)
  }));
  
  // Individual icon type configurations (limited batch)
  const iconTypeConfigs = iconBatch.map(iconName => ({
    input: `src/${iconName}.ts`,
    external: ['./types'],
    output: [
      {
        file: `dist/types/${iconName}.d.ts`,
        format: 'es'
      }
    ],
    plugins: [dts()]
  }));
  
  // Export with individual icons
  exportConfig = [
    indexConfig, 
    typesConfig, 
    typesModuleConfig,
    typesJsConfig, 
    loaderWebConfig, 
    loaderWebTypesConfig,
    loaderNodeConfig,
    loaderNodeTypesConfig,
    loaderNativeConfig,
    loaderNativeTypesConfig,
    iconEsmConfig,
    iconCjsConfig,
    ...iconConfigs, 
    ...iconTypeConfigs
  ];
} else {
  // Default: Only build main bundles (no individual icons)
  console.log('Building main bundles only. Set BUILD_INDIVIDUAL_ICONS=true to build individual icon files.');
  exportConfig = [
    indexConfig, 
    typesConfig, 
    typesModuleConfig,
    typesJsConfig,
    loaderWebConfig, 
    loaderWebTypesConfig,
    loaderNodeConfig,
    loaderNodeTypesConfig,
    loaderNativeConfig,
    loaderNativeTypesConfig,
    iconEsmConfig,
    iconCjsConfig
  ];
}

export default exportConfig;
