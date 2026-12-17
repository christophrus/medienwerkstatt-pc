// Erzeugt die Stimmen von Ilona und Klaus mit ElevenLabs (nur auf dem Entwickler-Rechner).
//   node tools/vertonen.mjs proben          Stimmproben aufnehmen (tools/stimmproben/, nicht im Git)
//   node tools/vertonen.mjs q0              nur zählen, was Station 0 kosten würde
//   node tools/vertonen.mjs q0 --los        fehlende Aufnahmen für Station 0 erzeugen
// Der Schlüssel steht in der Umgebungsvariable ELEVENLABS_API_KEY oder in .env (nicht im Git).
// Schon vorhandene Aufnahmen (gleicher Text, gleiche Stimme) kosten nichts noch einmal.
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HIER = dirname(fileURLToPath(import.meta.url));
const APP = join(HIER, '..', 'app');
const ZIEL = join(APP, 'src', 'stimmen');
const PROBEN = join(HIER, 'stimmproben');
const LISTE = join(ZIEL, 'aufnahmen.json');
const K = JSON.parse(readFileSync(join(HIER, 'stimmen.json'), 'utf8'));

if (!process.env.ELEVENLABS_API_KEY && existsSync(join(HIER, '..', '.env'))) process.loadEnvFile(join(HIER, '..', '.env'));

/** Was wirklich gesprochen wird: Der Name aus dem Profil kommt in keiner Aufnahme vor. */
function gesprochen(text) {
  const t = K.ohneName.reduce((x, [a, b]) => x.replaceAll(a, b), text);
  if (t.includes('{')) throw new Error(`Für diesen Text fehlt eine Fassung ohne Namen (stimmen.json, ohneName): ${text}`);
  return t;
}

function auftrag(figur, text, stimme) {
  const body = { text: gesprochen(text), model_id: K.modell, voice_settings: K.figuren[figur].einstellungen };
  const datei = `${figur}-${createHash('sha256').update(JSON.stringify([stimme, K.format, body])).digest('hex').slice(0, 16)}.mp3`;
  return { figur, text, stimme, body, datei };
}

async function nimmAuf(a, ordner) {
  const ziel = join(ordner, a.datei);
  if (existsSync(ziel)) return 0;
  const probe = join(PROBEN, a.datei);
  if (existsSync(probe)) { copyFileSync(probe, ziel); return 0; }
  if (!process.env.ELEVENLABS_API_KEY) throw new Error('ELEVENLABS_API_KEY fehlt');
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${a.stimme}?output_format=${K.format}`, {
    method: 'POST',
    headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(a.body),
  });
  if (!r.ok) throw new Error(`ElevenLabs ${r.status}: ${(await r.text()).slice(0, 400)}`);
  writeFileSync(ziel, Buffer.from(await r.arrayBuffer()));
  return Number(r.headers.get('character-cost') ?? a.body.text.length);
}

const [was, los] = process.argv.slice(2);

if (was === 'proben') {
  mkdirSync(PROBEN, { recursive: true });
  const fertig = [];
  for (const [figur, p] of Object.entries(K.proben)) {
    for (const [name, stimme] of Object.entries(p.stimmen)) {
      const a = auftrag(figur, p.text, stimme);
      try {
        console.log(`${figur} · ${name}: ${await nimmAuf(a, PROBEN)} Credits`);
        fertig.push({ figur, name, stimme, text: p.text, datei: a.datei });
      } catch (e) { console.log(`${figur} · ${name}: ${e.message}`); }
    }
  }
  writeFileSync(join(PROBEN, 'proben.json'), JSON.stringify(fertig, null, 2));
} else if (/^q\d+$/.test(was ?? '')) {
  const { runnerImport } = await import(pathToFileURL(join(APP, 'node_modules/vite/dist/node/index.js')).href);
  const { module } = await runnerImport(join(APP, 'src/core/sprechtexte.ts'), { root: APP, configFile: false, logLevel: 'error' });
  const texte = module.sprechtexte(was);
  const alle = texte.map((t) => auftrag(t.figur, t.text, K.figuren[t.figur].stimme));
  const neu = alle.filter((a) => !existsSync(join(ZIEL, a.datei)) && !existsSync(join(PROBEN, a.datei)));
  const zeichen = (l) => l.reduce((n, a) => n + a.body.text.length, 0);
  console.log(`Station ${was}: ${alle.length} Texte, ${zeichen(alle)} Zeichen. Neu aufzunehmen: ${neu.length} Texte, ${zeichen(neu)} Zeichen.`);
  if (los === '--los') {
    const offen = Object.entries(K.figuren).filter(([, f]) => !f.stimme).map(([n]) => n);
    if (offen.length) throw new Error(`Noch keine Stimme gewählt für: ${offen.join(', ')} (tools/stimmen.json)`);
    let liste = JSON.parse(readFileSync(LISTE, 'utf8'));
    let summe = 0;
    for (const a of alle) {
      summe += await nimmAuf(a, ZIEL);
      // Nach jeder Aufnahme sichern: Bricht es ab (Guthaben leer), geht nichts verloren
      liste = [...liste.filter((x) => x.figur !== a.figur || x.text !== a.text), { figur: a.figur, text: a.text, datei: a.datei }];
      writeFileSync(LISTE, `${JSON.stringify(liste, null, 2)}\n`);
    }
    const gebraucht = new Set(liste.map((x) => x.datei));
    for (const f of readdirSync(ZIEL)) if (f.endsWith('.mp3') && !gebraucht.has(f)) rmSync(join(ZIEL, f));
    console.log(`Fertig. Verbraucht: ${summe} Credits.`);
  }
} else {
  console.log('Aufruf: node tools/vertonen.mjs proben | q0 [--los]');
}
