import { openDB } from "idb";

const DB_NAME = "SPXParcelDB";
const STORE_NAME = "parcels";

// Initialize DB
export async function initDB() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id", autoIncrement: true });
      }
    },
  });
}

// Add parcel
export async function addParcel(parcel) {
  const db = await initDB();
  await db.add(STORE_NAME, parcel);
}

// Get all parcels
export async function getAllParcels() {
  const db = await initDB();
  return db.getAll(STORE_NAME);
}

// Clear all parcels
export async function clearParcels() {
  const db = await initDB();
  await db.clear(STORE_NAME);
}

// Delete single parcel by id
export async function delParcel(id) {
  const db = await initDB(); // ✅ use initDB instead of undefined getDB
  const tx = db.transaction(STORE_NAME, "readwrite");
  await tx.objectStore(STORE_NAME).delete(id);
  await tx.done;
}
