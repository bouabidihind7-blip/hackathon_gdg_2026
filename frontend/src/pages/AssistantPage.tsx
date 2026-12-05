import { useState, type FormEvent } from 'react'
import {
  BellRing,
  BrainCircuit,
  Check,
  Clock3,
  LayoutDashboard,
  ScanText,
  Send,
  Sparkles,
  Heart,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import BackButton from '../components/BackButton'
import { getStudentProfile } from '../data/studentProfile'
import './AssistantPage.css'

type AssistantMessage = {
  sender: 'agent' | 'student'
  text: string
}

const pageContent = {
  assistant: {
    label: 'ASSISTANT IA',
    title: 'Bonjour, je suis MINDIX',
    subtitle: 'Posez une question ou demandez de l’aide pour votre prochaine étape.',
  },
  alerts: {
    label: 'ALERTES',
    title: 'Vos échéances à surveiller',
    subtitle: 'Les prochaines charges de travail sont regroupées ici.',
  },
  tasks: {
    label: 'TÂCHES',
    title: 'Votre plan d’action',
    subtitle: 'Transformez vos objectifs en petites étapes réalisables.',
  },
  adaptations: {
    label: 'ADAPTATIONS',
    title: 'Votre façon d’apprendre',
    subtitle: 'MINDIX adapte les consignes à vos besoins TDAH ou de dyslexie.',
  },
}

function AssistantPage() {
  const section = useLocation().pathname.replace('/', '') || 'assistant'
  const profile = getStudentProfile()
  const content = pageContent[section as keyof typeof pageContent] ?? pageContent.assistant
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      sender: 'agent',
      text: profile.firstName
        ? `Bonjour ${profile.firstName}. Dites-moi ce que vous voulez préparer, comprendre ou organiser.`
        : 'Bonjour. Dites-moi ce que vous voulez préparer, comprendre ou organiser.',
    },
  ])
  const [draft, setDraft] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const question = draft.trim()
    if (!question) return

    setMessages((current) => [
      ...current,
      { sender: 'student', text: question },
      {
        sender: 'agent',
        text: 'Votre demande est enregistrée dans cette démonstration. MINDIX pourra ensuite la relier à votre profil, à vos cours et à votre calendrier.',
      },
    ])
    setDraft('')
  }

  return (
    <div className="assistant-shell">
      <aside className="assistant-sidebar">
        <Link aria-label="MINDIX, accueil" className="brand assistant-brand" to="/">
          <span className="brand-mark"><BrainCircuit aria-hidden="true" size={22} /></span>
          <span className="brand-name">MINDIX</span>
        </Link>

        <nav aria-label="Navigation de l’assistant" className="assistant-navigation">
          <Link className={section === 'assistant' ? 'is-active' : ''} to="/assistant">
            <BrainCircuit aria-hidden="true" size={18} /> Assistant IA
          </Link>
          <Link to="/dashboard"><LayoutDashboard aria-hidden="true" size={18} /> Tableau de bord</Link>
          <Link className={section === 'alerts' ? 'is-active' : ''} to="/alerts">
            <BellRing aria-hidden="true" size={18} /> Alertes
          </Link>
          <Link className={section === 'tasks' ? 'is-active' : ''} to="/tasks">
            <Clock3 aria-hidden="true" size={18} /> Tâches
          </Link>
          <Link className={section === 'adaptations' ? 'is-active' : ''} to="/adaptations">
            <ScanText aria-hidden="true" size={18} /> Adaptations
          </Link>
          <Link to="/autisme">
            <Heart aria-hidden="true" size={18} /> Autisme & neurodiversité
          </Link>
        </nav>

        <BackButton className="assistant-back" />
      </aside>

      <main className="assistant-main">
        <header className="assistant-header">
          <span className="section-eyebrow">{content.label}</span>
          <h1>{content.title}</h1>
          <p>{content.subtitle}</p>
        </header>

        {section !== 'assistant' && (
          <section className="assistant-status-grid" aria-label="Aperçu personnalisé">
            {section === 'alerts' && (
              <>
                <article><BellRing aria-hidden="true" /><span><small>ALERTE</small><strong>Charge élevée dans 12 jours</strong></span></article>
                <article><Clock3 aria-hidden="true" /><span><small>À PRÉVOIR</small><strong>Trois échéances cette semaine</strong></span></article>
              </>
            )}
            {section === 'tasks' && (
              <>
                <article><Check aria-hidden="true" /><span><small>AUJOURD’HUI</small><strong>Lire le cours sur les fondamentaux</strong></span></article>
                <article><Clock3 aria-hidden="true" /><span><small>20 MINUTES</small><strong>Faire un exercice guidé</strong></span></article>
              </>
            )}
            {section === 'adaptations' && (
              <>
                <article><ScanText aria-hidden="true" /><span><small>DYSLEXIE</small><strong>Textes courts et espacés</strong></span></article>
                <article><Sparkles aria-hidden="true" /><span><small>TDAH</small><strong>Une action simple à la fois</strong></span></article>
              </>
            )}
          </section>
        )}

        {section === 'assistant' ? (
          <section className="assistant-conversation" aria-label="Conversation avec MINDIX">
            <div className="assistant-messages" aria-live="polite">
              {messages.map((message, index) => (
                <div className={`assistant-message assistant-message-${message.sender}`} key={`${message.sender}-${index}`}>
                  {message.sender === 'agent' && <span className="assistant-avatar"><BrainCircuit aria-hidden="true" size={18} /></span>}
                  <p>{message.text}</p>
                </div>
              ))}
            </div>
            <form className="assistant-composer" onSubmit={handleSubmit}>
              <label className="sr-only" htmlFor="assistant-message">Votre message</label>
              <textarea
                id="assistant-message"
                onChange={(event) => setDraft(event.currentTarget.value)}
                placeholder="Demandez à MINDIX de vous aider..."
                rows={3}
                value={draft}
              />
              <button aria-label="Envoyer le message" type="submit">
                <Send aria-hidden="true" size={18} />
              </button>
            </form>
          </section>
        ) : (
          <Link className="assistant-open-chat" to="/assistant">
            Parler à l’assistant <Send aria-hidden="true" size={16} />
          </Link>
        )}
      </main>
    </div>
  )
}

export default AssistantPage
