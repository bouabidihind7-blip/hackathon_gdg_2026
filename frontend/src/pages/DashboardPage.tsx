import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BrainCircuit,
  Check,
  Cloud,
  Link2,
  Sparkles,
  Target,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { careerPaths } from '../data/careerPaths'
import { dashboardDemoData } from '../data/dashboardDemoData'
import { getStudentProfile } from '../data/studentProfile'
import './DashboardPage.css'

function DashboardPage() {
  const { googleServices } = dashboardDemoData
  const profile = getStudentProfile()
  const savedCareer = careerPaths.find((career) => career.name === profile.careerGoal)
  const careerGoalName = profile.careerGoal || savedCareer?.name || 'Votre objectif'
  const proofSkills = savedCareer?.proofSkills
    ?? (profile.currentSkills.length ? profile.currentSkills : ['Compétences à définir'])
  const skills = proofSkills.map((name) => {
    const isMastered = profile.currentSkills.includes(name)
    return {
      id: name,
      name,
      mastered: [
        isMastered
          ? 'Vous l’avez indiquée comme déjà acquise dans votre profil.'
          : 'Pas encore indiquée comme maîtrisée dans votre profil.',
      ],
      toDevelop: [
        isMastered
          ? 'À confirmer par des évaluations et la pratique.'
          : 'À explorer dans votre parcours.',
      ],
    }
  })
  const masteredCount = profile.currentSkills.length
  const skillProgressPercentage = skills.length
    ? Math.round((masteredCount / skills.length) * 100)
    : 0
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null)
  const selectedSkill = skills.find((skill) => skill.id === selectedSkillId)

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
          <span className="dashboard-demo-label">
            <Sparkles aria-hidden="true" size={14} />
            Démo · Données fictives
          </span>
          <Link className="dashboard-back-link" to="/">
            <ArrowLeft aria-hidden="true" size={15} />
            Retour au site
          </Link>
        </div>
      </header>

      <main className="dashboard-main">
        <section aria-labelledby="dashboard-title" className="dashboard-welcome">
          <span className="section-eyebrow">MON ESPACE MINDIX</span>
          <h1 id="dashboard-title">
            {profile.firstName ? `Bienvenue, ${profile.firstName}.` : 'Votre progression, en un coup d’œil.'}
          </h1>
          <p>
            Un aperçu de votre profil, des modules d’apprentissage et des compétences à développer.
            {profile.cognitiveProfiles.length > 0 && (
              <> Adaptation : {profile.cognitiveProfiles.join(' + ')}.</>
            )}
          </p>
          <Link className="dashboard-profile-link" to="/performance">
            Consulter mes performances
            <ArrowRight aria-hidden="true" size={14} />
          </Link>
        </section>

        <section aria-label="Aperçu de votre espace" className="dashboard-grid">
          <article className="dashboard-module">
            <div className="dashboard-module-heading">
              <span className="dashboard-module-icon"><Target aria-hidden="true" size={19} /></span>
              <span className="dashboard-module-label">MON OBJECTIF</span>
            </div>
            <h2>{careerGoalName}</h2>
            <p className="dashboard-career-note">
              Niveau déclaré : {profile.experienceLevel}
              {profile.learningGoal && <> · Objectif : {profile.learningGoal}</>}
            </p>
            <Link className="dashboard-profile-link" to="/profile">
              Compléter ou modifier mon profil
              <ArrowRight aria-hidden="true" size={14} />
            </Link>
            <p className="dashboard-career-note">
              Métier indicatif · Les données du profil sont enregistrées dans ce navigateur.
            </p>
            <span className="dashboard-module-footnote">Profil de démonstration</span>
          </article>

          <article className="dashboard-module">
            <div className="dashboard-module-heading">
              <span className="dashboard-module-icon"><Check aria-hidden="true" size={19} /></span>
              <span className="dashboard-module-label">MES COMPÉTENCES</span>
            </div>
            <div className="dashboard-progress-summary">
              <strong>{masteredCount} sur {skills.length}</strong>
              <span>déclarées acquises</span>
            </div>
            <div
              aria-label={`${skillProgressPercentage}% des compétences déclarées comme acquises`}
              className="dashboard-progress-track"
              role="img"
            >
              <span style={{ width: `${skillProgressPercentage}%` }} />
            </div>
            <ul className="dashboard-skill-list">
              {skills.map((skill) => (
                <li key={skill.id}>
                  <button
                    aria-controls="dashboard-skill-details"
                    aria-label={`${skill.name}${profile.currentSkills.includes(skill.name) ? ', indiquée comme acquise' : ''}`}
                    aria-expanded={selectedSkillId === skill.id}
                    className={`dashboard-skill-button${selectedSkillId === skill.id ? ' is-selected' : ''}${profile.currentSkills.includes(skill.name) ? ' is-mastered' : ''}`}
                    onClick={() => setSelectedSkillId(
                      selectedSkillId === skill.id ? null : skill.id,
                    )}
                    type="button"
                  >
                    {skill.name}
                    {profile.currentSkills.includes(skill.name) && (
                      <Check aria-hidden="true" size={12} />
                    )}
                    <ArrowRight aria-hidden="true" size={12} />
                  </button>
                </li>
              ))}
            </ul>
            <div
              aria-live="polite"
              className="dashboard-skill-detail"
              hidden={!selectedSkill}
              id="dashboard-skill-details"
            >
              {selectedSkill && (
                <>
                  <div className="dashboard-skill-detail-heading">
                    <h3>{selectedSkill.name}</h3>
                    <span>Votre profil</span>
                  </div>
                  <div className="dashboard-skill-detail-columns">
                    <div>
                      <h4><Check aria-hidden="true" size={14} /> Déjà acquise</h4>
                      <ul>
                        {selectedSkill.mastered.map((point) => <li key={point}>{point}</li>)}
                      </ul>
                    </div>
                    <div>
                      <h4><Target aria-hidden="true" size={14} /> À explorer</h4>
                      <ul>
                        {selectedSkill.toDevelop.map((point) => <li key={point}>{point}</li>)}
                      </ul>
                    </div>
                  </div>
                  <p className="dashboard-skill-detail-note">
                    Auto-évaluation provisoire. Les niveaux seront affinés par les évaluations
                    et les échanges avec l’agent MINDIX.
                  </p>
                </>
              )}
            </div>
          </article>

          <article className="dashboard-module">
            <div className="dashboard-module-heading">
              <span className="dashboard-module-icon"><BookOpen aria-hidden="true" size={19} /></span>
              <span className="dashboard-module-label">MES MODULES D’APPRENTISSAGE</span>
            </div>
            <span className="dashboard-status">Exemple · 15 min</span>
            <h2>{savedCareer?.stages[0].title ?? 'Votre premier module personnalisé'}</h2>
            <p>
              Une courte leçon et un exercice pour pratiquer « {proofSkills[0]} ».
            </p>
            <ul className="dashboard-learning-steps">
              <li><BookOpen aria-hidden="true" size={15} /> Comprendre une notion</li>
              <li><Target aria-hidden="true" size={15} /> L’appliquer dans un exercice</li>
              <li><Check aria-hidden="true" size={15} /> Faire le point sur ses acquis</li>
            </ul>
            <p className="dashboard-module-footnote">
              Contenu fictif · Pas encore généré par l’IA
            </p>
          </article>

          <article className="dashboard-module">
            <div className="dashboard-module-heading">
              <span className="dashboard-module-icon"><Link2 aria-hidden="true" size={19} /></span>
              <span className="dashboard-module-label">MES OUTILS GOOGLE</span>
            </div>
            <p className="dashboard-integrations-intro">
              Vos ressources pourront être reliées à votre espace MINDIX.
            </p>
            <ul className="dashboard-integration-list">
              {googleServices.map((service, index) => {
                const ServiceIcon = index === 0 ? BookOpen : Cloud
                return (
                  <li key={service.name}>
                    <span className="dashboard-service-icon">
                      <ServiceIcon aria-hidden="true" size={17} />
                    </span>
                    <span className="dashboard-service-copy">
                      <strong>{service.name}</strong>
                      <small>{service.label}</small>
                    </span>
                    <span className="dashboard-status">À connecter</span>
                  </li>
                )
              })}
            </ul>
            <p className="dashboard-module-footnote">
              Connexion disponible après configuration de l’accès Google.
            </p>
          </article>
        </section>
      </main>

      <footer className="dashboard-footer">
        Espace de démonstration · Les informations affichées sont fictives.
      </footer>
    </div>
  )
}

export default DashboardPage
