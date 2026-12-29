// What this browser remembers: small settings in localStorage, the island itself in IndexedDB.
const PREFIX = 'sip-islands.';

export const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(PREFIX + key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch { /* storage is full or switched off */ } },
};

const settled = request => new Promise((resolve, reject) => { request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });

async function shelf(mode) {
  const open = indexedDB.open('sip-islands', 1);
  open.onupgradeneeded = () => open.result.createObjectStore('islands');
  return (await settled(open)).transaction('islands', mode).objectStore('islands');
}

/** The island of the last visit, or null. */
export async function recall() { try { return await settled((await shelf('readonly')).get('last')) || null; } catch { return null; } }
export async function keep(island) { try { await settled((await shelf('readwrite')).put(island, 'last')); return true; } catch { return false; } }
