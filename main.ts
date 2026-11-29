const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const root = __dirname;
const vendorPath = path.join(root, 'vendor/makefun-game.ts');
const { transformSync } = require('@babel/core');
const transformTypeScript = require('@babel/plugin-transform-typescript');
const transformModules = require('@babel/plugin-transform-modules-commonjs');
const compiled = transformSync(fs.readFileSync(vendorPath, 'utf8'), {
  filename: vendorPath,
  babelrc: false,
  configFile: false,
  plugins: [transformTypeScript, transformModules],
}).code;
const vendor = new Module(vendorPath, module);
vendor.filename = vendorPath;
vendor.paths = Module._nodeModulePaths(path.dirname(vendorPath));
vendor._compile(compiled, vendorPath);
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
fs.mkdirSync(output, { recursive: true });
fs.cpSync(path.join(root, 'game'), path.join(output, 'game'), { recursive: true });
fs.cpSync(path.join(root, 'screenshots'), path.join(output, 'screenshots'), { recursive: true });
fs.writeFileSync(path.join(output, 'dossier.json'), vendor.exports.buildDossier(output, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
}));
