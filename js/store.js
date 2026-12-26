// Saving on this device, in IndexedDB.
//
// Updates must never lose saved data:
// - Every record has a version, `v`. When the format changes, raise
//   RECORD_VERSION and add a step to migrate().
// - Raise DB_VERSION only to ADD a store. Never delete or empty one.
const DB_NAME = "santadelivery"; // unique to this app: our apps share one web address
const DB_VERSION = 1;
const STORE = "items";
export const RECORD_VERSION = 2;

/** Bring a record from any older version up to date. */
export function migrate(rec) {
  const r = { ...rec };
  if (r.v === 1) { r.lang = "en"; r.v = 2; } // languages added in version 1.1
  return r;
}

let dbPromise = null;
function openDb() {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "id" });
    };
    req.onsuccess = () => {
      // If a newer version opens in another tab, let it upgrade.
      req.result.onversionchange = () => { req.result.close(); dbPromise = null; };
      resolve(req.result);
    };
    req.onerror = () => { dbPromise = null; reject(req.error); };
  });
  return dbPromise;
}

async function run(mode, action) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = action(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
}

export async function loadAll() {
  return (await run("readonly", (s) => s.getAll())).map(migrate);
}

/** Save a record. It needs an `id`, e.g. crypto.randomUUID(). */
export async function save(rec) {
  navigator.storage?.persist?.().catch(() => {}); // ask the browser to keep our data
  await run("readwrite", (s) => s.put({ ...rec, v: RECORD_VERSION }));
}

export async function remove(id) {
  await run("readwrite", (s) => s.delete(id));
}
