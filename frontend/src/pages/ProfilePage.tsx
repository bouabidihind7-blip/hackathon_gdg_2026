import { useState, type FormEvent } from 'react'
import { BrainCircuit, Check, Sparkles } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import BackButton from '../components/BackButton'
import {
  getStudentProfile,
  saveStudentProfile,
} from '../data/studentProfile'
import './ProfilePage.css'

function ProfilePage() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(getStudentProfile)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    if (!profile.firstName.trim() || !profile.lastName.trim()) return
    saveStudentProfile(profile)
    navigate('/dashboard')
  }

  return (
    <div className="profile-shell">
      <header className="profile-header">
        <div className="profile-brand-container">
          <BackButton className="profile-back-link" iconOnly />
          <Link aria-label="FocusFlow, accueil" className="brand" to="/">
            <span className="brand-mark">
              <BrainCircuit aria-hidden="true" size={22} strokeWidth={2.2} />
            </span>
            <span className="brand-name">FocusFlow</span>
          </Link>
        </div>
      </header>

      <main className="profile-main">
        <section aria-labelledby="profile-title" className="profile-intro">
          <span className="section-eyebrow">CONNEXION · CONFIGURATION PERSONNELLE</span>
          <h1 id="profile-title">Bienvenue dans votre espace MINDIX.</h1>
          <p>
            Renseignez votre profil pour que l’agent adapte ses cours, ses conseils,
            ses sessions de révision et ses objectifs à vos besoins.
          </p>
        </section>

        <form className="profile-form" onSubmit={handleSubmit}>
          <section aria-labelledby="profile-account-title" className="profile-form-section">
            <div className="profile-section-heading">
              <span aria-hidden="true" className="profile-section-mark">
                <BrainCircuit size={22} strokeWidth={1.9} />
              </span>
              <div>
                <h2 id="profile-account-title">Mes informations</h2>
                <p>Ces informations permettront à l’assistant de personnaliser ses échanges.</p>
              </div>
            </div>

            <div className="profile-field-grid">
              <label className="profile-field">
                <span>Prénom *</span>
                <input
                  aria-invalid={submitted && !profile.firstName.trim()}
                  onChange={(event) => setProfile({
                    ...profile,
                    firstName: event.currentTarget.value,
                  })}
                  placeholder="Votre prénom"
                  required
                  value={profile.firstName}
                />
              </label>
              <label className="profile-field">
                <span>Nom *</span>
                <input
                  aria-invalid={submitted && !profile.lastName.trim()}
                  onChange={(event) => setProfile({
                    ...profile,
                    lastName: event.currentTarget.value,
                  })}
                  placeholder="Votre nom"
                  required
                  value={profile.lastName}
                />
              </label>
              <label className="profile-field">
                <span>Adresse e-mail <small>(facultative)</small></span>
                <input
                  onChange={(event) => setProfile({
                    ...profile,
                    email: event.currentTarget.value,
                  })}
                  placeholder="vous@exemple.com"
                  type="email"
                  value={profile.email}
                />
              </label>
              <label className="profile-field">
                <span>Âge</span>
                <input
                  min="10"
                  max="100"
                  onChange={(event) => setProfile({
                    ...profile,
                    age: event.currentTarget.value
                      ? Number(event.currentTarget.value)
                      : null,
                  })}
                  placeholder="Ex. : 21"
                  type="number"
                  value={profile.age ?? ''}
                />
              </label>
            </div>
          </section>

          <section aria-labelledby="profile-goal-title" className="profile-form-section">
            <div className="profile-section-heading">
              <span aria-hidden="true" className="profile-section-mark">
                <BrainCircuit size={22} strokeWidth={1.9} />
              </span>
              <div>
                <h2 id="profile-goal-title">Mon parcours</h2>
                <p>Exprimez librement votre parcours, votre métier et votre objectif.</p>
              </div>
            </div>

            <div className="profile-field-grid">
              <label className="profile-field">
                <span>Niveau d’études</span>
                <input
                  onChange={(event) => setProfile({
                    ...profile,
                    studyLevel: event.currentTarget.value,
                  })}
                  placeholder="Ex. : Licence 3, BTS, formation..."
                  value={profile.studyLevel}
                />
              </label>
              <label className="profile-field">
                <span>Domaine d’études</span>
                <input
                  onChange={(event) => setProfile({
                    ...profile,
                    fieldOfStudy: event.currentTarget.value,
                  })}
                  placeholder="Ex. : Informatique, sciences, santé..."
                  value={profile.fieldOfStudy}
                />
              </label>
            </div>

            <label className="profile-field">
              <span>Métier envisagé</span>
              <input
                onChange={(event) => setProfile({
                  ...profile,
                  careerGoal: event.currentTarget.value,
                })}
                placeholder="Ex. : ingénieur logiciel, infirmier·ère, entrepreneur..."
                value={profile.careerGoal}
              />
            </label>

            <div className="profile-field">
              <label htmlFor="profile-level">Votre niveau d’expérience</label>
              <input
                id="profile-level"
                onChange={(event) => setProfile({
                  ...profile,
                  experienceLevel: event.currentTarget.value,
                })}
                placeholder="Ex. : débutant, 2 ans d’expérience, reconversion..."
                value={profile.experienceLevel}
              />
            </div>
          </section>

          <section aria-labelledby="profile-skills-title" className="profile-form-section">
            <div className="profile-section-heading">
              <span aria-hidden="true" className="profile-section-mark">
                <BrainCircuit size={22} strokeWidth={1.9} />
              </span>
              <div>
                <h2 id="profile-skills-title">Ce que vous savez déjà faire</h2>
                <p>
                  Listez vos compétences avec vos propres mots : techniques, humaines, scolaires ou professionnelles.
                </p>
              </div>
            </div>
            <label className="profile-field">
              <span>Mes compétences acquises</span>
              <textarea
                onChange={(event) => setProfile({
                  ...profile,
                  currentSkills: event.currentTarget.value
                    .split('\n')
                    .map((skill) => skill.trim())
                    .filter(Boolean),
                })}
                placeholder={'Ex. :\nProgrammation Python\nTravail en équipe\nPrésentation orale'}
                rows={4}
                value={profile.currentSkills.join('\n')}
              />
            </label>
          </section>

          <section aria-labelledby="profile-cognitive-title" className="profile-form-section">
            <div className="profile-section-heading">
              <span aria-hidden="true" className="profile-section-mark">
                <BrainCircuit size={22} strokeWidth={1.9} />
              </span>
              <div>
                <h2 id="profile-cognitive-title">Ma façon d’apprendre</h2>
                <p>
                  Vous pouvez remplir une ou plusieurs sections. Ces indications servent à adapter les explications et le rythme.
                </p>
              </div>
            </div>

            <div className="profile-adaptation-grid">
              <article className="profile-adaptation-card profile-adaptation-tdah">
                <div className="profile-adaptation-heading">
                  <label className="profile-mode-toggle">
                    <input
                      checked={profile.cognitiveProfiles.includes('TDAH')}
                      onChange={(event) => setProfile({
                        ...profile,
                        cognitiveProfiles: event.currentTarget.checked
                          ? [...new Set([...profile.cognitiveProfiles, 'TDAH'])]
                          : profile.cognitiveProfiles.filter((item) => item !== 'TDAH'),
                      })}
                      type="checkbox"
                    />
                    <span>TDAH · activer le mode</span>
                  </label>
                  <div>
                    <h3>Une expérience guidée et fractionnée</h3>
                    <p>Pour réduire la surcharge et faciliter le passage à l’action.</p>
                  </div>
                </div>
                <ul className="profile-adaptation-list">
                  <li>Un découpage de chaque tâche en blocs de 10 à 25 minutes</li>
                  <li>Des pauses programmées entre les blocs de concentration</li>
                  <li>Une prochaine action affichée clairement, sans liste interminable</li>
                  <li>Un minuteur et une liste à cocher pour suivre l’avancement</li>
                </ul>
                <label className="profile-field">
                  <span>Comment souhaitez-vous être aidé·e avec le TDAH ?</span>
                  <textarea
                    onChange={(event) => setProfile({
                      ...profile,
                      tdahNeeds: event.currentTarget.value,
                    })}
                    placeholder="Ex. : commencer par une tâche simple, créer des rappels, éviter les consignes longues..."
                    rows={3}
                    value={profile.tdahNeeds}
                  />
                </label>
              </article>

              <article className="profile-adaptation-card profile-adaptation-dyslexia">
                <div className="profile-adaptation-heading">
                  <label className="profile-mode-toggle">
                    <input
                      checked={profile.cognitiveProfiles.includes('Dyslexie')}
                      onChange={(event) => setProfile({
                        ...profile,
                        cognitiveProfiles: event.currentTarget.checked
                          ? [...new Set([...profile.cognitiveProfiles, 'Dyslexie'])]
                          : profile.cognitiveProfiles.filter((item) => item !== 'Dyslexie'),
                      })}
                      type="checkbox"
                    />
                    <span>Dyslexie · activer le mode</span>
                  </label>
                  <div>
                    <h3>Une expérience claire et aérée</h3>
                    <p>Pour faciliter la lecture, la compréhension et la mémorisation.</p>
                  </div>
                </div>
                <ul className="profile-adaptation-list">
                  <li>Découpage en phrases séparées pour garder le fil de la lecture</li>
                  <li>Espacement et taille de texte réglables selon le confort</li>
                  <li>Lecture audio avec commandes démarrer, pause et arrêt</li>
                  <li>Texte source conservé : aucune réécriture automatique</li>
                </ul>
                <label className="profile-field">
                  <span>Comment souhaitez-vous être aidé·e avec la dyslexie ?</span>
                  <textarea
                    onChange={(event) => setProfile({
                      ...profile,
                      dyslexiaNeeds: event.currentTarget.value,
                    })}
                    placeholder="Ex. : police adaptée, espacements plus grands, reformulations simples..."
                    rows={3}
                    value={profile.dyslexiaNeeds}
                  />
                </label>
              </article>

              <article className="profile-adaptation-card profile-adaptation-autism">
                <div className="profile-adaptation-heading">
                  <label className="profile-mode-toggle">
                    <input
                      checked={profile.cognitiveProfiles.includes('Autisme')}
                      onChange={(event) => setProfile({
                        ...profile,
                        cognitiveProfiles: event.currentTarget.checked
                          ? [...new Set([...profile.cognitiveProfiles, 'Autisme'])]
                          : profile.cognitiveProfiles.filter((item) => item !== 'Autisme'),
                      })}
                      type="checkbox"
                    />
                    <span>Autisme · activer le mode</span>
                  </label>
                  <div>
                    <h3>Un cadre clair et prévisible</h3>
                    <p>Des consignes explicites, un rythme adapté et moins de surprises.</p>
                  </div>
                </div>
                <ul className="profile-adaptation-list">
                  <li>Consignes explicites, découpées en étapes numérotées</li>
                  <li>Déroulé visible avant de commencer, avec changements annoncés</li>
                  <li>Durée et pauses choisies à l’avance</li>
                  <li>Liste de vérification pour préparer et terminer la séance</li>
                </ul>
                <label className="profile-field">
                  <span>Qu’est-ce qui vous aide à apprendre ?</span>
                  <textarea
                    onChange={(event) => setProfile({
                      ...profile,
                      autismNeeds: event.currentTarget.value,
                    })}
                    placeholder="Ex. : consignes écrites, routine connue, environnement calme..."
                    rows={3}
                    value={profile.autismNeeds}
                  />
                </label>
              </article>
            </div>
          </section>

          <div className="profile-form-footer">
            <p>
              <Sparkles aria-hidden="true" size={15} />
              Prototype : vos réponses sont enregistrées dans ce navigateur uniquement.
            </p>
            <button className="button button-primary profile-submit" type="submit">
              Enregistrer mon profil
              <Check aria-hidden="true" size={17} />
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}

export default ProfilePage
