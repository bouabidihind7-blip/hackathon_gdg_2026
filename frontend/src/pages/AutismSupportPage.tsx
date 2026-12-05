import { useEffect, useState, type CSSProperties, type FormEvent } from 'react'
import {
  ArrowRight,
  BellRing,
  BrainCircuit,
  Check,
  Clock3,
  Heart,
  LayoutDashboard,
  ListChecks,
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

interface VisualStudyStep {
  id: number
  label: string
  status: 'now' | 'next' | 'done'
}

interface ComfortSettings {
  theme: 'calm' | 'warm' | 'contrast'
  font: 'standard' | 'sans' | 'dyslexic'
  textSize: 'normal' | 'large' | 'extra-large'
  lineSpacing: 'normal' | 'spacious'
}

const defaultComfort: ComfortSettings = {
  theme: 'calm',
  font: 'standard',
  textSize: 'normal',
  lineSpacing: 'normal',
}

const getStored = <T,>(key: string, fallback: T): T => {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) as T : fallback
  } catch {
    return fallback
  }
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
  const [comfort, setComfort] = useState<ComfortSettings>(() => getStored('mindix-autism-comfort', defaultComfort))
  const [studyTopic, setStudyTopic] = useState(() => getStored('mindix-autism-topic', ''))
  const [lastRoutine, setLastRoutine] = useState<RoutineStep[]>(() => getStored('mindix-autism-routine', []))
  const [visualPlan, setVisualPlan] = useState<VisualStudyStep[]>(() => getStored('mindix-autism-visual-plan', []))
  const [visualStep, setVisualStep] = useState('')

  useEffect(() => {
    localStorage.setItem('mindix-autism-comfort', JSON.stringify(comfort))
  }, [comfort])

  useEffect(() => {
    localStorage.setItem('mindix-autism-topic', JSON.stringify(studyTopic))
    localStorage.setItem('mindix-autism-routine', JSON.stringify(routine))
    localStorage.setItem('mindix-autism-visual-plan', JSON.stringify(visualPlan))
  }, [routine, studyTopic, visualPlan])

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
    setStudyTopic(taskTitle)
    setLastRoutine(nextRoutine)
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
    setLastRoutine((current) => current.map((step) => (
      step.id === stepId ? { ...step, completed: !step.completed } : step
    )))
  }

  const toggleChecklistStep = (stepId: number) => {
    setChecklist((current) => current.map((step) => (
      step.id === stepId ? { ...step, completed: !step.completed } : step
    )))
  }

  const addVisualStep = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const label = visualStep.trim()
    if (!label) return
    setVisualPlan((current) => [
      ...current,
      { id: Date.now(), label, status: current.length === 0 ? 'now' : 'next' },
    ])
    setVisualStep('')
  }

  const completeVisualStep = (stepId: number) => {
    setVisualPlan((current) => {
      const index = current.findIndex((step) => step.id === stepId)
      if (index < 0) return current
      return current.map((step, stepIndex) => ({
        ...step,
        status: stepIndex === index ? 'done' : stepIndex === index + 1 ? 'now' : step.status,
      }))
    })
  }

  const completedRoutineSteps = routine.filter((step) => step.completed).length
  const currentStep = routine.find((step) => !step.completed)
  const lastCompletedStep = lastRoutine.filter((step) => step.completed).at(-1)
  const comfortStyle = {
    '--autism-font': comfort.font === 'dyslexic' ? 'OpenDyslexic, Arial, sans-serif' : 'Arial, sans-serif',
    '--autism-text-size': comfort.textSize === 'large' ? '18px' : comfort.textSize === 'extra-large' ? '20px' : '16px',
    '--autism-line-height': comfort.lineSpacing === 'spacious' ? '2' : '1.65',
  } as CSSProperties

  return (
    <div className={`adaptations-shell autism-page autism-theme-${comfort.theme}${calmMode ? ' autism-page-calm' : ''}${spaciousMode ? ' autism-page-spacious' : ''}`} style={comfortStyle}>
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
          <Link className="is-active" to="/autisme"><Heart aria-hidden="true" size={18} /> Autisme & neurodiversité</Link>
        </nav>
        <BackButton className="assistant-back" />
      </aside>

      <main className="adaptations-main">
        <header className="adaptations-header">
          <span className="section-eyebrow">ESPACE AUTISME</span>
          <h1>Autisme</h1>
          <p>Un espace prévisible et personnalisable pour apprendre à votre rythme.</p>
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
          <form className="autism-preference-form" onSubmit={(event) => event.preventDefault()}>
            <label><span>Couleurs</span><select value={comfort.theme} onChange={(event) => setComfort({ ...comfort, theme: event.currentTarget.value as ComfortSettings['theme'] })}><option value="calm">Bleu calme</option><option value="warm">Sable doux</option><option value="contrast">Contraste élevé</option></select></label>
            <label><span>Police d’écriture</span><select value={comfort.font} onChange={(event) => setComfort({ ...comfort, font: event.currentTarget.value as ComfortSettings['font'] })}><option value="standard">Standard</option><option value="sans">Sans-serif</option><option value="dyslexic">OpenDyslexic</option></select></label>
            <label><span>Taille du texte</span><select value={comfort.textSize} onChange={(event) => setComfort({ ...comfort, textSize: event.currentTarget.value as ComfortSettings['textSize'] })}><option value="normal">Normale</option><option value="large">Grande</option><option value="extra-large">Très grande</option></select></label>
            <label><span>Espacement des lignes</span><select value={comfort.lineSpacing} onChange={(event) => setComfort({ ...comfort, lineSpacing: event.currentTarget.value as ComfortSettings['lineSpacing'] })}><option value="normal">Normal</option><option value="spacious">Aéré</option></select></label>
          </form>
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

        <section aria-labelledby="autism-study-title" className="adaptation-tool autism-study-tool">
          <div className="adaptation-tool-intro">
            <span className="adaptation-tool-icon"><BrainCircuit aria-hidden="true" /></span>
            <div><span className="adaptation-tool-kicker">REPRENDRE MON APPRENTISSAGE</span><h2 id="autism-study-title">Que voulez-vous étudier ?</h2><p>Votre dernière routine est enregistrée dans ce navigateur pour reprendre où vous vous êtes arrêté.</p></div>
          </div>
          <form className="autism-study-form" onSubmit={(event) => { event.preventDefault(); if (task.trim()) createRoutine(event as FormEvent<HTMLFormElement>) }}>
            <label htmlFor="autism-study-topic">Sujet ou cours</label>
            <input id="autism-study-topic" onChange={(event) => setTask(event.currentTarget.value)} placeholder="Ex. : les fractions" value={task} />
            <button className="adaptation-primary-button" type="submit">Commencer une séance <ArrowRight aria-hidden="true" size={17} /></button>
          </form>
          {lastRoutine.length > 0 && <p className="autism-resume-note" aria-live="polite"><Check aria-hidden="true" size={16} /> Dernier sujet : <strong>{studyTopic}</strong>. {lastCompletedStep ? `Dernière étape terminée : ${lastCompletedStep.title}.` : 'Aucune étape terminée pour le moment.'}</p>}
        </section>

        <section aria-labelledby="autism-visual-plan-title" className="adaptation-tool autism-visual-plan-tool">
          <div className="adaptation-tool-intro">
            <span className="adaptation-tool-icon"><ListChecks aria-hidden="true" /></span>
            <div><span className="adaptation-tool-kicker">SUPPORT VISUEL</span><h2 id="autism-visual-plan-title">Mon plan en trois repères</h2><p>Ajoutez vos étapes. Une seule étape est mise en avant à la fois : maintenant, ensuite, terminé.</p></div>
          </div>
          <form className="autism-study-form" onSubmit={addVisualStep}>
            <label htmlFor="autism-visual-step">Ajouter une étape d’étude</label>
            <input id="autism-visual-step" onChange={(event) => setVisualStep(event.currentTarget.value)} placeholder="Ex. : lire la page 4" value={visualStep} />
            <button className="adaptation-primary-button" type="submit">Ajouter <ArrowRight aria-hidden="true" size={17} /></button>
          </form>
          {visualPlan.length > 0 && <ol className="autism-visual-plan" aria-live="polite">{visualPlan.map((step) => <li className={`autism-plan-${step.status}`} key={step.id}><span className="autism-plan-status">{step.status === 'now' ? 'Maintenant' : step.status === 'next' ? 'Ensuite' : 'Terminé'}</span><strong>{step.label}</strong>{step.status === 'now' && <button onClick={() => completeVisualStep(step.id)} type="button">Terminer cette étape</button>}</li>)}</ol>}
          <small className="autism-evidence-note">Cette organisation visuelle est un outil d’étude personnalisable, pas un traitement médical.</small>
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
