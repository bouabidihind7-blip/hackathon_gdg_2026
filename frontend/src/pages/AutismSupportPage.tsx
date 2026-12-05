import { useState, type FormEvent } from 'react'
import {
  ArrowRight,
  BellRing,
  BrainCircuit,
  Check,
  Clock3,
  Heart,
  LayoutDashboard,
  ListChecks,
  ScanText,
  Settings2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import BackButton from '../components/BackButton'
import './AdaptationsPage.css'
import './AutismSupportPage.css'

interface RoutineStep {
  id: number
  title: string
  duration: number
  completed: boolean
}

interface ChecklistStep {
  id: number
  text: string
  completed: boolean
}

function AutismSupportPage() {
  const [task, setTask] = useState('')
  const [focusMinutes, setFocusMinutes] = useState(20)
  const [includeBreak, setIncludeBreak] = useState(true)
  const [routine, setRoutine] = useState<RoutineStep[]>([])
  const [instructions, setInstructions] = useState('')
  const [checklist, setChecklist] = useState<ChecklistStep[]>([])
  const [calmMode, setCalmMode] = useState(false)
  const [spaciousMode, setSpaciousMode] = useState(false)

  const createRoutine = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const taskTitle = task.trim()
    if (!taskTitle) return

    const nextRoutine: RoutineStep[] = [
      { id: 0, title: 'Préparer le matériel nécessaire', duration: 2, completed: false },
      { id: 1, title: `Travailler sur : ${taskTitle}`, duration: focusMinutes, completed: false },
    ]

    if (includeBreak) {
      nextRoutine.push({ id: 2, title: 'Faire une pause', duration: 5, completed: false })
    }

    nextRoutine.push({
      id: nextRoutine.length,
      title: 'Vérifier ce qui est terminé et choisir la prochaine étape',
      duration: 2,
      completed: false,
    })
    setRoutine(nextRoutine)
  }

  const createChecklist = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setChecklist(
      instructions
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((text, id) => ({ id, text, completed: false })),
    )
  }

  const toggleRoutineStep = (stepId: number) => {
    setRoutine((current) => current.map((step) => (
      step.id === stepId ? { ...step, completed: !step.completed } : step
    )))
  }

  const toggleChecklistStep = (stepId: number) => {
    setChecklist((current) => current.map((step) => (
      step.id === stepId ? { ...step, completed: !step.completed } : step
    )))
  }

  const completedRoutineSteps = routine.filter((step) => step.completed).length
  const currentStep = routine.find((step) => !step.completed)

  return (
    <div className={`adaptations-shell autism-page${calmMode ? ' autism-page-calm' : ''}${spaciousMode ? ' autism-page-spacious' : ''}`}>
      <aside className="adaptations-sidebar">
        <Link aria-label="MINDIX, accueil" className="brand assistant-brand" to="/">
          <span className="brand-mark"><BrainCircuit aria-hidden="true" size={22} /></span>
          <span className="brand-name">MINDIX</span>
        </Link>
        <nav aria-label="Navigation de l’espace" className="assistant-navigation">
          <Link to="/assistant"><BrainCircuit aria-hidden="true" size={18} /> Assistant IA</Link>
          <Link to="/dashboard"><LayoutDashboard aria-hidden="true" size={18} /> Tableau de bord</Link>
          <Link to="/alerts"><BellRing aria-hidden="true" size={18} /> Alertes</Link>
          <Link to="/tasks"><Clock3 aria-hidden="true" size={18} /> Tâches</Link>
          <Link to="/adaptations"><ScanText aria-hidden="true" size={18} /> Adaptations</Link>
          <Link className="is-active" to="/autisme"><Heart aria-hidden="true" size={18} /> Autisme & neurodiversité</Link>
        </nav>
        <BackButton className="assistant-back" />
      </aside>

      <main className="adaptations-main">
        <header className="adaptations-header">
          <span className="section-eyebrow">APPRENTISSAGE À VOTRE RYTHME</span>
          <h1>Un espace clair, à adapter à vos préférences.</h1>
          <p>Choisissez les repères et les réglages qui vous aident. Vous pouvez les modifier ou les ignorer.</p>
        </header>

        <section aria-labelledby="autism-preferences-title" className="adaptation-tool autism-preferences">
          <div className="adaptation-tool-intro">
            <span className="adaptation-tool-icon"><Settings2 aria-hidden="true" /></span>
            <div>
              <span className="adaptation-tool-kicker">VOS PRÉFÉRENCES D’AFFICHAGE</span>
              <h2 id="autism-preferences-title">Choisissez votre confort visuel</h2>
              <p>Ces options sont facultatives et ne modifient que cette page pendant votre visite.</p>
            </div>
          </div>
          <div className="autism-preference-options">
            <label>
              <input checked={calmMode} onChange={(event) => setCalmMode(event.currentTarget.checked)} type="checkbox" />
              <span><strong>Réduire les animations</strong><small>Limiter les transitions et les mouvements sur cette page.</small></span>
            </label>
            <label>
              <input checked={spaciousMode} onChange={(event) => setSpaciousMode(event.currentTarget.checked)} type="checkbox" />
              <span><strong>Espacer davantage les éléments</strong><small>Ajouter de l’espace entre les cartes et les lignes de texte.</small></span>
            </label>
          </div>
        </section>

        <section aria-labelledby="autism-routine-title" className="adaptation-tool">
          <div className="adaptation-tool-intro">
            <span className="adaptation-tool-icon"><Check aria-hidden="true" /></span>
            <div>
              <span className="adaptation-tool-kicker">ROUTINE PRÉVISIBLE</span>
              <h2 id="autism-routine-title">Préparer une séance de travail</h2>
              <p>La séance suit toujours le même ordre. Ajustez la durée et choisissez si vous souhaitez une pause.</p>
            </div>
          </div>

          <form className="adaptation-task-form" onSubmit={createRoutine}>
            <label>
              <span>Quelle tâche voulez-vous faire ?</span>
              <input
                onChange={(event) => setTask(event.currentTarget.value)}
                placeholder="Ex. : relire le chapitre 2"
                required
                value={task}
              />
            </label>
            <div className="autism-routine-options">
              <label>
                <span>Durée de travail</span>
                <select onChange={(event) => setFocusMinutes(Number(event.currentTarget.value))} value={focusMinutes}>
                  <option value={10}>10 minutes</option>
                  <option value={15}>15 minutes</option>
                  <option value={20}>20 minutes</option>
                  <option value={25}>25 minutes</option>
                  <option value={30}>30 minutes</option>
                </select>
              </label>
              <label className="autism-checkbox-option">
                <input checked={includeBreak} onChange={(event) => setIncludeBreak(event.currentTarget.checked)} type="checkbox" />
                <span>Inclure une pause de 5 minutes</span>
              </label>
            </div>
            <button className="adaptation-primary-button" type="submit">
              Créer ma routine <ArrowRight aria-hidden="true" size={17} />
            </button>
          </form>

          {routine.length > 0 && (
            <div aria-live="polite" className="adaptation-plan autism-routine-result">
              <div className="adaptation-plan-heading">
                <h3>Votre séance</h3>
                <span>{completedRoutineSteps} sur {routine.length} étapes terminées</span>
              </div>
              <p className="autism-current-step">
                {currentStep ? `Étape actuelle : ${currentStep.title}` : 'Séance terminée. Vous pouvez vous arrêter ou créer une nouvelle routine.'}
              </p>
              <ol>
                {routine.map((step) => (
                  <li key={step.id}>
                    <label>
                      <input checked={step.completed} onChange={() => toggleRoutineStep(step.id)} type="checkbox" />
                      <span>{step.title}</span>
                    </label>
                    <small>{step.duration} min</small>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </section>

        <section aria-labelledby="autism-checklist-title" className="adaptation-tool">
          <div className="adaptation-tool-intro">
            <span className="adaptation-tool-icon"><ListChecks aria-hidden="true" /></span>
            <div>
              <span className="adaptation-tool-kicker">CONSIGNES EN ÉTAPES</span>
              <h2 id="autism-checklist-title">Créer une checklist à partir de consignes</h2>
              <p>Collez les consignes en mettant une étape par ligne. Le texte sera conservé tel quel.</p>
            </div>
          </div>
          <form className="adaptation-reader-form" onSubmit={createChecklist}>
            <label htmlFor="autism-instructions">Consignes du cours ou du devoir</label>
            <textarea
              id="autism-instructions"
              onChange={(event) => setInstructions(event.currentTarget.value)}
              placeholder={'Ex. : Lire les pages 12 à 15.\nRépondre aux questions 1 et 2.'}
              required
              rows={5}
              value={instructions}
            />
            <button className="adaptation-primary-button" type="submit">
              Créer ma checklist <ArrowRight aria-hidden="true" size={17} />
            </button>
          </form>
          {checklist.length > 0 && (
            <div aria-live="polite" className="adaptation-plan autism-checklist-result">
              <div className="adaptation-plan-heading">
                <h3>Étapes à suivre</h3>
                <span>{checklist.filter((step) => step.completed).length} sur {checklist.length} terminées</span>
              </div>
              <ol>
                {checklist.map((step) => (
                  <li key={step.id}>
                    <label>
                      <input checked={step.completed} onChange={() => toggleChecklistStep(step.id)} type="checkbox" />
                      <span>{step.text}</span>
                    </label>
                  </li>
                ))}
              </ol>
              <small>Cette version organise les consignes, mais ne les reformule pas avec une IA.</small>
            </div>
          )}
        </section>

        <p className="adaptation-privacy-note">
          <Check aria-hidden="true" size={15} /> Les routines et les consignes restent dans cette page et ne sont pas envoyées à un service externe.
        </p>
      </main>
    </div>
  )
}

export default AutismSupportPage
