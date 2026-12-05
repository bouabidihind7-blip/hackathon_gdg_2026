import { useEffect, useRef, useState } from 'react'
import { BrainCircuit } from 'lucide-react'
import { Link } from 'react-router-dom'
import BackButton from '../components/BackButton'
import './PerformancePage.css'

interface MetabaseEmbedConfig {
  token: string
  instance_url: string
}

declare global {
  interface Window {
    metabaseConfig?: {
      isGuest: boolean
      instanceUrl: string
    }
  }
}

let embedScriptPromise: Promise<void> | null = null
let embedScriptUrl: string | null = null

const loadMetabaseEmbedScript = (instanceUrl: string) => {
  if (window.customElements.get('metabase-dashboard')) return Promise.resolve()
  if (embedScriptPromise && embedScriptUrl === instanceUrl) return embedScriptPromise

  embedScriptUrl = instanceUrl
  embedScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = `${instanceUrl}/app/embed.js`
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => {
      embedScriptPromise = null
      embedScriptUrl = null
      reject(new Error('Impossible de charger le composant Metabase.'))
    }
    document.head.appendChild(script)
  })

  return embedScriptPromise
}

function PerformancePage() {
  const dashboardContainer = useRef<HTMLDivElement>(null)
  const [embedConfig, setEmbedConfig] = useState<MetabaseEmbedConfig | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    const loadEmbedConfig = async () => {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000'
        const response = await fetch(`${apiUrl}/api/metabase/dashboard-token`)
        if (!response.ok) {
          throw new Error(`Le backend Metabase a répondu avec le statut ${response.status}.`)
        }

        const payload: unknown = await response.json()
        if (
          typeof payload !== 'object'
          || payload === null
          || !('token' in payload)
          || typeof payload.token !== 'string'
          || !('instance_url' in payload)
          || typeof payload.instance_url !== 'string'
        ) {
          throw new Error('La configuration reçue du backend est invalide.')
        }

        if (!cancelled) {
          setEmbedConfig({
            token: payload.token,
            instance_url: payload.instance_url.replace(/\/$/, ''),
          })
        }
      } catch (error) {
        console.error('Impossible de préparer le tableau de bord Metabase.', error)
        if (!cancelled) {
          setErrorMessage(
            'Le tableau de bord Metabase n’est pas encore configuré. Vérifiez le backend et sa configuration locale.',
          )
        }
      }
    }

    void loadEmbedConfig()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const container = dashboardContainer.current
    if (!embedConfig || !container) return

    let cancelled = false
    window.metabaseConfig = {
      isGuest: true,
      instanceUrl: embedConfig.instance_url,
    }

    const mountDashboard = async () => {
      try {
        await loadMetabaseEmbedScript(embedConfig.instance_url)
        if (cancelled) return

        const dashboard = document.createElement('metabase-dashboard')
        dashboard.setAttribute('token', embedConfig.token)
        dashboard.setAttribute('with-title', 'true')
        container.replaceChildren(dashboard)
      } catch (error) {
        console.error('Impossible d’afficher le tableau de bord Metabase.', error)
        if (!cancelled) {
          setErrorMessage('Metabase n’a pas pu afficher le tableau de bord.')
        }
      }
    }

    void mountDashboard()
    return () => {
      cancelled = true
      container.replaceChildren()
    }
  }, [embedConfig])

  return (
    <div className="dashboard-shell">
      <header className="dashboard-header">
        <Link aria-label="MINDIX, accueil" className="brand" to="/">
          <span className="brand-mark">
            <BrainCircuit aria-hidden="true" size={22} strokeWidth={2.2} />
          </span>
          <span className="brand-name">MINDIX</span>
        </Link>
        <div className="dashboard-header-actions">
          <BackButton className="dashboard-back-link performance-back-button" />
        </div>
      </header>

      <main className="dashboard-main performance-main">
        <section aria-labelledby="performance-title" className="dashboard-welcome">
          <span className="section-eyebrow">TABLEAU DE BORD MINDIX · METABASE</span>
          <h1 id="performance-title">Mon tableau de bord</h1>
          <p>
            Retrouvez ici les données de suivi et les indicateurs de votre parcours d’apprentissage.
          </p>
        </section>

        {errorMessage && (
          <p aria-live="polite" className="performance-embed-error" role="alert">
            {errorMessage}
          </p>
        )}
        {!embedConfig && !errorMessage && (
          <p aria-live="polite" className="performance-embed-loading">
            Chargement de votre tableau de bord…
          </p>
        )}
        <div
          aria-label="Tableau de bord de progression de l’apprenant"
          className="performance-embed"
          ref={dashboardContainer}
        />
        <p className="performance-demo-note">
          Les données affichées dépendent des tableaux de bord configurés dans votre instance Metabase.
        </p>
      </main>
    </div>
  )
}

export default PerformancePage
