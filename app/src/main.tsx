import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Offline support + installability. Service workers need https (or localhost), so skip on file://.
if ('serviceWorker' in navigator && location.protocol !== 'file:')
  window.addEventListener('load', () => { void navigator.serviceWorker.register('sw.js') })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
