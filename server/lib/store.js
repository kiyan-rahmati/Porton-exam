import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(here, "../../data");
const files = {
  users: path.join(dataDir, "users.json"),
  exams: path.join(dataDir, "exams.json"),
  questions: path.join(dataDir, "questions.json"),
  results: path.join(dataDir, "results.json"),
  settings: path.join(dataDir, "settings.json"),
};

const defaults = {
  users: [],
  exams: [],
  questions: [],
  results: [],
  settings: { appName: "Proton Exam", schemaVersion: 1 },
};

export async function initializeStore() {
  await fs.mkdir(dataDir, { recursive: true });
  for (const [key, file] of Object.entries(files)) {
    try { await fs.access(file); }
    catch { await writeJson(file, defaults[key]); }
  }
}

async function readJson(file, fallback) {
  try { return JSON.parse(await fs.readFile(file, "utf8")); }
  catch (error) {
    if (error.code === "ENOENT") return structuredClone(fallback);
    throw new Error(`Invalid JSON database file: ${path.basename(file)}`);
  }
}
async function writeJson(file, value) {
  const temp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(temp, JSON.stringify(value, null, 2), { mode: 0o600 });
  await fs.rename(temp, file);
}
export async function readCollection(name) {
  if (!files[name]) throw new Error("Unknown collection");
  return readJson(files[name], defaults[name]);
}
export async function writeCollection(name, value) {
  if (!files[name]) throw new Error("Unknown collection");
  return writeJson(files[name], value);
}
