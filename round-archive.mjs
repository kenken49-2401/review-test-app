// Personal, device-local session snapshots, never part of the GitHub history payload.
let database;
function open() {
  if (!database) database = new Promise((resolve, reject) => {
    const request = indexedDB.open("review-test-app:practice-results:v1", 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore("index", {keyPath:"id"}).createIndex("date", "endedAt");
      request.result.createObjectStore("details", {keyPath:"id"});
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => { db.close(); database = null; };
      resolve(db);
    };
    request.onerror = () => reject(request.error);
  }).catch(e => { database = null; throw e; });
  return database;
}
export async function saveRound(meta, items) {
  const db = await open();
  return new Promise((resolve,reject) => {
    const tx = db.transaction(["index","details"],"readwrite");
    tx.oncomplete = resolve;
    tx.onabort = tx.onerror = () => reject(tx.error);
    tx.objectStore("index").put(meta);
    tx.objectStore("details").put({id:meta.id,items});
  });
}
export async function listRounds() {
  const db = await open();
  return new Promise((resolve,reject) => {
    const req = db.transaction("index").objectStore("index").index("date").getAll();
    req.onsuccess = () => resolve(req.result.reverse()); req.onerror = () => reject(req.error);
  });
}
export async function readRound(id) {
  const db = await open();
  return new Promise((resolve,reject) => {
    const tx = db.transaction(["index","details"]);
    const meta = tx.objectStore("index").get(id), body = tx.objectStore("details").get(id);
    tx.oncomplete = () => resolve(meta.result && body.result && {...meta.result, items:body.result.items});
    tx.onabort = tx.onerror = () => reject(tx.error);
  });
}
