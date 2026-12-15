import { blankLibrary, imageTypes, validateLibrary } from './model.mjs';
import { t } from './i18n.mjs';

const databaseName = 'modular-persona-builder';
const dataKey = 'library';

export function openStorage() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 2);
    request.onupgradeneeded = () => {
      const names = request.result.objectStoreNames;
      for (const name of ['data', 'files', 'handles']) if (!names.contains(name)) request.result.createObjectStore(name);
    };
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close();
      resolve(request.result);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error(t('error.otherTabOpen')));
  });
}

export function readLibrary(db) {
  return new Promise((resolve, reject) => {
    const request = db.transaction('data').objectStore('data').get(dataKey);
    request.onsuccess = () => resolve(request.result ?? { revision: 0, library: blankLibrary() });
    request.onerror = () => reject(request.error);
  });
}

export function writeLibrary(db, expectedRevision, library, files = new Map(), replace = false, removed = []) {
  validateLibrary(library);
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['data', 'files'], 'readwrite');
    const data = transaction.objectStore('data');
    const images = transaction.objectStore('files');
    const request = data.get(dataKey);
    const revision = expectedRevision + 1;
    let conflict = false;
    transaction.oncomplete = () => resolve(revision);
    transaction.onabort = () => reject(conflict
      ? new Error(t('error.otherTabSaved'))
      : transaction.error?.name === 'QuotaExceededError'
        ? new Error(t('error.quota'))
        : transaction.error ?? new Error(t('error.saveFailed')));
    request.onsuccess = () => {
      if ((request.result?.revision ?? 0) !== expectedRevision) {
        conflict = true;
        transaction.abort();
        return;
      }
      if (replace) images.clear();
      for (const id of removed) images.delete(id);
      for (const [id, file] of files) images.put(file, id);
      data.put({ library, revision }, dataKey);
    };
  });
}

export function readImage(db, id) {
  return new Promise((resolve, reject) => {
    const request = db.transaction('files').objectStore('files').get(id);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function dataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function exportBackup(library, getImage) {
  const files = [];
  for (const { id } of library.images) {
    const file = await getImage(id);
    if (!file) throw new Error(t('error.backupImageMissing'));
    files.push({ id, full: await dataUrl(file.full), thumbnail: await dataUrl(file.thumbnail) });
  }
  return new Blob([JSON.stringify({ schemaVersion: 1, library, files })], { type: 'application/json' });
}

function decodeImage(value, type) {
  const prefix = `data:${type};base64,`;
  if (typeof value !== 'string' || !value.startsWith(prefix)) throw new Error(t('error.backupBadImage'));
  const data = Uint8Array.from(atob(value.slice(prefix.length)), char => char.charCodeAt(0));
  return new Blob([data], { type });
}

export async function importBackup(file) {
  const backup = JSON.parse(await file.text());
  if (backup?.schemaVersion !== 1) throw new Error(t('error.backupVersion'));
  validateLibrary(backup.library);
  if (!Array.isArray(backup.files) || backup.files.length !== backup.library.images.length) {
    throw new Error(t('error.backupNoFiles'));
  }
  const types = new Map(backup.library.images.map(image => [image.id, image.type]));
  const files = new Map();
  for (const item of backup.files) {
    const type = types.get(item?.id);
    if (!type || files.has(item.id)) throw new Error(t('error.backupBadLinks'));
    const full = decodeImage(item.full, type);
    const thumbnail = decodeImage(item.thumbnail, type);
    for (const blob of [full, thumbnail]) {
      const bitmap = await createImageBitmap(blob);
      bitmap.close();
    }
    files.set(item.id, { full, thumbnail });
  }
  return { library: backup.library, files };
}

function resize(bitmap, limit, type) {
  const ratio = Math.min(1, limit / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
  canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob(
    blob => blob ? resolve(blob) : reject(new Error(t('error.compress'))), type, 0.85,
  ));
}

export async function optimizeImage(source) {
  const bitmap = await createImageBitmap(source);
  try {
    const type = source.type === 'image/jpeg' ? source.type : 'image/webp';
    const full = await resize(bitmap, 1440, type);
    if (!imageTypes.includes(full.type)) throw new Error(t('error.imageFormat'));
    return { full, thumbnail: await resize(bitmap, 160, full.type) };
  } finally { bitmap.close(); }
}

// 페르소나별로 마지막에 연 이미지 폴더를 기억한다. 폴더 핸들은 백업에 들어가지 않는다.
export function saveFolderHandle(db, personaId, handle) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('handles', 'readwrite');
    transaction.objectStore('handles').put(handle, personaId);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

export function readFolderHandle(db, personaId) {
  return new Promise((resolve, reject) => {
    const request = db.transaction('handles').objectStore('handles').get(personaId);
    request.onsuccess = () => resolve(request.result ?? null);
    request.onerror = () => reject(request.error);
  });
}

// 브라우저가 공간이 부족할 때 이 사이트 데이터를 지우지 않도록 요청하고, 사용량을 알려 준다.
export async function storageInfo(askToKeep = false) {
  const storage = navigator.storage;
  if (!storage?.estimate) return null;
  let kept = await storage.persisted?.() ?? false;
  if (!kept && askToKeep && storage.persist) kept = await storage.persist().catch(() => false);
  const { usage = 0, quota = 0 } = await storage.estimate();
  return { usage, quota, kept };
}
