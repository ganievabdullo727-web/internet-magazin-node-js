import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { seed } from './seed.js';
const dataDir = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : fileURLToPath(new URL('../data/', import.meta.url));
const dataFile = path.join(dataDir, 'store.json');
fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(dataFile)) fs.writeFileSync(dataFile, JSON.stringify(seed(), null, 2));
let db = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
export const getDB = () => db;
// Synchronous, atomic local persistence: no database setup needed for the demo.
export function saveDB(next) {
  const temp = `${dataFile}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(next, null, 2));
  fs.renameSync(temp, dataFile);
  db = next;
}
export function updateDB(mutator) {
  const next = structuredClone(db);
  const result = mutator(next);
  saveDB(next);
  return result;
}
export function addActivity(db, text, type = 'update') {
  db.activity.unshift({ id: randomUUID(), text, date: new Date().toISOString(), type });
  db.activity = db.activity.slice(0, 40);
}
export const stockOf = (product) => product.variants.reduce((total, item) => total + item.stock, 0);
