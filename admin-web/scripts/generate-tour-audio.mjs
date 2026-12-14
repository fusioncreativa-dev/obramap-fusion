import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const dataPath = path.join(rootDir, "src", "admin", "lib", "tour-data.json");
const outDir = path.join(rootDir, "public", "tour-audio");
const envPath = path.join(rootDir, ".env.local");

// Cargar GOOGLE_TTS_API_KEY desde .env.local si no viene en process.env
if (!process.env.GOOGLE_TTS_API_KEY && fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (key === "GOOGLE_TTS_API_KEY" && val) {
      process.env.GOOGLE_TTS_API_KEY = val;
    }
  }
}

const apiKey = process.env.GOOGLE_TTS_API_KEY;
if (!apiKey) {
  console.error(
    [
      "Falta GOOGLE_TTS_API_KEY.",
      "1. Habilitá Cloud Text-to-Speech API en Google Cloud Console.",
      "2. Creá una clave de API en Credenciales.",
      "3. Agregá GOOGLE_TTS_API_KEY=tu_clave en admin-web/.env.local",
    ].join("\n"),
  );
  process.exit(1);
}

const force = process.argv.includes("--force");
const sections = JSON.parse(fs.readFileSync(dataPath, "utf8"));
fs.mkdirSync(outDir, { recursive: true });

// Voces masculinas en español ordenadas de más natural/cálida a fallback estándar
const VOICES = [
  { languageCode: "es-US", name: "es-US-Chirp3-HD-Fenrir" },
  { languageCode: "es-US", name: "es-US-Neural2-B" },
  { languageCode: "es-US", name: "es-US-Wavenet-B" },
];

async function synthesize(text) {
  let lastError = null;
  for (const voice of VOICES) {
    const res = await fetch(
      `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: { text },
          voice,
          audioConfig: {
            audioEncoding: "MP3",
            speakingRate: 1.0,
          },
        }),
      },
    );
    if (res.ok) {
      const json = await res.json();
      return { buffer: Buffer.from(json.audioContent, "base64"), voice: voice.name };
    }
    const errText = await res.text();
    lastError = `${voice.name}: ${res.status} ${errText}`;
  }
  throw new Error(lastError);
}

let generated = 0;
let skipped = 0;

for (const sec of sections) {
  for (let i = 0; i < sec.steps.length; i++) {
    const step = sec.steps[i];
    const fileName = `${sec.id}-${i + 1}.mp3`;
    const filePath = path.join(outDir, fileName);

    if (!force && fs.existsSync(filePath)) {
      skipped++;
      continue;
    }

    const parts = [];
    if (i === 0) parts.push(`Sección ${sec.label}.`);
    parts.push(`${step.title}.`);
    parts.push(step.description);
    if (step.tip) parts.push(`Consejo: ${step.tip}`);

    const text = parts.join(" ");
    const { buffer, voice } = await synthesize(text);
    fs.writeFileSync(filePath, buffer);
    generated++;
    console.log(`✓ ${fileName} (${voice})`);
  }
}

console.log(`\nListo: ${generated} audios generados, ${skipped} ya existían en public/tour-audio/`);
