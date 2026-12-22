import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

async function demarrer() {
  // Démo publique (npm run build:demo) : fausse API et données inventées, absentes du site normal
  let bandeau = null
  if (import.meta.env.VITE_DEMO) {
    const [{ installerDemo }, { default: BandeauDemo }] = await Promise.all([
      import('./demo/api'),
      import('./demo/BandeauDemo'),
    ])
    installerDemo()
    bandeau = <BandeauDemo />
  }

  createRoot(document.getElementById('root')).render(
    <StrictMode>
      {bandeau}
      <App />
    </StrictMode>,
  )
}

demarrer()
