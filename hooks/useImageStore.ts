/**
 * IndexedDB 图像存储：把大体积 Base64 图像从 localStorage 中剥离，避免配额溢出。
 * key 命名空间约定：
 *   img:shot:{shotId}:master   单镜 3x3 母图
 *   img:shot:{shotId}:s{n}     单机位切图（n = 逻辑机位索引 0-8）
 *   img:asset:{assetId}        资产参考图
 */

const DB_NAME = 'omni-director-images';
const DB_VERSION = 1;
const STORE = 'images';

let dbPromise: Promise<IDBDatabase> | null = null;

const openDB = (): Promise<IDBDatabase> => {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB 不可用'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) {
        req.result.createObjectStore(STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
};

export const imageStorePut = async (key: string, dataUrl: string): Promise<void> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(dataUrl, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
};

export const imageStoreGet = async (key: string): Promise<string | undefined> => {
  try {
    const db = await openDB();
    return await new Promise<string | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).get(key);
      req.onsuccess = () => resolve(req.result as string | undefined);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return undefined;
  }
};

export const imageStoreDelete = async (key: string): Promise<void> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

/** 稳定的图像存储 key 命名空间（派生自对象自身 id，刷新后仍可还原）。 */
export const imgKey = {
  shotMaster: (shotId: string) => `img:shot:${shotId}:master`,
  shotSlice: (shotId: string, idx: number) => `img:shot:${shotId}:s${idx}`,
  asset: (assetId: string) => `img:asset:${assetId}`,
};
