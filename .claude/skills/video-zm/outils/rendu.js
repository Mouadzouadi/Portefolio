// Transforme une page HTML animee en MP4 vertical (1080 x 1920, 30 images/s), ou en images cles.
//   node rendu.js page.html sortie.mp4 [--son musique.mp3]
//   node rendu.js page.html dossier --images 1,5,9
// La page definit window.DUREE (secondes) et window.dessiner(t).
const path = require('path'), fs = require('fs'), { spawn, execSync } = require('child_process'), http = require('http');
let pw;
try { pw = require('playwright'); }
catch { pw = require(path.join(execSync('npm root -g').toString().trim(), 'playwright')); }
const [page, sortie, ...opts] = process.argv.slice(2);
const opt = n => { const i = opts.indexOf(n); return i < 0 ? null : opts[i + 1]; };
if (!page || !sortie) { console.error('Usage : node rendu.js page.html sortie.mp4 [--son fichier] | dossier --images 1,5,9'); process.exit(1); }
const FPS = 30;
(async () => {
  // Petit serveur local (racine = dossier parent de la page) : necessaire aux modules 3D.
  const racine = path.dirname(path.dirname(path.resolve(page))), types = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
  const srv = http.createServer((q, r) => {
    const f = path.join(racine, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(racine + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.writeHead(404).end();
    r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await pw.chromium.launch({ args: process.platform === 'linux' ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => { console.error('Erreur dans la page :', e.message); process.exitCode = 1; });
  await p.goto(`http://127.0.0.1:${srv.address().port}/${path.relative(racine, path.resolve(page)).split(path.sep).map(encodeURIComponent).join('/')}`);
  await p.waitForFunction(() => window.dessiner && window.DUREE, null, { timeout: 60000 });
  await p.evaluate(() => document.fonts.ready);
  const image = async (t, type) => { await p.evaluate(t => window.dessiner(t), t); return p.screenshot(type === 'png' ? {} : { type: 'jpeg', quality: 95 }); };
  if (opt('--images')) {
    fs.mkdirSync(sortie, { recursive: true });
    for (const t of opt('--images').split(',').map(Number)) fs.writeFileSync(path.join(sortie, `image-${t}s.png`), await image(t, 'png'));
  } else {
    fs.mkdirSync(path.dirname(path.resolve(sortie)), { recursive: true });
    const duree = await p.evaluate(() => window.DUREE), son = opt('--son');
    const f = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', FPS, '-i', '-',
      ...(son ? ['-i', son, '-c:a', 'aac', '-b:a', '192k'] : []),
      '-vf', 'scale=out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-crf', '18', '-t', String(duree), '-movflags', '+faststart', sortie], { stdio: ['pipe', 'inherit', 'inherit'] });
    f.on('error', () => { console.error('ffmpeg introuvable : installez-le puis relancez.'); process.exit(1); });
    const fin = new Promise(r => f.on('close', r));
    for (let i = 0; i < Math.round(duree * FPS); i++) if (!f.stdin.write(await image(i / FPS))) await new Promise(r => f.stdin.once('drain', r));
    f.stdin.end();
    if (await fin) process.exitCode = 1;
  }
  await b.close(); srv.close();
  if (!process.exitCode) console.log('Termine :', sortie);
})();
