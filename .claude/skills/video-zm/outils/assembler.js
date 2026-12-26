// Colle des clips bout a bout en MP4 vertical (1080 x 1920, 30 images/s), ajoute voix, musique et sous-titres, regle le volume.
//   node assembler.js sortie.mp4 clip1.mp4 clip2.mp4@0-3.5 fin.mp4 [--voix voix.mp3] [--musique fond.mp3] [--sous-titres textes.srt]
// clip@debut-fin : ne garder que ces secondes. Le son propre des clips est garde s'il existe.
const path = require('path'), { spawnSync } = require('child_process');
const clips = [], o = {}, args = process.argv.slice(2), sortie = args.shift();
while (args.length) { const a = args.shift(); if (a.startsWith('--')) o[a.slice(2)] = args.shift(); else clips.push(a); }
if (!sortie || !clips.length) { console.error('Usage : node assembler.js sortie.mp4 clip1.mp4 clip2.mp4@0-3.5 [--voix f] [--musique f] [--sous-titres f.srt]'); process.exit(1); }
const lance = (cmd, a) => { const r = spawnSync(cmd, a, { encoding: 'utf8' }); if (r.error) { console.error(cmd + ' introuvable'); process.exit(1); } if (r.status) { console.error(r.stderr); process.exit(1); } return r.stdout.trim(); };
const sonde = (f, a) => lance('ffprobe', ['-v', 'error', ...a, '-of', 'csv=p=0', f]);
const entrees = [], filtres = [], bouts = []; let total = 0;
clips.forEach((c, i) => {
  const m = c.match(/^(.*)@([\d.]+)-([\d.]+)$/), f = m ? m[1] : c;
  const max = +sonde(f, ['-show_entries', 'format=duration']), de = m ? +m[2] : 0, d = Math.min(m ? +m[3] : max, max) - de;
  if (!(d > 0)) { console.error('Decoupe hors du clip :', c); process.exit(1); }
  entrees.push('-i', f); total += d;
  filtres.push(`[${i}:v]trim=${de}:${de + d},setpts=PTS-STARTPTS,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1,format=yuv420p[v${i}]`);
  filtres.push((sonde(f, ['-select_streams', 'a:0', '-show_entries', 'stream=index'])
    ? `[${i}:a]atrim=${de}:${de + d},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=${d},atrim=0:${d}`
    : `anullsrc=r=48000:cl=stereo,atrim=0:${d}`) + `[a${i}]`);
  bouts.push(`[v${i}][a${i}]`);
});
filtres.push(`${bouts.join('')}concat=n=${clips.length}:v=1:a=1[v][a]`);
let n = clips.length, v = '[v]', pistes = ['[a]'];
if (o.voix) { entrees.push('-i', o.voix); filtres.push(`[${n++}:a]aresample=48000,aformat=channel_layouts=stereo,volume=1.4[voix]`); pistes.push('[voix]'); }
if (o.musique) { entrees.push('-stream_loop', '-1', '-i', o.musique); filtres.push(`[${n++}:a]aresample=48000,aformat=channel_layouts=stereo,volume=${o.voix ? .18 : .6},afade=t=out:st=${Math.max(0, total - 1)}:d=1[mus]`); pistes.push('[mus]'); }
filtres.push(`${pistes.join('')}amix=inputs=${pistes.length}:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[son]`);
if (o['sous-titres']) {
  const p = path.relative('.', o['sous-titres']).replace(/\\/g, '/').replace(/([:'\[\],;])/g, '\\$1');
  const police = path.relative('.', path.join(__dirname, '../../../../fonts')).replace(/\\/g, '/');
  // Echelle ASS : hauteur 288. 11 = 73 px, marge basse 66 = 440 px (au-dessus des boutons des applis).
  filtres.push(`[v]subtitles=${p}:fontsdir=${police}:force_style='FontName=Inter,FontSize=11,Bold=1,PrimaryColour=&H00FFFFFF,OutlineColour=&H0020130C,BorderStyle=1,Outline=1.2,Shadow=0,Alignment=2,MarginV=66,MarginL=32,MarginR=32'[vs]`); v = '[vs]';
}
lance('ffmpeg', ['-y', '-loglevel', 'error', ...entrees, '-filter_complex', filtres.join(';'), '-map', v, '-map', '[son]', '-c:v', 'libx264', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', String(total), '-movflags', '+faststart', sortie]);
console.log('Termine :', sortie, total.toFixed(1) + ' s');
