import { useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  BellRing,
  BookOpen,
  BrainCircuit,
  CalendarClock,
  Clock3,
  Cpu,
  FileText,
  Menu,
  ScanText,
  Sparkles,
  Target,
  X,
} from 'lucide-react'
import PerformancePage from './pages/PerformancePage'
import ProfilePage from './pages/ProfilePage'
import AssistantPage from './pages/AssistantPage'
import AdaptationsPage from './pages/AdaptationsPage'
import AssessmentPage from './pages/AssessmentPage'
import './App.css'

const navigation = [
  { label: 'Assistant IA', href: '/assistant' },
  { label: 'Tableau de bord', href: '/dashboard' },
  { label: 'Alertes', href: '/alerts', badge: 2 },
  { label: 'Tâches', href: '/tasks' },
  { label: 'Dyslexie', href: '/adaptations/dyslexie' },
  { label: 'ADHD', href: '/adaptations/tdah' },
]

const focusOrbitItems = [
  { name: 'Google Agenda', icon: CalendarClock },
  { name: 'Classroom', icon: BookOpen },
  { name: 'Google Drive', icon: FileText },
  { name: 'Alertes J-15', icon: BellRing },
  { name: 'Dyslexie', icon: ScanText },
  { name: 'ADHD', icon: Clock3 },
]

const projectObjectives = [
  {
    number: '01',
    title: 'Anticiper la surcharge 15 jours avant',
    description:
      'Éviter le burn-out et les révisions de dernière minute en détectant automatiquement les semaines chargées sur Google Calendar et Classroom.',
  },
  {
    number: '02',
    title: 'Rendre chaque cours accessible',
    description:
      'Adapter les supports bruts aux profils TDAH et dyslexiques : lecture aérée OpenDyslexic, cartes mentales et étapes courtes de 15 minutes.',
  },
  {
    number: '03',
    title: 'Réviser sur vos vrais cours',
    description:
      'Offrir un tuteur IA connecté uniquement aux documents de vos professeurs sur Google Drive, avec des explications adaptées à votre rythme.',
  },
]

function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [notifVisible, setNotifVisible] = useState(true)

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="site-shell" id="top">
      <header className="site-header">
        <a
          aria-label="FocusFlow, accueil"
          className="brand"
          href="#top"
          onClick={closeMenu}
        >
          <span className="brand-mark">
            <BrainCircuit aria-hidden="true" size={22} strokeWidth={2.2} />
          </span>
          <span className="brand-name">FocusFlow</span>
        </a>

        <button
          aria-controls="primary-navigation"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          type="button"
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>

        <nav
          aria-label="Navigation principale"
          className={`primary-navigation${menuOpen ? ' is-open' : ''}`}
          id="primary-navigation"
        >
          {navigation.map((item) => (
            <Link
              className={item.badge ? 'nav-link-with-badge' : undefined}
              key={item.href}
              onClick={closeMenu}
              to={item.href}
            >
              <span>{item.label}</span>
              {item.badge && (
                <span aria-label={`${item.badge} nouvelles alertes`} className="nav-notif-badge">
                  {item.badge}
                </span>
              )}
            </Link>
          ))}
        </nav>
      </header>

      {notifVisible && (
        <aside aria-label="Notification d’alerte FocusFlow" className="whatsapp-notif-wrap">
          <div className="whatsapp-notif">
            <Link className="whatsapp-notif-link" to="/alerts">
              <span aria-hidden="true" className="whatsapp-notif-avatar">
                <BellRing size={17} />
                <span className="whatsapp-notif-dot" />
              </span>
              <span className="whatsapp-notif-content">
                <span className="whatsapp-notif-top">
                  <strong>FocusFlow · Alertes</strong>
                  <small>maintenant</small>
                </span>
                <span className="whatsapp-notif-message">
                  Pic d’examens détecté dans 12 jours. Appuyez pour voir les détails.
                </span>
              </span>
              <span className="whatsapp-notif-count">2</span>
            </Link>
            <button
              aria-label="Fermer la notification"
              className="whatsapp-notif-close"
              onClick={() => setNotifVisible(false)}
              type="button"
            >
              <X aria-hidden="true" size={14} />
            </button>
          </div>
        </aside>
      )}

      <main>
        <section aria-labelledby="hero-title" className="hero-section">
          <div className="hero-copy">
            <div className="eyebrow">
              <Sparkles aria-hidden="true" size={15} />
              <span>ASSISTANT ÉTUDIANT PROACTIF · GOOGLE WORKSPACE</span>
            </div>
            <h1 id="hero-title">
              Organisez vos révisions.
              <span className="hero-highlight"> Sans surcharge mentale.</span>
            </h1>
            <p className="hero-description">
              FocusFlow est un agent IA connecté à Google Agenda, Classroom et
              Drive qui anticipe vos semaines chargées 15 jours à l’avance et
              adapte vos cours à votre profil cognitif (Dyslexie et ADHD).
            </p>
            <div className="hero-actions">
              <Link className="button button-sky" to="/assistant">
                Parler à FocusFlow
                <ArrowRight aria-hidden="true" size={17} />
              </Link>
              <a className="button button-quiet" href="#objectifs">
                Découvrir nos objectifs
              </a>
            </div>
          </div>

          <div className="hero-visual">
            <div
              aria-label="FocusFlow entouré de ses intégrations et adaptations : Google Agenda, Classroom, Google Drive, Alertes J-15, Blocs 15 min, Dyslexie et Mindmap."
              className="ai-composition"
              role="img"
            >
              <span aria-hidden="true" className="ai-orbit ai-orbit-outer" />
              <span aria-hidden="true" className="ai-orbit ai-orbit-inner" />
              <div className="ai-core">
                <span aria-hidden="true" className="ai-core-icon">
                  <BrainCircuit size={28} strokeWidth={1.7} />
                </span>
                <span className="ai-core-label">FOCUSFLOW · IA</span>
                <strong>Apprendre,<br />à votre rythme.</strong>
                <span className="ai-core-caption">Proactif &amp; adaptatif</span>
              </div>
              {focusOrbitItems.map(({ name, icon: ItemIcon }, index) => (
                <div className={`domain-chip domain-chip-${index + 1}`} key={name}>
                  <span aria-hidden="true" className="domain-chip-icon">
                    <ItemIcon size={18} strokeWidth={1.8} />
                  </span>
                  <span>{name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="objectives-title"
          className="focus-objectives-section"
          id="objectifs"
        >
          <div className="focus-section-heading">
            <span className="section-eyebrow">NOS OBJECTIFS</span>
            <h2 id="objectives-title">
              Pourquoi nous avons créé FocusFlow
            </h2>
            <p className="focus-section-subtitle">
              Les étudiants font face à des pics d’examens imprévus et à des
              supports de cours uniformes. Notre objectif est de transformer
              l’organisation et la révision en un accompagnement serein et personnalisé.
            </p>
          </div>

          <div className="focus-objectives-grid">
            {projectObjectives.map((objective) => (
              <article className="focus-objective-card" key={objective.number}>
                <span className="focus-objective-badge">
                  <Target aria-hidden="true" size={14} />
                  OBJECTIF {objective.number}
                </span>
                <h3>{objective.title}</h3>
                <p>{objective.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="assistant-title"
          className="agent-features-section"
          id="fonctionnalites"
        >
          <div className="agent-features-heading">
            <span className="section-eyebrow">CE QUE FAIT NOTRE PROJET</span>
            <h2 id="assistant-title">Les 4 piliers de FocusFlow</h2>
          </div>
          <div className="agent-features-grid">
            <Link className="agent-feature-card agent-feature-link" to="/alerts">
              <span className="agent-feature-icon"><BellRing aria-hidden="true" /></span>
              <small>VEILLE PROACTIVE · J-15</small>
              <h3>Détection des pics d’examens</h3>
              <p>
                Analyse vos devoirs Classroom et votre Agenda pour calculer votre
                charge et envoyer une alerte avant la saturation.
              </p>
              <span className="agent-feature-action">
                Voir les alertes
              </span>
            </Link>

            <Link className="agent-feature-card agent-feature-link" to="/tasks">
              <span className="agent-feature-icon"><Clock3 aria-hidden="true" /></span>
              <small>RÉTROPLANNING AUTO</small>
              <h3>Séances courtes dans l’Agenda</h3>
              <p>
                Découpe les révisions en créneaux de 15 à 25 minutes placés
                automatiquement dans vos heures libres.
              </p>
              <span className="agent-feature-action">
                Voir mes tâches
              </span>
            </Link>

            <Link className="agent-feature-card agent-feature-link" to="/adaptations/tdah">
              <span className="agent-feature-icon"><ScanText aria-hidden="true" /></span>
              <small>TDAH &amp; DYSLEXIE</small>
              <h3>Cours adaptés &amp; Mindmap</h3>
              <p>
                Transforme un PDF brut en texte aéré (OpenDyslexic), carte
                mentale visuelle et étapes simples à suivre.
              </p>
              <span className="agent-feature-action">
                Ouvrir les outils TDAH
              </span>
            </Link>

            <Link className="agent-feature-card agent-feature-link" to="/assistant">
              <span className="agent-feature-icon"><Cpu aria-hidden="true" /></span>
              <small>TUTEUR IA &amp; RAG</small>
              <h3>Révisions sourcées sur vos cours</h3>
              <p>
                Répond à vos questions à partir des cours exacts de vos
                professeurs en montrant les actions de l’agent.
              </p>
              <span className="agent-feature-action">
                Parler à l’assistant
              </span>
            </Link>
          </div>
        </section>

        <section aria-labelledby="cta-title" className="cta-section" id="demarrer">
          <div className="cta-sparkle cta-sparkle-left"><Sparkles aria-hidden="true" /></div>
          <div className="cta-copy">
            <span className="section-eyebrow">PREMIÈRE ÉTAPE</span>
            <h2 id="cta-title">Prêt à adapter FocusFlow à votre façon d’apprendre&nbsp;?</h2>
            <p>
              Indiquez vos objectifs, vos créneaux de concentration et vos
              besoins (Standard, TDAH ou Dyslexie) pour démarrer.
            </p>
            <div className="focus-cta-actions">
              <Link className="button button-primary" to="/profile">
                Enregistrer mon profil
                <ArrowRight aria-hidden="true" size={17} />
              </Link>
            </div>
          </div>
          <div className="cta-sparkle cta-sparkle-right"><Sparkles aria-hidden="true" /></div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#top">
          <span className="brand-mark">
            <BrainCircuit aria-hidden="true" size={20} strokeWidth={2.2} />
          </span>
          <span className="brand-name">FocusFlow</span>
        </a>
        <p>Assistant étudiant proactif et adaptatif.</p>
        <a className="footer-top-link" href="#top">
          Retour en haut <ArrowUpRight aria-hidden="true" size={15} />
        </a>
        <span className="footer-note">Prototype Hackathon GDG</span>
      </footer>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<LandingPage />} path="/" />
        <Route element={<PerformancePage />} path="/dashboard" />
        <Route element={<Navigate replace to="/dashboard" />} path="/performance" />
        <Route element={<ProfilePage />} path="/profile" />
        <Route element={<AssessmentPage />} path="/assessment" />
        <Route element={<AssistantPage />} path="/assistant" />
        <Route element={<AssistantPage />} path="/alerts" />
        <Route element={<AssistantPage />} path="/tasks" />
        <Route element={<Navigate replace to="/adaptations/tdah" />} path="/adaptations" />
        <Route element={<AdaptationsPage />} path="/adaptations/tdah" />
        <Route element={<AdaptationsPage />} path="/adaptations/dyslexie" />
        <Route element={<Navigate replace to="/" />} path="*" />
      </Routes>
    </BrowserRouter>
  )
}

export default App
