import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { editNote, newNote, openDatabase, readNotes, removeNote, selectNotes, storageMessage, writeNote } from './notes'
import type { Note, Sort } from './notes'
import { installOffline } from './offline'
import './styles.css'

const dateLabel = (date: string) => new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(date))
export default function App() {
  const database = useRef<IDBDatabase | null>(null)
  const [notes, setNotes] = useState<Note[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [title, setTitle] = useState(''), [body, setBody] = useState('')
  const [query, setQuery] = useState(''), [sort, setSort] = useState<Sort>('updated')
  const [ready, setReady] = useState(false), [busy, setBusy] = useState(false)
  const [error, setError] = useState(''), [message, setMessage] = useState('Opening your notebook…')
  const [offlineStatus, setOfflineStatus] = useState('Preparing offline shell…')
  const [online, setOnline] = useState(navigator.onLine)
  const titleInput = useRef<HTMLInputElement>(null)
  const selected = notes.find(note => note.id === selectedId)
  const dirty = !!selected && (title !== selected.title || body !== selected.body)
  const visible = selectNotes(notes, query, sort)

  useEffect(() => {
    let disposed = false
    void openDatabase().then(async db => {
      try { const saved = await readNotes(db); if (disposed) { db.close(); return }; database.current = db; setNotes(saved); setReady(true); setMessage('Your local notebook is ready.') }
      catch (failure) { db.close(); throw failure }
    }).catch(failure => { if (!disposed) { setError(storageMessage(failure)); setMessage('Storage needs attention.') } })
    return () => { disposed = true; database.current?.close(); database.current = null }
  }, [])
  useEffect(() => {
    let disposed = false
    void installOffline().then(status => { if (!disposed) setOfflineStatus(status) }).catch(() => { if (!disposed) setOfflineStatus('Offline installation failed. Stay online and reload to retry.') })
    const onOnline = () => setOnline(true), onOffline = () => setOnline(false)
    window.addEventListener('online', onOnline); window.addEventListener('offline', onOffline)
    return () => { disposed = true; window.removeEventListener('online', onOnline); window.removeEventListener('offline', onOffline) }
  }, [])
  useLayoutEffect(() => { if (selectedId) titleInput.current?.focus() }, [selectedId])
  useEffect(() => {
    const beforeUnload = (event: BeforeUnloadEvent) => { if (dirty) event.preventDefault() }
    window.addEventListener('beforeunload', beforeUnload)
    return () => window.removeEventListener('beforeunload', beforeUnload)
  }, [dirty])

  function choose(note: Note) {
    if (dirty && !window.confirm('Discard unsaved changes to the current note?')) return
    setSelectedId(note.id); setTitle(note.title); setBody(note.body); setError(''); setMessage('Saved note opened.')
  }
  async function create(sample = false) {
    if (!database.current || busy || (dirty && !window.confirm('Discard unsaved changes to create another note?'))) return
    setBusy(true); setError('')
    const note = newNote()
    if (sample) { note.title = 'A place for small ideas'; note.body = 'A fictional sample note\n\nCollect a thought before it disappears. Sketch a plan. Leave a question for tomorrow.\n\nThis notebook works offline after the app shell is installed. Save explicitly to keep edits in this browser.\n\nTry it: change this text, save, and come back later. No account or cloud required.' }
    try { await writeNote(database.current, note, null); setNotes(previous => [...previous, note]); setSelectedId(note.id); setTitle(note.title); setBody(note.body); setMessage('Created and saved on this device.') }
    catch (failure) { setError(storageMessage(failure)); setMessage('Note was not created.') }
    finally { setBusy(false) }
  }
  async function save() {
    if (!database.current || !selected || busy) return
    setBusy(true); setError('')
    try { const next = editNote(selected, title, body); await writeNote(database.current, next, selected.revision); setNotes(previous => previous.map(note => note.id === next.id ? next : note)); setTitle(next.title); setMessage('Saved on this device.') }
    catch (failure) { setError(storageMessage(failure)); setMessage('Not saved. Your draft is retained.'); if (!title.trim()) titleInput.current?.focus() }
    finally { setBusy(false) }
  }
  async function remove() {
    if (!database.current || !selected || busy || !window.confirm(`Delete “${selected.title}”${dirty ? ' and its unsaved draft' : ''}? This cannot be undone.`)) return
    setBusy(true); setError('')
    try { await removeNote(database.current, selected); setNotes(previous => previous.filter(note => note.id !== selected.id)); setSelectedId(null); setTitle(''); setBody(''); setMessage('Note deleted from this device.') }
    catch (failure) { setError(storageMessage(failure)); setMessage('Deletion failed; the note is retained.') }
    finally { setBusy(false) }
  }
  async function retryStorage() {
    setBusy(true); setError('')
    let db: IDBDatabase | null = null
    try { db = await openDatabase(); const saved = await readNotes(db); database.current?.close(); database.current = db; setNotes(saved); setReady(true); setMessage('Storage is ready.') }
    catch (failure) { db?.close(); setError(storageMessage(failure)) }
    finally { setBusy(false) }
  }
  return <>
    <a className="skip-link" href="#editor">Skip to note editor</a>
    <header className="topbar"><a href="#notebook" className="brand"><span className="brand-mark" aria-hidden="true">p</span>papertrail<span className="brand-caption">Your thoughts, close at hand.</span></a><div className="connection"><span className={online ? 'network-dot' : 'network-dot offline'} aria-hidden="true" />{online ? 'Online' : 'Offline'}</div><span className="private-label">ON THIS DEVICE</span></header>
    <div className="app-shell" id="notebook">
      <aside className="notes-sidebar" aria-labelledby="notebook-heading"><div className="notebook-title"><div><p className="eyebrow">A LITTLE SPACE TO THINK</p><h1 id="notebook-heading">My notebook<span>.</span></h1></div><button className="new-button" disabled={!ready || busy} onClick={() => void create()} aria-label="Create new note">+</button></div><p className="sidebar-intro">No rush. No feed. Just your ideas.</p>
        <label className="search"><span className="sr-only">Search notes</span><span aria-hidden="true">⌕</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Find a thought…" /></label>
        <div className="list-toolbar"><span>{visible.length} {visible.length === 1 ? 'note' : 'notes'}</span><label><span className="sr-only">Sort notes</span><select aria-label="Sort notes" value={sort} onChange={event => { if (event.target.value === 'updated' || event.target.value === 'created' || event.target.value === 'title') setSort(event.target.value) }}><option value="updated">Recently edited</option><option value="created">Newest created</option><option value="title">Title A–Z</option></select></label></div>
        <nav className="notes-list" aria-label="Saved notes">{visible.map(note => <button key={note.id} className={note.id === selectedId ? 'note-preview selected' : 'note-preview'} onClick={() => choose(note)} disabled={busy} aria-current={note.id === selectedId ? 'true' : undefined}><span className="note-preview-title">{note.title}</span><span className="note-preview-body">{note.body.slice(0, 110) || 'A fresh page, ready when you are.'}</span><span className="note-preview-date">{dateLabel(note.updatedAt)}</span></button>)}{ready && visible.length === 0 && <div className="list-empty"><p>{query ? 'No matching notes.' : 'Your first thought belongs here.'}</p>{query && <button className="text-button" onClick={() => setQuery('')}>Clear search</button>}</div>}</nav>
        <div className="offline-card"><span className="offline-icon" aria-hidden="true">◌</span><div><strong>{offlineStatus}</strong><p>Initial loading needs a connection. Then your saved notes travel with this browser.</p></div></div>
      </aside>
      <main id="editor" tabIndex={-1}>
        <div className="editor-topline"><span>PERSONAL NOTEBOOK · LOCAL DEMO</span><span>{notes.length} saved {notes.length === 1 ? 'note' : 'notes'}</span></div>
        {error && <div className="error-banner" role="alert"><strong>Storage or save needs attention</strong><p>{error}</p>{!ready && <button className="button" disabled={busy} onClick={() => void retryStorage()}>Retry storage</button>}</div>}
        {selected ? <section className="note-editor" aria-label="Note editor"><div className="note-tools"><div className="save-state"><span className={dirty ? 'unsaved-mark' : 'saved-mark'} aria-hidden="true" />{busy ? 'Saving…' : dirty ? 'Unsaved changes' : 'Saved on this device'}</div><div><button className="delete-button" disabled={busy} onClick={() => void remove()}>Delete note</button><button className="button primary" disabled={!dirty || busy} onClick={() => void save()}>Save note</button></div></div><label className="title-label"><span className="sr-only">Note title</span><input ref={titleInput} value={title} onChange={event => setTitle(event.target.value)} maxLength={120} placeholder="Give this thought a title" disabled={busy} /></label><div className="note-meta"><span>Created <time dateTime={selected.createdAt}>{dateLabel(selected.createdAt)}</time></span><span>Edited <time dateTime={selected.updatedAt}>{dateLabel(selected.updatedAt)}</time></span><span>UTC</span></div><label className="body-label"><span className="sr-only">Note body</span><textarea value={body} onChange={event => setBody(event.target.value)} maxLength={50000} placeholder="Start anywhere. A sentence is enough." disabled={busy} /></label><div className="editor-bottom"><span>{body.trim() ? body.trim().split(/\s+/).length : 0} words · {body.length.toLocaleString('en')} / 50,000 characters</span><span>Plain text. Space to think.</span></div></section> : <section className="welcome" aria-labelledby="welcome-heading"><div className="paper-art" aria-hidden="true"><div className="paper-back" /><div className="paper-front"><span>small ideas,</span><strong>still count.</strong><i /><i /><i /><span className="paper-star">✳</span></div><span className="art-circle" /></div><p className="eyebrow">YOUR NEXT IDEA STARTS HERE</p><h2 id="welcome-heading">A blank page.<br /><em>A little possibility.</em></h2><p>Capture a thought, make a small plan, or leave a question for tomorrow. Save it here, on your device.</p><div className="welcome-actions"><button className="button primary" disabled={!ready || busy} onClick={() => void create()}>Write a note</button><button className="text-button" disabled={!ready || busy} onClick={() => void create(true)}>Try a sample note</button></div><p className="demo-note">Use fictional content for this demonstration.<br />Notes are unencrypted and are not backed up or synchronized.</p></section>}
        <footer className="statusbar"><p role="status">{message}</p><span>Save before closing · browser storage can be cleared</span></footer>
      </main>
    </div>
  </>
}
