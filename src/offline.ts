/** Only this project's production scope is registered. Development stays network-only. */
export async function installOffline(): Promise<string> {
  if (!import.meta.env.PROD) return 'Offline shell is available in the production build.'
  if (!('serviceWorker' in navigator)) return 'This browser does not support offline app installation.'
  if (import.meta.env.BASE_URL !== '/028-offline-first-notes-app/') throw new Error('Unexpected app base path; offline registration was refused.')
  const registration = await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL })
  if (registration.active?.state === 'activated') return 'Offline ready'
  const worker = registration.installing ?? registration.waiting ?? registration.active
  if (!worker) throw new Error('No offline worker is available.')
  // ready never rejects: observe installation failure explicitly and bound a stalled install.
  await new Promise<void>((resolve, reject) => {
    const cleanup = () => { clearTimeout(timeout); worker.removeEventListener('statechange', check) }
    const check = () => {
      if (worker.state === 'activated') { cleanup(); resolve() }
      else if (worker.state === 'redundant') { cleanup(); reject(new Error('Offline installation failed.')) }
    }
    const timeout = setTimeout(() => { cleanup(); reject(new Error('Offline installation did not finish.')) }, 20_000)
    worker.addEventListener('statechange', check)
    check()
  })
  return 'Offline ready'
}
