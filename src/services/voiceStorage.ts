import type { SavedAudioMetadata, VoicePersonaId } from '../types/domain';

export const VOICE_DB_NAME = 'reality_quest_voice_recordings_v1';
export const VOICE_STORE_NAME = 'recordings';
const VOICE_DB_VERSION = 1;

interface StoredRecordingRow extends SavedAudioMetadata {
  blob: Blob;
}

export interface StorageUsageEstimate {
  supported: boolean;
  usageBytes: number | null;
  quotaBytes: number | null;
}

export interface VoiceStorageResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

export function isIndexedDbAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined' && window.indexedDB !== null;
}

function openVoiceDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDbAvailable()) {
      reject(new Error('IndexedDB is unavailable in this browser context.'));
      return;
    }
    try {
      const request = window.indexedDB.open(VOICE_DB_NAME, VOICE_DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(VOICE_STORE_NAME)) {
          db.createObjectStore(VOICE_STORE_NAME, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('Could not open local voice database.'));
    } catch (err) {
      reject(err instanceof Error ? err : new Error('Could not open local voice database.'));
    }
  });
}

export async function saveLocalRecording(input: {
  id: string;
  personaId: VoicePersonaId;
  promptId: string;
  promptTitle: string;
  mimeType: string;
  durationSec: number;
  blob: Blob;
}): Promise<VoiceStorageResult<SavedAudioMetadata>> {
  if (!isIndexedDbAvailable()) {
    return { ok: false, error: 'Local IndexedDB audio storage is not available in this browser.' };
  }
  try {
    const db = await openVoiceDb();
    const row: StoredRecordingRow = {
      id: input.id,
      personaId: input.personaId,
      promptId: input.promptId,
      promptTitle: input.promptTitle.slice(0, 180),
      mimeType: input.mimeType || input.blob.type || 'audio/webm',
      durationSec: Math.round(Math.max(0, input.durationSec) * 10) / 10,
      sizeBytes: input.blob.size,
      createdAt: new Date().toISOString(),
      blob: input.blob,
    };

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(VOICE_STORE_NAME, 'readwrite');
      const store = tx.objectStore(VOICE_STORE_NAME);
      const req = store.put(row);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error ?? new Error('Failed to write recording to IndexedDB.'));
      tx.onabort = () => reject(tx.error ?? new Error('IndexedDB write transaction aborted (possibly quota exceeded).'));
    });

    db.close();
    const { blob: _omit, ...metadata } = row;
    void _omit;
    return { ok: true, data: metadata };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : 'Could not save audio locally. Browser storage may be full or restricted.',
    };
  }
}

export async function listLocalRecordings(): Promise<VoiceStorageResult<SavedAudioMetadata[]>> {
  if (!isIndexedDbAvailable()) {
    return { ok: false, data: [], error: 'Local IndexedDB audio storage is unavailable.' };
  }
  try {
    const db = await openVoiceDb();
    const rows = await new Promise<StoredRecordingRow[]>((resolve, reject) => {
      const tx = db.transaction(VOICE_STORE_NAME, 'readonly');
      const store = tx.objectStore(VOICE_STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as StoredRecordingRow[]) ?? []);
      req.onerror = () => reject(req.error ?? new Error('Could not read saved recordings.'));
    });
    db.close();
    const metadata: SavedAudioMetadata[] = rows
      .map(({ blob: _omit, ...meta }) => {
        void _omit;
        return meta;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return { ok: true, data: metadata };
  } catch (err) {
    return {
      ok: false,
      data: [],
      error: err instanceof Error ? err.message : 'Failed to list local recordings.',
    };
  }
}

export async function getLocalRecordingBlob(id: string): Promise<VoiceStorageResult<Blob>> {
  if (!isIndexedDbAvailable()) {
    return { ok: false, error: 'Local IndexedDB audio storage is unavailable.' };
  }
  try {
    const db = await openVoiceDb();
    const row = await new Promise<StoredRecordingRow | undefined>((resolve, reject) => {
      const tx = db.transaction(VOICE_STORE_NAME, 'readonly');
      const store = tx.objectStore(VOICE_STORE_NAME);
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result as StoredRecordingRow | undefined);
      req.onerror = () => reject(req.error ?? new Error('Could not read recording blob.'));
    });
    db.close();
    if (!row?.blob) {
      return { ok: false, error: 'Saved recording was not found on this device.' };
    }
    return { ok: true, data: row.blob };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to read saved recording.' };
  }
}

export async function deleteLocalRecording(id: string): Promise<VoiceStorageResult<void>> {
  if (!isIndexedDbAvailable()) {
    return { ok: false, error: 'Local IndexedDB audio storage is unavailable.' };
  }
  try {
    const db = await openVoiceDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(VOICE_STORE_NAME, 'readwrite');
      const store = tx.objectStore(VOICE_STORE_NAME);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error ?? new Error('Could not delete recording.'));
    });
    db.close();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to delete recording.' };
  }
}

export async function deleteAllLocalRecordings(): Promise<VoiceStorageResult<void>> {
  if (!isIndexedDbAvailable()) {
    return { ok: false, error: 'Local IndexedDB audio storage is unavailable.' };
  }
  try {
    const db = await openVoiceDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(VOICE_STORE_NAME, 'readwrite');
      const store = tx.objectStore(VOICE_STORE_NAME);
      const req = store.clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error ?? new Error('Could not clear saved recordings.'));
    });
    db.close();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to clear saved recordings.' };
  }
}

export async function estimateVoiceStorageUsage(): Promise<StorageUsageEstimate> {
  try {
    if (typeof navigator !== 'undefined' && navigator.storage && typeof navigator.storage.estimate === 'function') {
      const est = await navigator.storage.estimate();
      return {
        supported: true,
        usageBytes: typeof est.usage === 'number' ? est.usage : null,
        quotaBytes: typeof est.quota === 'number' ? est.quota : null,
      };
    }
  } catch {
    // Ignore unsupported or restricted storage estimation API
  }
  return { supported: false, usageBytes: null, quotaBytes: null };
}
