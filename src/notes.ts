export interface Note { id: string; title: string; body: string; createdAt: string; updatedAt: string; revision: number }
export type Sort = 'updated' | 'created' | 'title'
export const databaseName = 'project100-028-notes'
export const databaseVersion = 1
export const storeName = 'notes'
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
function isTimestamp(value: unknown): value is string { return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString() === value }
export function isNote(value: unknown): value is Note {
  return isRecord(value) && typeof value.id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value.id)
    && typeof value.title === 'string' && value.title.trim().length > 0 && value.title.length <= 120 && typeof value.body === 'string' && value.body.length <= 50000
    && isTimestamp(value.createdAt) && isTimestamp(value.updatedAt) && value.updatedAt >= value.createdAt && Number.isSafeInteger(value.revision) && Number(value.revision) >= 1
}
export function newNote(now = new Date().toISOString()): Note { return { id: crypto.randomUUID(), title: 'Untitled note', body: '', createdAt: now, updatedAt: now, revision: 1 } }
export function editNote(note: Note, title: string, body: string, now = new Date().toISOString()): Note {
  const next = { ...note, title: title.trim(), body, updatedAt: now < note.updatedAt ? note.updatedAt : now, revision: note.revision + 1 }
  if (!isNote(next)) throw new Error('Use a title of 1–120 characters and a note of at most 50,000 characters.')
  return next
}
export function selectNotes(notes: readonly Note[], query: string, sort: Sort): Note[] {
  const search = query.trim().toLocaleLowerCase()
  return notes.filter(note => `${note.title} ${note.body}`.toLocaleLowerCase().includes(search)).sort((a, b) => {
    const difference = sort === 'title' ? a.title.localeCompare(b.title, 'en') : sort === 'created' ? b.createdAt.localeCompare(a.createdAt) : b.updatedAt.localeCompare(a.updatedAt)
    return difference || a.id.localeCompare(b.id)
  })
}
export function openDatabase(factory: IDBFactory | undefined = globalThis.indexedDB): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!factory) { reject(new Error('IndexedDB is unavailable. Allow browser storage and retry.')); return }
    let failed = false
    const request = factory.open(databaseName, databaseVersion)
    request.onupgradeneeded = () => { if (!request.result.objectStoreNames.contains(storeName)) request.result.createObjectStore(storeName, { keyPath: 'id' }) }
    request.onblocked = () => { failed = true; reject(new Error('Database upgrade is blocked. Close other tabs for this app and retry.')) }
    request.onerror = () => reject(request.error ?? new Error('Database could not be opened.'))
    request.onsuccess = () => { if (failed) { request.result.close(); return }; request.result.onversionchange = () => request.result.close(); resolve(request.result) }
  })
}
export function readNotes(db: IDBDatabase): Promise<Note[]> {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly')
    const request = transaction.objectStore(storeName).getAll()
    let notes: Note[] = [], failure: Error | null = null
    request.onsuccess = () => {
      const records: unknown = request.result
      if (!Array.isArray(records) || !records.every(isNote)) { failure = new Error('Malformed note records found. Existing records are preserved; editing is paused.'); transaction.abort(); return }
      notes = records
    }
    transaction.oncomplete = () => resolve(notes)
    transaction.onabort = () => reject(failure ?? transaction.error ?? new Error('Reading notes failed.'))
    transaction.onerror = () => { /* Abort owns the rejection, avoiding partial success. */ }
  })
}
export function writeNote(db: IDBDatabase, note: Note, expectedRevision: number | null): Promise<void> {
  if (!isNote(note)) return Promise.reject(new Error('Invalid note; existing data was not changed.'))
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite')
    const store = transaction.objectStore(storeName)
    let failure: unknown = null
    const request = store.get(note.id)
    request.onsuccess = () => {
      try {
        const existing: unknown = request.result
        if (expectedRevision === null) {
          if (existing !== undefined) throw new Error('That note ID already exists. Existing data was preserved.')
          store.add(note)
        } else {
          if (!isNote(existing) || existing.revision !== expectedRevision || note.createdAt !== existing.createdAt || note.revision !== existing.revision + 1) throw new Error('This note changed in another tab or is invalid. Your draft is retained. Reload only after copying your draft somewhere safe.')
          store.put(note)
        }
      } catch (error) { failure = error; transaction.abort() }
    }
    transaction.oncomplete = () => resolve()
    transaction.onabort = () => reject(failure ?? transaction.error ?? new Error('Saving failed. Your previous saved note is unchanged.'))
    transaction.onerror = () => { /* The transaction abort handler reports failure. */ }
  })
}
export function removeNote(db: IDBDatabase, note: Note): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite'), store = transaction.objectStore(storeName)
    let failure: unknown = null
    const request = store.get(note.id)
    request.onsuccess = () => {
      const existing: unknown = request.result
      if (!isNote(existing) || existing.revision !== note.revision) { failure = new Error('This note changed in another tab. Reload before deleting it.'); transaction.abort(); return }
      store.delete(note.id)
    }
    transaction.oncomplete = () => resolve()
    transaction.onabort = () => reject(failure ?? transaction.error ?? new Error('Deletion failed.'))
    transaction.onerror = () => { /* Abort owns failure reporting. */ }
  })
}
export function storageMessage(error: unknown): string {
  if (error instanceof DOMException && error.name === 'QuotaExceededError') return 'Device storage is full. Your draft is still here; free space and retry saving.'
  return error instanceof Error ? error.message : 'Storage is unavailable. Your draft is retained in this tab.'
}
