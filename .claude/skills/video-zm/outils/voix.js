// A partir des repliques enregistrees : une piste voix, les sous-titres et le mouvement des bouches.
//   node voix.js videos/01.json    ->  videos/01-voix.wav, videos/01.srt, videos/01-bouches.js
// 01.json : [{ "qui": "cuisinier", "de": 0.3, "fichier": "01-a.mp3", "texte": "Allo ?" }, ...]   (fichier : relatif au json)
// Dans la page : <script src="01-bouches.js"></script>, puis bouche('cuisinier', t) donne l'ouverture de 0 a 1.
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const src = process.argv[2]; if (!src) { console.error('Usage : node voix.js videos/01.json'); process.exit(1); }
const FPS = 30, HZ = 48000, PAS = HZ / FPS, base = src.replace(/\.json$/, ''), rep = JSON.parse(fs.readFileSync(src, 'utf8')).sort((a, b) => a.de - b.de);
const temps = s => new Date(Math.round(s * 1000)).toISOString().slice(11, 23).replace('.', ',');
const sons = rep.map(r => {
  // Silences de debut et de fin retires, volume egalise entre les voix.
  const nets = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-2';
  const x = spawnSync('ffmpeg', ['-v', 'error', '-i', path.join(path.dirname(src), r.fichier), '-af', nets, '-ar', HZ, '-ac', 1, '-f', 's16le', '-'], { maxBuffer: 1 << 28 });
  if (x.error || x.status || !x.stdout.length) { console.error('Son illisible :', r.fichier, String(x.stderr || x.error)); process.exit(1); }
  return new Int16Array(x.stdout.buffer.slice(x.stdout.byteOffset, x.stdout.byteOffset + (x.stdout.length & ~1)));
});
const fin = Math.max(...rep.map((r, i) => r.de + sons[i].length / HZ)), mix = new Float32Array(Math.ceil(fin * HZ) + HZ / 5), bouches = {}, srt = []; let n = 1;
rep.forEach((r, i) => {
  const s = sons[i], d0 = Math.round(r.de * HZ), duree = s.length / HZ, b = bouches[r.qui] ||= Array(Math.ceil(fin * FPS) + 6).fill(0), vol = [];
  for (let k = 0; k < s.length; k++) mix[d0 + k] += s[k];
  for (let k = 0; k < s.length; k += PAS) { let e = 0, m = Math.min(PAS, s.length - k); for (let j = 0; j < m; j++) e += s[k + j] ** 2; vol.push(Math.sqrt(e / m)); }
  const max = Math.max(...vol); vol.forEach((v, k) => { const f = Math.round(r.de * FPS) + k; b[f] = Math.max(b[f] || 0, +Math.min(1, v / max * 1.3).toFixed(2)); });
  // Sous-titres : 5 mots au plus, duree proportionnelle au nombre de lettres. La ponctuation isolee reste avec son mot.
  const mots = r.texte.replace(/ ([?!:;»])/g, '\u00a0$1').split(' '), blocs = [];
  while (mots.length) { const g = []; while (mots.length && g.length < 5) { g.push(mots.shift()); if (/[.?!…]$/.test(g.at(-1))) break; } blocs.push(g.join(' ')); }
  const tot = blocs.join('').length; let t = r.de;
  for (const g of blocs) { const d = duree * g.length / tot; srt.push(`${n++}\n${temps(t)} --> ${temps(t + d)}\n${g}\n`); t += d; }
  const suiv = rep[i + 1]; console.log(`${r.qui} : ${r.de.toFixed(2)} -> ${(r.de + duree).toFixed(2)} s${suiv && suiv.de < r.de + duree ? '   ATTENTION : chevauche la replique suivante' : ''}`);
});
const pcm = Buffer.alloc(mix.length * 2); mix.forEach((v, k) => pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v))), k * 2));
const w = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 's16le', '-ar', HZ, '-ac', 1, '-i', '-', base + '-voix.wav'], { input: pcm }); if (w.status) { console.error(String(w.stderr)); process.exit(1); }
fs.writeFileSync(base + '.srt', srt.join('\n'));
fs.writeFileSync(base + '-bouches.js', `window.BOUCHES = ${JSON.stringify(bouches)};\nwindow.bouche = (qui, t) => (BOUCHES[qui] || [])[Math.round(t * ${FPS})] || 0;\n`);
console.log('Termine :', base, fin.toFixed(1) + ' s');
