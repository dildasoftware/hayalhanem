/**
 * API production build'i.
 *
 * tsc yalnızca tip kontrolü yapar; çıktıyı esbuild üretir. Sebep: @hayalhanem/shared
 * derlenmemiş TypeScript'tir, node onu çalışma anında yükleyemez. Bu yüzden pakete gömülür.
 * npm bağımlılıkları dışarıda (external) kalır.
 */
import { build } from 'esbuild';
import { cpSync, readFileSync, rmSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const external = Object.keys(pkg.dependencies).filter((d) => d !== '@hayalhanem/shared');

rmSync('dist', { recursive: true, force: true });

await build({
  entryPoints: ['src/index.ts'],
  outfile: 'dist/index.js',
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'cjs',
  sourcemap: true,
  external,
});

// mailService şablonları __dirname/templates altında arar
cpSync('src/services/mail/templates', 'dist/templates', { recursive: true });

console.log('✓ dist/index.js ve e-posta şablonları hazır');
