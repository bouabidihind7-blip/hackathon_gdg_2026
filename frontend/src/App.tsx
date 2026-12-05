import { useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Banknote,
  BookOpen,
  Briefcase,
  BrainCircuit,
  Building2,
  BellRing,
  Check,
  Clock3,
  Cpu,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Palette,
  ScanText,
  Sparkles,
  Stethoscope,
  Target,
  Trophy,
  X,
} from 'lucide-react'
import { careerPaths } from './data/careerPaths'
import { getStudentProfile, updateStudentCareerGoal } from './data/studentProfile'
import PerformancePage from './pages/PerformancePage'
import ProfilePage from './pages/ProfilePage'
import AssistantPage from './pages/AssistantPage'
import AdaptationsPage from './pages/AdaptationsPage'
import './App.css'

const navigation = [
  { label: 'Assistant IA', href: '/assistant', route: true },
  { label: 'Tableau de bord', href: '/dashboard', route: true },
  { label: 'Alertes', href: '/alerts', route: true },
  { label: 'Tâches', href: '/tasks', route: true },
  { label: 'TDAH & Dyslexie', href: '/adaptations', route: true },
]

const professionalDomains = [
  { name: 'Technologie', description: 'Créer, analyser et innover.', icon: Cpu },
  { name: 'Santé', description: 'Accompagner et prendre soin.', icon: Stethoscope },
  { name: 'Finance', description: 'Comprendre et éclairer les décisions.', icon: Banknote },
  { name: 'Business', description: 'Entreprendre et faire grandir.', icon: Briefcase },
  { name: 'Architecture', description: 'Imaginer des lieux et des usages.', icon: Building2 },
  { name: 'Design', description: 'Concevoir des expériences utiles.', icon: Palette },
  { name: 'Éducation', description: 'Transmettre et faire progresser.', icon: GraduationCap },
]

const skillTreePositions = [
  { x: 500, y: 50 },
  { x: 250, y: 210 },
  { x: 750, y: 210 },
  { x: 500, y: 370 },
] as const

const skillTreeLinks = [
  { from: 0, to: 1 },
  { from: 0, to: 2 },
  { from: 1, to: 3 },
  { from: 2, to: 3 },
] as const

function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [selectedCareer, setSelectedCareer] = useState(() => (
    careerPaths.find((career) => career.name === getStudentProfile().careerGoal)
    ?? careerPaths[0]
  ))

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="site-shell" id="top">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="MINDIX, accueil" onClick={closeMenu}>
          <span className="brand-mark">
            <BrainCircuit aria-hidden="true" size={22} strokeWidth={2.2} />
          </span>
          <span className="brand-name">MINDIX</span>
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
            item.route ? (
              <Link key={item.href} onClick={closeMenu} to={item.href}>
                {item.label}
              </Link>
            ) : (
              <a href={item.href} key={item.href} onClick={closeMenu}>
                {item.label}
              </a>
            )
          ))}
          <Link className="dashboard-nav-link" onClick={closeMenu} to="/dashboard">
            Mon espace
          </Link>
          <Link className="header-cta" onClick={closeMenu} to="/profile">
            Créer mon profil
            <ArrowRight aria-hidden="true" size={16} />
          </Link>
        </nav>
      </header>

      <main>
        <section aria-labelledby="hero-title" className="hero-section">
          <div className="hero-copy">
            <div className="eyebrow">
              <Sparkles aria-hidden="true" size={15} />
              <span>PLATEFORME D’APPRENTISSAGE · TOUS LES DOMAINES</span>
            </div>
            <h1 id="hero-title">
              Un assistant IA
              <span className="hero-highlight"> qui apprend avec vous.</span>
            </h1>
            <p className="hero-description">
              MINDIX analyse votre profil, votre charge de travail et vos besoins
              pour organiser vos tâches, anticiper vos échéances et adapter chaque
              cours à votre façon d’apprendre.
            </p>
            <div className="hero-actions">
              <Link className="button button-sky" to="/assistant">
                Parler à MINDIX
                <ArrowRight aria-hidden="true" size={17} />
              </Link>
            </div>
          </div>

          <div className="hero-visual">
            <div
              aria-label="MINDIX entouré de domaines d’apprentissage : technologie, santé, finance, business, architecture, design et éducation."
              className="ai-composition"
              role="img"
            >
              <span aria-hidden="true" className="ai-orbit ai-orbit-outer" />
              <span aria-hidden="true" className="ai-orbit ai-orbit-inner" />
              <div className="ai-core">
                <span aria-hidden="true" className="ai-core-icon">
                  <BrainCircuit size={28} strokeWidth={1.7} />
                </span>
                <span className="ai-core-label">MINDIX · APPRENTISSAGE IA</span>
                <strong>Votre potentiel,<br />en mouvement.</strong>
                <span className="ai-core-caption">Un parcours fait pour apprendre</span>
              </div>
              {professionalDomains.map(({ name, icon: DomainIcon }, index) => (
                <div className={`domain-chip domain-chip-${index + 1}`} key={name}>
                  <span aria-hidden="true" className="domain-chip-icon">
                    <DomainIcon size={18} strokeWidth={1.8} />
                  </span>
                  <span>{name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="assistant-title" className="agent-features-section" id="assistant">
          <div className="agent-features-heading">
            <span className="section-eyebrow">UN ASSISTANT, UNE VUE D’ENSEMBLE</span>
            <h2 id="assistant-title">Tout ce dont vous avez besoin pour avancer</h2>
          </div>
          <div className="agent-features-grid">
            <Link className="agent-feature-card agent-feature-link" id="alertes" to="/alerts">
              <span className="agent-feature-icon"><BellRing aria-hidden="true" /></span>
              <small>ALERTES INTELLIGENTES</small>
              <h3>Anticipez la surcharge</h3>
              <p>L’agent détecte les échéances importantes et signale les semaines les plus chargées.</p>
              <span className="agent-feature-action">Voir mes alertes <ArrowRight aria-hidden="true" size={15} /></span>
            </Link>
            <Link className="agent-feature-card agent-feature-link" id="taches" to="/tasks">
              <span className="agent-feature-icon"><Clock3 aria-hidden="true" /></span>
              <small>RÉTROPLANNING</small>
              <h3>Transformez les objectifs en tâches</h3>
              <p>Les examens deviennent des séances courtes, placées dans les moments disponibles.</p>
              <span className="agent-feature-action">Voir mes tâches <ArrowRight aria-hidden="true" size={15} /></span>
            </Link>
            <Link className="agent-feature-card agent-feature-link" id="adaptations" to="/adaptations">
              <span className="agent-feature-icon"><ScanText aria-hidden="true" /></span>
              <small>TDAH &amp; DYSLEXIE</small>
              <h3>Apprenez dans votre format</h3>
              <p>Consignes fractionnées, rappels, cartes mentales ou textes clairs et aérés.</p>
              <span className="agent-feature-action">Voir mes adaptations <ArrowRight aria-hidden="true" size={15} /></span>
            </Link>
            <Link className="agent-feature-card agent-feature-link" to="/dashboard">
              <span className="agent-feature-icon"><LayoutDashboard aria-hidden="true" /></span>
              <small>TABLEAU DE BORD</small>
              <h3>Suivez votre progression</h3>
              <p>Objectifs, compétences, modules et outils personnels réunis dans un seul espace.</p>
              <span className="agent-feature-action">Ouvrir mon espace <ArrowRight aria-hidden="true" size={15} /></span>
            </Link>
          </div>
        </section>

        <section aria-labelledby="domains-title" className="domains-section" id="domaines">
          <div className="domains-intro">
            <span className="section-eyebrow">UNE APPROCHE QUI S’ADAPTE À VOUS</span>
            <h2 id="domains-title">Un potentiel, plusieurs chemins</h2>
            <p>
              Vos compétences et vos ambitions sont uniques. MINDIX vous aide à
              progresser dans votre domaine, et à ouvrir de nouvelles possibilités.
            </p>
          </div>
          <div className="domains-grid">
            {professionalDomains.map(({ name, description, icon: DomainIcon }) => (
              <article className="domain-card" key={name}>
                <span aria-hidden="true" className="domain-card-icon">
                  <DomainIcon size={19} strokeWidth={1.8} />
                </span>
                <h3>{name}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="features-title" className="transformation-section" id="fonctionnalites">
          <div className="transformation-copy">
            <span className="section-eyebrow">VOTRE PARCOURS D’APPRENTISSAGE</span>
            <h2 id="features-title">De votre profil à votre objectif professionnel.</h2>
            <p>
              MINDIX part de votre profil pour proposer des modules et des exercices
              adaptés au métier que vous souhaitez explorer.
            </p>
            <div className="career-path-selector" id="demo-parcours">
              <label htmlFor="career-target">Explorer un métier</label>
              <select
                id="career-target"
                onChange={(event) => {
                  const nextCareer = careerPaths.find(
                    (career) => career.name === event.currentTarget.value,
                  )
                  if (nextCareer) {
                    setSelectedCareer(nextCareer)
                    updateStudentCareerGoal(nextCareer.name)
                  }
                }}
                value={selectedCareer.name}
              >
                {careerPaths.map((career) => (
                  <option key={career.name} value={career.name}>
                    {career.name}
                  </option>
                ))}
              </select>
              <small className="career-demo-note">
                Exemples de démonstration ; le métier réel sera précisé à partir du profil étudiant.
              </small>
            </div>
            <ol aria-label="Les étapes de votre apprentissage" className="learning-flow">
              <li><span>01</span><strong>Votre profil</strong></li>
              <li><span>02</span><strong>Modules adaptés</strong></li>
              <li><span>03</span><strong>Pratique & progrès</strong></li>
            </ol>
          </div>

          <div aria-label={`Progression exemple vers le métier de ${selectedCareer.name}`} className="growth-board">
            <div className="growth-board-heading">
              <div>
                <span>LA TRANSFORMATION, ÉTAPE PAR ÉTAPE</span>
                <strong>{selectedCareer.name}</strong>
              </div>
              <span className="growth-board-tag">PARCOURS EXEMPLE</span>
            </div>

            <div aria-label={`Progression du parcours ${selectedCareer.name}`} className="growth-map">
              <svg
                aria-hidden="true"
                className="growth-curve"
                preserveAspectRatio="none"
                viewBox="0 0 1000 480"
              >
                <defs>
                  <linearGradient id="growth-curve-gradient" x1="0" x2="1" y1="1" y2="0">
                    <stop offset="0%" stopColor="#c8edf7" />
                    <stop offset="100%" stopColor="#76c5df" />
                  </linearGradient>
                </defs>
                <path
                  className="growth-curve-halo"
                  d="M 125 301 C 215 301, 280 224, 375 224 S 535 147, 625 147 S 785 70, 875 70"
                />
                <path
                  className="growth-curve-line"
                  d="M 125 301 C 215 301, 280 224, 375 224 S 535 147, 625 147 S 785 70, 875 70"
                />
              </svg>

              {selectedCareer.stages.map((stage, index) => {
                const StageIcon = stage.icon
                return (
                  <div className={`growth-milestone growth-milestone-${index + 1}`} key={stage.title}>
                    <span className="growth-marker">
                      <StageIcon aria-hidden="true" size={19} />
                    </span>
                    <span className="growth-milestone-copy">
                      <strong>{stage.title}</strong>
                    </span>
                  </div>
                )
              })}
            </div>

            <div className="growth-goal">
              <span className="growth-goal-icon">
                <Trophy aria-hidden="true" size={19} />
              </span>
              <span className="growth-goal-copy">
                <small>OBJECTIF FINAL</small>
                <strong>{selectedCareer.name}</strong>
              </span>
              <span className="growth-goal-status">À démontrer en pratique</span>
            </div>
          </div>
        </section>

        <section aria-labelledby="method-title" className="method-section" id="methode">
          <div className="method-intro">
            <span className="section-eyebrow">VOTRE PROGRESSION, ÉTAPE PAR ÉTAPE</span>
            <h2 id="method-title">Un cap clair. Des progrès visibles.</h2>
            <p>
              Partez de votre ambition et transformez-la en actions concrètes, à
              votre rythme.
            </p>
            <a className="text-link" href="#parcours">
              Voir un exemple de compétences
              <ArrowRight aria-hidden="true" size={16} />
            </a>
          </div>

          <div className="skill-tree-panel">
            <div className="skill-tree-heading">
              <span>ARBRE DE COMPÉTENCES</span>
              <strong>{selectedCareer.name}</strong>
            </div>
            <div
              aria-label={`Arbre de ${selectedCareer.name}: ${selectedCareer.proofSkills[0]} ouvre ${selectedCareer.proofSkills[1]} et ${selectedCareer.proofSkills[2]}, qui préparent ${selectedCareer.proofSkills[3]}.`}
              className="skill-tree-map"
              role="group"
            >
              <svg
                aria-hidden="true"
                className="skill-tree-edges"
                preserveAspectRatio="none"
                viewBox="0 0 1000 420"
              >
                <defs>
                  <marker
                    id="skill-tree-arrow"
                    markerHeight="10"
                    markerWidth="10"
                    orient="auto"
                    refX="8"
                    refY="5"
                  >
                    <path d="M0 0L10 5L0 10Z" fill="#76c5df" />
                  </marker>
                </defs>
                {skillTreeLinks.map(({ from, to }) => {
                  const source = skillTreePositions[from]
                  const target = skillTreePositions[to]
                  const startY = source.y + 36
                  const endY = target.y - 36
                  const controlY = (startY + endY) / 2
                  return (
                    <path
                      className="skill-tree-link"
                      d={`M ${source.x} ${startY} C ${source.x} ${controlY}, ${target.x} ${controlY}, ${target.x} ${endY}`}
                      key={`${from}-${to}`}
                      markerEnd="url(#skill-tree-arrow)"
                    />
                  )
                })}
              </svg>

              {selectedCareer.proofSkills.map((skill, index) => {
                const SkillIcon = index === 0
                  ? Target
                  : index === selectedCareer.proofSkills.length - 1
                    ? Trophy
                    : index === 1
                      ? BookOpen
                      : BrainCircuit
                const nodeType = index === 0
                  ? 'FONDATION'
                  : index === selectedCareer.proofSkills.length - 1
                    ? 'DÉFI FINAL'
                    : `BRANCHE ${index === 1 ? 'A' : 'B'}`
                const prerequisites = index === 0
                  ? []
                  : index === selectedCareer.proofSkills.length - 1
                    ? selectedCareer.proofSkills.slice(1, 3)
                    : [selectedCareer.proofSkills[0]]
                return (
                  <div
                    aria-label={`${skill}${prerequisites.length === 0 ? ', compétence de base' : `, dépend de ${prerequisites.join(' et ')}`}`}
                    className={`skill-tree-node skill-tree-node-${index + 1}`}
                    key={skill}
                  >
                    <span className="skill-tree-node-marker">
                      <SkillIcon aria-hidden="true" size={20} />
                    </span>
                    <span className="skill-tree-node-copy">
                      <small>{nodeType}</small>
                      <strong>{skill}</strong>
                    </span>
                  </div>
                )
              })}
            </div>
            <p className="skill-tree-legend">
              <ArrowRight aria-hidden="true" size={14} />
              Les flèches montrent les prérequis qui débloquent les compétences suivantes.
            </p>
          </div>
        </section>

        <section aria-labelledby="competencies-title" className="competency-section" id="competences">
          <div className="competency-copy">
            <span className="section-eyebrow">APPRENDRE, PRATIQUER, PROGRESSER</span>
            <h2 id="competencies-title">
              Chaque compétence se construit.
              <span> La pratique la fait grandir.</span>
            </h2>
            <p>
              Les modules associent une courte leçon, un exercice guidé et un retour
              pour vous aider à appliquer ce que vous apprenez.
            </p>
            <ul className="competency-list">
              <li><Check aria-hidden="true" size={16} /> Apprenez à votre rythme</li>
              <li><Check aria-hidden="true" size={16} /> Pratiquez avec des défis adaptés</li>
              <li><Check aria-hidden="true" size={16} /> Suivez votre progression</li>
            </ul>
          </div>
          <article aria-label={`Exemple de module d’apprentissage sur ${selectedCareer.proofSkills[0]}`} className="learning-module-card">
            <div className="learning-module-heading">
              <span className="learning-module-icon"><BookOpen aria-hidden="true" size={18} /></span>
              <span>MODULE D’APPRENTISSAGE</span>
              <small>EXEMPLE · 15 MIN</small>
            </div>
            <span className="learning-module-skill">{selectedCareer.name} · {selectedCareer.proofSkills[0]}</span>
            <h3>{selectedCareer.stages[0].title}</h3>
            <p className="learning-module-intro">
              Une première étape pour comprendre et commencer à pratiquer cette compétence.
            </p>
            <div className="learning-activity">
              <span>EXERCICE GUIDÉ</span>
              <p>
                Pensez à une situation concrète où vous pourriez mobiliser la compétence
                « {selectedCareer.proofSkills[0]} ». Quelle serait votre première action ?
              </p>
            </div>
            <p className="learning-feedback">
              <Sparkles aria-hidden="true" size={15} />
              Un retour vous aidera à identifier votre prochaine piste de progrès.
            </p>
            <span className="learning-module-disclaimer">Contenu de démonstration · Pas encore généré par l’IA</span>
          </article>
        </section>

        <section aria-labelledby="path-title" className="path-section" id="parcours">
          <div className="path-section-copy">
            <span className="section-eyebrow">UN PREMIER EXEMPLE</span>
            <h2 id="path-title">{selectedCareer.heading}</h2>
            <p>{selectedCareer.summary}</p>
            <Link className="button button-light" to="/profile">
              Créer mon profil d’apprenant
              <ArrowRight aria-hidden="true" size={17} />
            </Link>
          </div>
          <div className="path-details">
            <div
              aria-label={`Exemple de parcours ${selectedCareer.name}`}
              aria-live="polite"
              className="path-steps"
            >
              {selectedCareer.stages.map((stage, index) => {
                const StageIcon = stage.icon
                return (
                  <div className={`path-step${index === 0 ? ' is-active' : ''}`} key={stage.title}>
                    <span className="path-step-icon"><StageIcon aria-hidden="true" size={20} /></span>
                    <span><small>{stage.phase}</small><strong>{stage.title}</strong></span>
                    <span className="path-step-state">{stage.status}</span>
                  </div>
                )
              })}
            </div>
            <div aria-live="polite" className="path-proof-skills">
              <span>COMPÉTENCES À DÉMONTRER</span>
              <ul>
                {selectedCareer.proofSkills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section aria-labelledby="cta-title" className="cta-section" id="demarrer">
          <div className="cta-sparkle cta-sparkle-left"><Sparkles aria-hidden="true" /></div>
          <div className="cta-copy">
            <span className="section-eyebrow">VOTRE PROCHAINE ÉTAPE COMMENCE ICI</span>
            <h2 id="cta-title">Prêt à donner une direction à votre apprentissage&nbsp;?</h2>
            <p>Créez votre profil pour découvrir un parcours d’apprentissage adapté à votre objectif.</p>
            <Link className="button button-primary" to="/profile">
              Créer mon profil d’apprenant
              <ArrowRight aria-hidden="true" size={17} />
            </Link>
          </div>
          <div className="cta-sparkle cta-sparkle-right"><Sparkles aria-hidden="true" /></div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#top">
          <span className="brand-mark">
            <BrainCircuit aria-hidden="true" size={20} strokeWidth={2.2} />
          </span>
          <span className="brand-name">MINDIX</span>
        </a>
        <p>Apprendre pour mieux faire.</p>
        <a className="footer-top-link" href="#top">
          Retour en haut <ArrowUpRight aria-hidden="true" size={15} />
        </a>
        <span className="footer-note">Un prototype en construction</span>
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
        <Route element={<AssistantPage />} path="/assistant" />
        <Route element={<AssistantPage />} path="/alerts" />
        <Route element={<AssistantPage />} path="/tasks" />
        <Route element={<AdaptationsPage />} path="/adaptations" />
        <Route element={<Navigate replace to="/" />} path="*" />
      </Routes>
    </BrowserRouter>
  )
}

export default App
