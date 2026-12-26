// Transforme une page HTML animee en MP4 vertical (1080 x 1920, 30 images/s), ou en images cles.
//   node rendu.js page.html sortie.mp4 [--son musique.mp3]
//   node rendu.js page.html dossier --images 1,5,9
// La page definit window.DUREE (secondes) et window.dessiner(t).
const path = require('path'), fs = require('fs'), { spawn, execSync } = require('child_process'), { pathToFileURL } = require('url');
let pw;
try { pw = require('playwright'); }
catch { pw = require(path.join(execSync('npm root -g').toString().trim(), 'playwright')); }
const [page, sortie, ...opts] = process.argv.slice(2);
const opt = n => { const i = opts.indexOf(n); return i < 0 ? null : opts[i + 1]; };
if (!page || !sortie) { console.error('Usage : node rendu.js page.html sortie.mp4 [--son fichier] | dossier --images 1,5,9'); process.exit(1); }
const FPS = 30;
(async () => {
  const b = await pw.chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => { console.error('Erreur dans la page :', e.message); process.exitCode = 1; });
  await p.goto(pathToFileURL(path.resolve(page)).href);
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
  await b.close();
  if (!process.exitCode) console.log('Termine :', sortie);
})();
