/**
 * Build: bundles the ES modules into a single self-contained HTML file.
 *
 * The game ships as one file so it can be dropped anywhere — a static host, a
 * phone home screen, an artifact — with no server and no toolchain. During
 * development the same modules are loaded natively by the browser, so this
 * script only strips the module syntax and concatenates in dependency order.
 *
 * Zero dependencies on purpose.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(join(root, p), 'utf8');

/** Dependency order. Everything is top-level, so order is the only contract. */
export const ORDER = [
  'src/data/tissues.js',
  'src/data/body.js',
  'src/data/physique.js',
  'src/data/reagents.js',
  'src/data/enciclopedia.js',
  'src/data/routes.js',
  'src/data/glossary.js',
  'src/data/progression.js', 'src/data/story.js',
  'src/data/symptoms.js',
  'src/engine/constants.js',
  'src/engine/compound.js',
  'src/engine/distribution.js',
  'src/engine/subject.js',
  'src/engine/simulate.js',
  'src/game/qualities.js',
  'src/game/difficulty.js',
  'src/game/progression.js',
  'src/game/clauses.js',
  'src/data/jobs.js',
  'src/game/contracts.js',
  'src/game/events.js',
  'src/ui/common.js',
  'src/ui/copiar.js',
  'src/ui/atras.js',
  'src/game/calendar.js',
  'src/game/mail.js',
  'src/game/staff.js',
  'src/game/subjects.js',
  'src/game/storage.js',
  'src/game/state.js',
  'src/game/formulas.js',
  'src/game/report.js',
  'src/game/runs.js',
  'src/ui/scene.js',
  'src/ui/turno.js',
  'src/ui/arranque.js',
  'src/ui/home.js',
  'src/ui/case.js',
  'src/ui/bench.js',
  'src/ui/vademecum.js',
  'src/ui/figure.js',
  'src/ui/balance.js',
  'src/ui/monitor.js',
  'src/ui/office.js',
  'src/ui/lab.js',
  'src/ui/intro.js',
];

/** Remove module syntax. Imports resolve to names already in scope once bundled. */
export function stripModuleSyntax(source) {
  return source
    .replace(/^\s*import[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^\s*export\s+(const|let|function|class|async function)\s/gm, '$1 ')
    .replace(/^\s*export\s*\{[^}]*\};?\s*$/gm, '')
    .trim();
}

/** Inline the pixel fonts as base64 so the build stays a single file. */
function styles() {
  const font = (w) => readFileSync(join(root, `src/ui/fonts/${w === 700 ? 'Jersey10' : 'VT323'}-400.woff2`)).toString('base64');
  return read('src/ui/styles.css')
    .replace('__FONT_400__', () => font(400))
    .replace('__FONT_700__', () => font(700));
}

export function bundle() {
  const body = ORDER.map((f) => `/* ${'='.repeat(6)} ${f} ${'='.repeat(6)} */\n` +
    stripModuleSyntax(read(f))).join('\n\n');
  const boot = [
    '', '', 'const habia = cargar();',
    'while (G.candidatos.length < 4) G.candidatos.push(nuevoCandidato());',
    'reponerOfertas();',
    'if (G.activo && !G.vence) G.vence = sumarDias(G.fecha, 52);',
    // the handset is handed over once, with the opening transfer in it
    'if (!G.arrancado) { G.arrancado = 1; primerCorreo(); guardar(); }',
    'renderExp(); renderBanco(); renderSuj(); renderOfi(); renderInf();',
    'renderCorreo(); renderPlata(); renderPruebas(); renderLab();',
    'ir(G.app && G.app !== "s-inicio" ? "s-inicio" : "s-inicio");', 'arrancar();', 'apertura(habia);', ''
  ].join('\n');
  // the replacements are functions on purpose: a plain string would let the
  // code's own $$ and $1 be read as replacement patterns and silently mangle it
  return read('src/ui/shell.html')
    .replace('__STYLES__', () => '<style>\n' + styles() + '</style>')
    .replace('__SCRIPT__', () => '<script>\n' + body + boot + '</script>');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  mkdirSync(join(root, 'dist'), { recursive: true });
  const out = bundle();
  writeFileSync(join(root, 'dist', 'index.html'), out);
  console.log(`dist/index.html — ${(out.length / 1024).toFixed(1)} KB`);
}
