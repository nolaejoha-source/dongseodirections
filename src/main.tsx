import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles.css'
import 'leaflet/dist/leaflet.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  let refreshing = false
  const hadController = Boolean(navigator.serviceWorker.controller)

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || refreshing) return
    refreshing = true
    window.location.reload()
  })

  window.addEventListener('load', () => {
    void navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        const triggerUpdate = () => {
          void reg.update().catch(() => undefined)
        }
        window.addEventListener('focus', triggerUpdate)
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') triggerUpdate()
        })
        window.setInterval(triggerUpdate, 5 * 60 * 1000)
      })
      .catch((error: unknown) => {
        console.error('Service worker registration failed:', error)
      })
  })
}

if (import.meta.env.PROD && typeof window !== 'undefined') {
  const currentBuildId = typeof __APP_BUILD_ID__ !== 'undefined' ? __APP_BUILD_ID__ : ''
  let checkingUpdate = false

  const checkLiveVersionUpdate = async () => {
    if (checkingUpdate || !currentBuildId || !navigator.onLine) return
    checkingUpdate = true
    try {
      const res = await fetch(`/app-version.json?t=${Date.now()}`, { cache: 'no-store' })
      if (!res.ok) return
      const data = (await res.json()) as { buildId?: string }
      const remoteBuildId = typeof data.buildId === 'string' ? data.buildId.trim() : ''
      if (!remoteBuildId || remoteBuildId === currentBuildId) return
      if (sessionStorage.getItem('dsu_reloaded_build') === remoteBuildId) return

      sessionStorage.setItem('dsu_reloaded_build', remoteBuildId)
      if ('caches' in window) {
        const keys = await caches.keys()
        await Promise.all(keys.filter((k) => k.startsWith('dsu-campus-guide-')).map((k) => caches.delete(k)))
      }
      window.location.reload()
    } catch {
      // Ignore network/offline version check failures
    } finally {
      checkingUpdate = false
    }
  }

  window.addEventListener('load', () => {
    window.setTimeout(() => void checkLiveVersionUpdate(), 2000)
    window.addEventListener('focus', () => void checkLiveVersionUpdate())
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        void checkLiveVersionUpdate()
      }
    })
    window.setInterval(() => void checkLiveVersionUpdate(), 5 * 60 * 1000)
  })
}
