import { useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BrainCircuit,
  Check,
  Compass,
  Menu,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  X,
} from 'lucide-react'
import './App.css'

const navigation = [
  { label: 'La méthode', href: '#methode' },
  { label: 'Apprendre avec l’IA', href: '#fonctionnalites' },
  { label: 'Les compétences', href: '#competences' },
]

const careerPaths = [
  {
    name: 'Chef de projet',
    heading: 'Cap sur la gestion de projet.',
    summary:
      'Du cadrage des besoins jusqu’à la conduite d’un projet avec une équipe.',
    stages: [
      { phase: 'CADRAGE', title: 'Objectifs & besoins', status: 'Départ', icon: Target },
      { phase: 'ORGANISATION', title: 'Planification & priorités', status: 'Étape clé', icon: Compass },
      { phase: 'COLLABORATION', title: 'Communication d’équipe', status: 'À explorer', icon: BookOpen },
      { phase: 'MISE EN PRATIQUE', title: 'Défi : piloter un projet', status: 'Preuve à construire', icon: Trophy },
    ],
    proofSkills: ['Planification', 'Priorisation', 'Communication', 'Gestion des risques'],
  },
  {
    name: 'Product Designer',
    heading: 'Cap sur le design produit.',
    summary:
      'De la compréhension des besoins jusqu’au prototypage et aux tests d’une expérience.',
    stages: [
      { phase: 'RECHERCHE', title: 'Besoins des utilisateurs', status: 'Départ', icon: Target },
      { phase: 'STRUCTURE', title: 'Parcours & wireframes', status: 'Étape clé', icon: Compass },
      { phase: 'CONCEPTION', title: 'Prototypage d’interface', status: 'À explorer', icon: BookOpen },
      { phase: 'MISE EN PRATIQUE', title: 'Défi : tester une expérience', status: 'Preuve à construire', icon: Trophy },
    ],
    proofSkills: ['Recherche UX', 'Wireframes', 'Prototypage', 'Tests utilisateurs'],
  },
  {
    name: 'Data Engineer',
    heading: 'Cap sur le métier de Data Engineer.',
    summary:
      'Des fondamentaux Python et SQL jusqu’à la conception de pipelines de données.',
    stages: [
      { phase: 'FONDAMENTAUX', title: 'Python & logique', status: 'Départ', icon: BookOpen },
      { phase: 'DONNÉES', title: 'SQL & bases de données', status: 'Étape clé', icon: Compass },
      { phase: 'INGÉNIERIE', title: 'ETL & pipelines', status: 'À explorer', icon: Target },
      { phase: 'MISE EN PRATIQUE', title: 'Défi : pipeline de données', status: 'Preuve à construire', icon: Trophy },
    ],
    proofSkills: ['Python', 'SQL', 'ETL', 'Modélisation'],
  },
  {
    name: 'Ingénieur cybersécurité',
    heading: 'Cap sur la cybersécurité.',
    summary:
      'Des fondamentaux systèmes et réseaux jusqu’à l’analyse de situations de sécurité.',
    stages: [
      { phase: 'FONDAMENTAUX', title: 'Réseaux & Linux', status: 'Départ', icon: BookOpen },
      { phase: 'PROTECTION', title: 'Sécurité applicative', status: 'Étape clé', icon: Compass },
      { phase: 'DÉTECTION', title: 'Analyse d’incidents', status: 'À explorer', icon: Target },
      { phase: 'MISE EN PRATIQUE', title: 'Défi : réponse à incident', status: 'Preuve à construire', icon: Trophy },
    ],
    proofSkills: ['Réseaux', 'Linux', 'Sécurité web', 'Analyse d’incident'],
  },
  {
    name: 'Développeur logiciel',
    heading: 'Cap sur le développement logiciel.',
    summary:
      'Des bases de programmation jusqu’à la réalisation et aux tests d’une application.',
    stages: [
      { phase: 'FONDAMENTAUX', title: 'Programmation & Git', status: 'Départ', icon: BookOpen },
      { phase: 'DÉVELOPPEMENT', title: 'API & tests', status: 'Étape clé', icon: Compass },
      { phase: 'CONCEPTION', title: 'Architecture logicielle', status: 'À explorer', icon: Target },
      { phase: 'MISE EN PRATIQUE', title: 'Défi : construire un service', status: 'Preuve à construire', icon: Trophy },
    ],
    proofSkills: ['Programmation', 'Git', 'API REST', 'Tests'],
  },
  {
    name: 'Ingénieur IA',
    heading: 'Cap sur l’ingénierie IA.',
    summary:
      'Des bases Python et machine learning jusqu’au prototypage d’une solution IA.',
    stages: [
      { phase: 'FONDAMENTAUX', title: 'Python & données', status: 'Départ', icon: BookOpen },
      { phase: 'APPRENTISSAGE', title: 'Machine learning', status: 'Étape clé', icon: Compass },
      { phase: 'IA GÉNÉRATIVE', title: 'LLM & RAG', status: 'À explorer', icon: Target },
      { phase: 'MISE EN PRATIQUE', title: 'Défi : assistant IA', status: 'Preuve à construire', icon: Trophy },
    ],
    proofSkills: ['Python', 'Machine learning', 'LLM & RAG', 'Évaluation'],
  },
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

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [selectedCareer, setSelectedCareer] = useState(careerPaths[0])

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
            <a href={item.href} key={item.href} onClick={closeMenu}>
              {item.label}
            </a>
          ))}
          <a className="header-cta" href="#demarrer" onClick={closeMenu}>
            Découvrir MINDIX
            <ArrowUpRight aria-hidden="true" size={16} />
          </a>
        </nav>
      </header>

      <main>
        <section aria-labelledby="hero-title" className="hero-section">
          <div className="hero-copy">
            <div className="eyebrow">
              <Sparkles aria-hidden="true" size={15} />
              <span>APPRENDRE · PRATIQUER · PROGRESSER</span>
            </div>
            <h1 id="hero-title">
              Faites grandir
              <span className="hero-highlight"> votre potentiel.</span>
            </h1>
            <p className="hero-description">
              Des parcours personnalisés, des explications IA et des défis concrets
              pour progresser vers le métier ou les compétences qui vous attirent.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#demo-parcours">
                Choisir mon métier
                <ArrowRight aria-hidden="true" size={17} />
              </a>
              <a className="button button-quiet" href="#methode">
                Comment ça marche
                <ArrowDown aria-hidden="true" size={16} />
              </a>
            </div>
            <div className="hero-promise">
              <span className="promise-icon">
                <Target aria-hidden="true" size={18} />
              </span>
              <p>
                <strong>Un objectif. Un plan. Des preuves.</strong>
                <span>Apprenez pour savoir faire, pas seulement pour savoir.</span>
              </p>
            </div>
          </div>

          <div className="hero-visual">
            <div className="server-scene">
              <img
                alt="Écran d’ordinateur affichant du code dans une lumière bleue et violette"
                className="server-photo"
                src="/images/hero-code.jpg"
              />
              <div aria-hidden="true" className="server-shade" />

              <div className="scene-topline">
                <span className="scene-brand">
                  <ShieldCheck aria-hidden="true" size={16} />
                  MINDIX · APPRENDRE EN PRATIQUANT
                </span>
                <a
                  className="photo-credit"
                  href="https://unsplash.com/photos/laptop-screen-displaying-colorful-code-8qEB0fTe9Vw"
                  rel="noreferrer"
                  target="_blank"
                >
                  Photo : Mohammad Rahmani
                </a>
              </div>

              <div className="scene-copy">
                <span>APPRENDRE · PRATIQUER · ÉVOLUER</span>
                <h2>Des objectifs aux compétences concrètes.</h2>
                <p>Explorez un domaine et avancez à votre rythme.</p>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="features-title" className="transformation-section" id="fonctionnalites">
          <div className="transformation-copy">
            <span className="section-eyebrow">UNE PROGRESSION QUI VOUS APPARTIENT</span>
            <h2 id="features-title">De votre idée à votre objectif professionnel.</h2>
            <p>
              Choisissez une carrière : un seul agent IA transforme votre ambition
              en étapes concrètes et en défis adaptés au métier visé.
            </p>
            <div className="career-path-selector" id="demo-parcours">
              <label htmlFor="career-target">Ma carrière cible</label>
              <select
                id="career-target"
                onChange={(event) => {
                  const nextCareer = careerPaths.find(
                    (career) => career.name === event.currentTarget.value,
                  )
                  if (nextCareer) setSelectedCareer(nextCareer)
                }}
                value={selectedCareer.name}
              >
                {careerPaths.map((career) => (
                  <option key={career.name} value={career.name}>
                    {career.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="single-agent-note">
              <span className="single-agent-icon">
                <BrainCircuit aria-hidden="true" size={19} />
              </span>
              <span>
                <strong>Un seul agent, tout au long du parcours</strong>
                <small>Explications, ressources, défis et suivi évoluent avec vos progrès.</small>
              </span>
            </div>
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
                    <stop offset="0%" stopColor="#b8dfed" />
                    <stop offset="100%" stopColor="#288bb1" />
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
              Voir un exemple de parcours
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
                    <path d="M0 0L10 5L0 10Z" fill="#68abc3" />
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
            <span className="section-eyebrow">PAS DE PROGRÈS SANS PREUVE</span>
            <h2 id="competencies-title">
              Les questions ouvrent la voie.
              <span> La pratique révèle les compétences.</span>
            </h2>
            <p>
              Une compétence se développe en apprenant, puis se démontre en
              l’appliquant. MINDIX met en avant vos acquis, vos défis réalisés et
              les points à travailler.
            </p>
            <ul className="competency-list">
              <li><Check aria-hidden="true" size={16} /> Suivez vos compétences en développement</li>
              <li><Check aria-hidden="true" size={16} /> Valorisez les preuves issues de la pratique</li>
              <li><Check aria-hidden="true" size={16} /> Identifiez votre prochaine étape</li>
            </ul>
          </div>

        </section>

        <section aria-labelledby="path-title" className="path-section" id="parcours">
          <div className="path-section-copy">
            <span className="section-eyebrow">UN PREMIER EXEMPLE</span>
            <h2 id="path-title">{selectedCareer.heading}</h2>
            <p>{selectedCareer.summary}</p>
            <a className="button button-light" href="#demarrer">
              Découvrir l’approche MINDIX
              <ArrowRight aria-hidden="true" size={17} />
            </a>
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
            <p>Découvrez comment MINDIX peut vous accompagner vers votre objectif professionnel.</p>
            <a className="button button-primary" href="#top">
              Revenir au début
              <ArrowUpRight aria-hidden="true" size={17} />
            </a>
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

export default App
