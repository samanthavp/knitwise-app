import { openDB } from 'idb';

const DB_NAME = 'knitwise-db';
const DB_VERSION = 1;

async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('patterns')) {
        db.createObjectStore('patterns', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'key' });
      }
    },
  });
}

// ---- Pattern CRUD ----

export async function savePattern(pattern) {
  const db = await getDB();
  await db.put('patterns', { ...pattern, lastModified: Date.now() });
}

export async function saveAllPatterns(patterns) {
  const db = await getDB();
  const tx = db.transaction('patterns', 'readwrite');
  for (const p of patterns) {
    await tx.store.put({ ...p, lastModified: Date.now() });
  }
  await tx.done;
}

export async function loadPatterns() {
  const db = await getDB();
  return db.getAll('patterns');
}

export async function deletePattern(id) {
  const db = await getDB();
  await db.delete('patterns', id);
}

// ---- Settings ----

export async function saveSetting(key, value) {
  const db = await getDB();
  await db.put('settings', { key, value });
}

export async function loadSetting(key) {
  const db = await getDB();
  const result = await db.get('settings', key);
  return result?.value ?? null;
}

// ---- Backup / Export ----

export async function exportAllData() {
  const db = await getDB();
  const patterns = await db.getAll('patterns');
  const settings = await db.getAll('settings');
  return {
    version: 1,
    appName: 'KnitWise',
    exportedAt: new Date().toISOString(),
    patterns,
    settings,
  };
}

export async function importData(data) {
  if (!data?.patterns) throw new Error('Invalid backup file — missing patterns array');
  const db = await getDB();
  const tx = db.transaction('patterns', 'readwrite');
  for (const p of data.patterns) {
    await tx.store.put(p);
  }
  await tx.done;
  return data.patterns.length;
}