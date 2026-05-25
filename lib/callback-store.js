import { promises as fs } from "node:fs";
import path from "node:path";

const STORE_PATH = path.join(process.cwd(), "data", "callbacks.json");

async function readStore() {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

async function writeStore(entries) {
  await fs.mkdir(path.dirname(STORE_PATH), { recursive: true });
  await fs.writeFile(STORE_PATH, JSON.stringify(entries, null, 2));
}

export async function appendCallback(payload) {
  const entries = await readStore();
  const entry = {
    id: crypto.randomUUID(),
    receivedAt: new Date().toISOString(),
    payload,
  };
  entries.unshift(entry);
  await writeStore(entries.slice(0, 100));
  return entry;
}

export async function listCallbacks() {
  return readStore();
}
