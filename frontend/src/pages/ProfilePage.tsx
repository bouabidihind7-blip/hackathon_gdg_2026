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
          <Link aria-label="MINDIX, tableau de bord" className="brand" to="/dashboard">
            <span className="brand-mark">
              <BrainCircuit aria-hidden="true" size={22} strokeWidth={2.2} />
            </span>
            <span className="brand-name">MINDIX</span>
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
              <span className="profile-section-number">IDENTITÉ</span>
              <div>
                <h2 id="profile-account-title">Votre identité</h2>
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
              <span className="profile-section-number">DIRECTION</span>
              <div>
                <h2 id="profile-goal-title">Votre direction</h2>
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
              <span className="profile-section-number">COMPÉTENCES</span>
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
              <span className="profile-section-number">ADAPTATION</span>
              <div>
                <h2 id="profile-cognitive-title">Deux façons différentes d’être accompagné</h2>
                <p>
                  Parcourez uniquement la section qui correspond à vos besoins.
                  Chaque profil produit une expérience adaptée.
                </p>
              </div>
            </div>

            <div className="profile-adaptation-grid">
              <article className="profile-adaptation-card profile-adaptation-tdah">
                <div className="profile-adaptation-heading">
                  <span className="profile-adaptation-tag">TDAH</span>
                  <div>
                    <h3>Une expérience guidée et fractionnée</h3>
                    <p>Pour réduire la surcharge et faciliter le passage à l’action.</p>
                  </div>
                </div>
                <ul className="profile-adaptation-list">
                  <li>Objectifs courts et prioritaires</li>
                  <li>Sessions courtes avec pauses</li>
                  <li>Une prochaine action clairement indiquée</li>
                  <li>Rappels et planification des tâches</li>
                </ul>
                <label className="profile-field">
                  <span>Comment souhaitez-vous être aidé·e avec le TDAH ?</span>
                  <textarea
                    onChange={(event) => setProfile({
                      ...profile,
                      tdahNeeds: event.currentTarget.value,
                      cognitiveProfiles: event.currentTarget.value.trim()
                        ? [...new Set([...profile.cognitiveProfiles, 'TDAH'])]
                        : profile.cognitiveProfiles.filter((item) => item !== 'TDAH'),
                    })}
                    placeholder="Ex. : commencer par une tâche simple, créer des rappels, éviter les consignes longues..."
                    rows={6}
                    value={profile.tdahNeeds}
                  />
                </label>
              </article>

              <article className="profile-adaptation-card profile-adaptation-dyslexia">
                <div className="profile-adaptation-heading">
                  <span className="profile-adaptation-tag">DYSLEXIE</span>
                  <div>
                    <h3>Une expérience claire et aérée</h3>
                    <p>Pour faciliter la lecture, la compréhension et la mémorisation.</p>
                  </div>
                </div>
                <ul className="profile-adaptation-list">
                  <li>Phrases courtes et vocabulaire clarifié</li>
                  <li>Mise en page aérée et lisible</li>
                  <li>Synthèses visuelles et cartes mentales</li>
                  <li>Lecture découpée en petits blocs</li>
                </ul>
                <label className="profile-field">
                  <span>Comment souhaitez-vous être aidé·e avec la dyslexie ?</span>
                  <textarea
                    onChange={(event) => setProfile({
                      ...profile,
                      dyslexiaNeeds: event.currentTarget.value,
                      cognitiveProfiles: event.currentTarget.value.trim()
                        ? [...new Set([...profile.cognitiveProfiles, 'Dyslexie'])]
                        : profile.cognitiveProfiles.filter((item) => item !== 'Dyslexie'),
                    })}
                    placeholder="Ex. : police adaptée, espacements plus grands, reformulations simples..."
                    rows={6}
                    value={profile.dyslexiaNeeds}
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
