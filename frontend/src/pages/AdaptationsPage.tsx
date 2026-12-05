import { useEffect, useState, type FormEvent } from 'react'
import {
  ArrowRight,
  BellRing,
  BarChart3,
  BrainCircuit,
  CalendarDays,
  Check,
  Clock3,
  LayoutDashboard,
  Pause,
  Play,
  RotateCcw,
  ListChecks,
  ScanText,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import BackButton from '../components/BackButton'
import { getStudentProfile } from '../data/studentProfile'
import DyslexiaFontSettings from './adaptations/DyslexiaFontSettings'
import DyslexiaReadingHighlight from './adaptations/DyslexiaReadingHighlight'
import TdahBrainPause from './adaptations/TdahBrainPause'
import TdahSessionsCounter from './adaptations/TdahSessionsCounter'
import './AdaptationsPage.css'

interface PlanStep {
  id: number
  title: string
  duration: number
  isBreak: boolean
  completed: boolean
}

const splitIntoSentences = (text: string) => text
  .split(/\n+/)
  .flatMap((paragraph) => paragraph.match(/[^.!?]+[.!?]*/g) ?? [])
  .map((sentence) => sentence.trim())
  .filter(Boolean)

function AdaptationsPage() {
  const location = useLocation()
  const profile = getStudentProfile()
  const activeModes = profile.cognitiveProfiles.filter((mode) => (
    mode === 'TDAH' || mode === 'Dyslexie'
  ))
  const [task, setTask] = useState('')
  const [totalMinutes, setTotalMinutes] = useState(45)
  const [focusMinutes, setFocusMinutes] = useState(15)
  const [plan, setPlan] = useState<PlanStep[]>([])
  const [timerSeconds, setTimerSeconds] = useState(15 * 60)
  const [timerRunning, setTimerRunning] = useState(false)
  const [timerFinished, setTimerFinished] = useState(false)
  const [sourceText, setSourceText] = useState('')
  const [adaptedSentences, setAdaptedSentences] = useState<string[]>([])
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [readingFontSize, setReadingFontSize] = useState(18)
  const [readingLineHeight, setReadingLineHeight] = useState(1.9)
  const [routineGoal, setRoutineGoal] = useState('')
  const [routine, setRoutine] = useState<Array<{ title: string; completed: boolean }>>([])

  const adaptationMode = location.pathname.endsWith('/tdah')
    ? 'tdah'
    : location.pathname.endsWith('/dyslexie')
      ? 'dyslexie'
      : 'overview'
  const showAllModes = adaptationMode === 'overview'
  const showTdah = adaptationMode === 'tdah'
  const showDyslexia = adaptationMode === 'dyslexie'
  const showAutism = false

  useEffect(() => {
    if (!timerRunning) return undefined

    const intervalId = window.setInterval(() => {
      setTimerSeconds((seconds) => Math.max(0, seconds - 1))
    }, 1000)

    return () => window.clearInterval(intervalId)
  }, [timerRunning])

  useEffect(() => {
    const targetId = location.hash.slice(1)
    if (!targetId) return undefined

    const timeoutId = window.setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }, 0)

    return () => window.clearTimeout(timeoutId)
  }, [location.hash])

  useEffect(() => {
    if (timerSeconds === 0 && timerRunning) {
      setTimerRunning(false)
      setTimerFinished(true)
    }
  }, [timerRunning, timerSeconds])

  useEffect(() => () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
  }, [])

  const createPlan = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const title = task.trim()
    if (!title) return

    const nextPlan: PlanStep[] = []
    let remaining = totalMinutes
    let id = 0

    while (remaining > 0) {
      const duration = Math.min(focusMinutes, remaining)
      nextPlan.push({
        id: id++,
        title: `Avancer sur : ${title}`,
        duration,
        isBreak: false,
        completed: false,
      })
      remaining -= duration

      if (remaining > 0) {
        nextPlan.push({
          id: id++,
          title: 'Faire une pause, bouger et boire un verre d’eau',
          duration: 5,
          isBreak: true,
          completed: false,
        })
      }
    }

    setPlan(nextPlan)
    setTimerSeconds(focusMinutes * 60)
    setTimerRunning(false)
    setTimerFinished(false)
  }

  const adaptText = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAdaptedSentences(splitIntoSentences(sourceText))
    setIsSpeaking(false)
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
  }

  const speakText = () => {
    if (!('speechSynthesis' in window)) return

    if (isSpeaking) {
      window.speechSynthesis.cancel()
      setIsSpeaking(false)
      return
    }

    const utterance = new SpeechSynthesisUtterance(adaptedSentences.join(' '))
    utterance.lang = 'fr-FR'
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)
    window.speechSynthesis.speak(utterance)
    setIsSpeaking(true)
  }

  const toggleStep = (stepId: number) => {
    setPlan((current) => current.map((step) => (
      step.id === stepId ? { ...step, completed: !step.completed } : step
    )))
  }

  const resetTimer = () => {
    setTimerRunning(false)
    setTimerSeconds(focusMinutes * 60)
    setTimerFinished(false)
  }

  const createRoutine = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const goal = routineGoal.trim()
    if (!goal) return
    setRoutine([
      { title: `Préparer l’espace et le matériel pour : ${goal}`, completed: false },
      { title: 'Relire l’objectif et les étapes prévues', completed: false },
      { title: `Réaliser la première étape de « ${goal} »`, completed: false },
      { title: 'Faire la pause prévue, puis reprendre à l’étape suivante', completed: false },
      { title: 'Vérifier ce qui est terminé et noter la prochaine étape', completed: false },
    ])
  }

  const minutes = Math.floor(timerSeconds / 60).toString().padStart(2, '0')
  const seconds = (timerSeconds % 60).toString().padStart(2, '0')
  const completedSteps = plan.filter((step) => step.completed).length

  return (
    <div className="adaptations-shell">
      <aside className="adaptations-sidebar">
        <Link aria-label="MINDIX, accueil" className="brand assistant-brand" to="/">
          <span className="brand-mark"><BrainCircuit aria-hidden="true" size={22} /></span>
          <span className="brand-name">FocusFlow</span>
        </Link>
        <nav aria-label="Navigation de l’espace" className="assistant-navigation">
          <Link to="/assistant"><BrainCircuit aria-hidden="true" size={18} /> Assistant IA</Link>
          <Link to="/dashboard"><LayoutDashboard aria-hidden="true" size={18} /> Tableau de bord</Link>
          <Link to="/alerts"><BellRing aria-hidden="true" size={18} /> Alertes</Link>
          <Link to="/tasks"><Clock3 aria-hidden="true" size={18} /> Tâches</Link>
        </nav>
        <nav aria-label="Profils d’adaptation" className="assistant-navigation adaptation-mode-navigation">
          <Link className={adaptationMode === 'tdah' ? 'is-active' : ''} to="/adaptations/tdah">
            <BrainCircuit aria-hidden="true" size={18} /> TDAH
          </Link>
          <Link className={adaptationMode === 'dyslexie' ? 'is-active' : ''} to="/adaptations/dyslexie">
            <ScanText aria-hidden="true" size={18} /> Dyslexie
          </Link>
        </nav>
        <BackButton className="assistant-back" />
      </aside>

      <main className="adaptations-main">
        <header className="adaptations-header">
          <span className="section-eyebrow">OUTILS D’APPRENTISSAGE</span>
          <h1>Des outils concrets, selon vos besoins.</h1>
          <p>Les outils affichés suivent les modes activés dans votre profil. Ils fonctionnent dans ce navigateur.</p>
          <div className="adaptation-mode-summary">
            <span>{showAllModes ? 'Aucun mode choisi : tous les outils sont disponibles.' : `Modes actifs : ${activeModes.join(' · ')}`}</span>
            <Link to="/profile">Modifier mes modes</Link>
          </div>
        </header>

        {showAllModes && (
          <section aria-labelledby="adaptation-overview-title" className="adaptation-tool adaptation-overview">
            <div className="adaptation-tool-intro">
              <span className="adaptation-tool-icon"><BrainCircuit aria-hidden="true" /></span>
              <div>
                <span className="adaptation-tool-kicker">ESPACES PERSONNALISÉS</span>
                <h2 id="adaptation-overview-title">Choisissez votre espace d’apprentissage</h2>
                <p>Chaque profil possède sa propre page et ses outils dédiés. Rien n’est mélangé.</p>
              </div>
            </div>
            <div className="adaptation-overview-grid">
              <Link className="adaptation-overview-card" to="/adaptations/tdah">
                <BrainCircuit aria-hidden="true" size={22} />
                <strong>TDAH</strong>
                <span>Micro-tâches, pauses, minuteur et planification.</span>
                <ArrowRight aria-hidden="true" size={16} />
              </Link>
              <Link className="adaptation-overview-card" to="/adaptations/dyslexie">
                <ScanText aria-hidden="true" size={22} />
                <strong>Dyslexie</strong>
                <span>Texte aéré, taille réglable et lecture à voix haute.</span>
                <ArrowRight aria-hidden="true" size={16} />
              </Link>
            </div>
          </section>
        )}

        {showTdah && (
        <section aria-labelledby="tdah-title" className="adaptation-tool adaptation-tdah-tool" id="tdah-tool">
          <div className="adaptation-tool-intro">
            <span className="adaptation-tool-icon"><BrainCircuit aria-hidden="true" /></span>
            <div>
              <span className="adaptation-tool-kicker">TDAH · ORGANISATION ET ATTENTION</span>
              <h2 id="tdah-title">Découper une tâche en séances courtes</h2>
              <p>Créez un plan avec des pauses, puis cochez chaque étape à mesure que vous avancez.</p>
            </div>
          </div>

          <div className="tdah-capabilities" aria-label="Fonctionnalités TDAH connectées à l’agent">
            <article><BrainCircuit aria-hidden="true" size={18} /><span><strong>Micro-tâches</strong><small>Blocs de 25 min</small></span></article>
            <article><CalendarDays aria-hidden="true" size={18} /><span><strong>Google Calendar</strong><small>Créneaux de révision</small></span></article>
            <article><BarChart3 aria-hidden="true" size={18} /><span><strong>Charge cognitive</strong><small>Classroom + Agenda</small></span></article>
          </div>

          <TdahBrainPause />
          <TdahSessionsCounter />

          <form className="adaptation-task-form" onSubmit={createPlan}>
            <label>
              <span>Quelle tâche voulez-vous commencer ?</span>
              <input
                onChange={(event) => setTask(event.currentTarget.value)}
                placeholder="Ex. : réviser le chapitre sur les fonctions"
                required
                value={task}
              />
            </label>
            <div className="adaptation-form-row">
              <label>
                <span>Temps total disponible</span>
                <select
                  onChange={(event) => setTotalMinutes(Number(event.currentTarget.value))}
                  value={totalMinutes}
                >
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>1 heure</option>
                  <option value={90}>1 h 30</option>
                </select>
              </label>
              <label>
                <span>Durée d’un bloc</span>
                <select
                  onChange={(event) => {
                    const duration = Number(event.currentTarget.value)
                    setFocusMinutes(duration)
                    if (!timerRunning) setTimerSeconds(duration * 60)
                  }}
                  value={focusMinutes}
                >
                  <option value={10}>10 minutes</option>
                  <option value={15}>15 minutes</option>
                  <option value={20}>20 minutes</option>
                  <option value={25}>25 minutes</option>
                </select>
              </label>
            </div>
            <button className="adaptation-primary-button" type="submit">
              Créer mon plan <ArrowRight aria-hidden="true" size={17} />
            </button>
          </form>

          <div className="focus-timer" aria-label="Minuteur de concentration">
            <div>
              <span className="adaptation-tool-kicker">MINUTEUR DE CONCENTRATION</span>
              <strong className="focus-timer-display" aria-live="polite">{minutes}:{seconds}</strong>
              <span className="focus-timer-note">
                {timerFinished ? 'Bravo, votre séance est terminée. Faites une pause.' : 'Concentrez-vous sur une seule tâche.'}
              </span>
            </div>
            <div className="focus-timer-actions">
              <button
                aria-label={timerRunning ? 'Mettre le minuteur en pause' : 'Démarrer le minuteur'}
                className="adaptation-primary-button"
                onClick={() => {
                  if (timerSeconds === 0) resetTimer()
                  else setTimerRunning(!timerRunning)
                }}
                type="button"
              >
                {timerRunning ? <Pause aria-hidden="true" size={17} /> : <Play aria-hidden="true" size={17} />}
                {timerRunning ? 'Pause' : 'Démarrer'}
              </button>
              <button aria-label="Réinitialiser le minuteur" className="adaptation-secondary-button" onClick={resetTimer} type="button">
                <RotateCcw aria-hidden="true" size={16} /> Réinitialiser
              </button>
            </div>
          </div>

          {plan.length > 0 && (
            <div className="adaptation-plan" aria-live="polite">
              <div className="adaptation-plan-heading">
                <h3>Votre plan</h3>
                <span>{completedSteps} / {plan.length} étapes terminées</span>
              </div>
              <ol>
                {plan.map((step) => (
                  <li className={step.isBreak ? 'is-break' : ''} key={step.id}>
                    <label>
                      <input checked={step.completed} onChange={() => toggleStep(step.id)} type="checkbox" />
                      <span>{step.title}</span>
                    </label>
                    <small>{step.duration} min{step.isBreak ? ' · pause' : ''}</small>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </section>
        )}

        {showDyslexia && (
        <section aria-labelledby="dyslexia-title" className="adaptation-tool adaptation-dyslexia-tool" id="dyslexia-tool">
          <div className="adaptation-tool-intro">
            <span className="adaptation-tool-icon"><ScanText aria-hidden="true" /></span>
            <div>
              <span className="adaptation-tool-kicker">DYSLEXIE · LECTURE CONFORTABLE</span>
              <h2 id="dyslexia-title">Aérer et écouter un texte</h2>
              <p>Collez un texte : il sera séparé en phrases faciles à suivre et pourra être lu à voix haute.</p>
            </div>
          </div>

          <DyslexiaFontSettings />
          <DyslexiaReadingHighlight />

          <form className="adaptation-reader-form" onSubmit={adaptText}>
            <label htmlFor="source-course-text">Texte de cours</label>
            <textarea
              id="source-course-text"
              onChange={(event) => setSourceText(event.currentTarget.value)}
              placeholder="Collez ici un extrait de cours ou vos notes..."
              required
              rows={7}
              value={sourceText}
            />
            <div className="adaptation-reader-actions">
              <button className="adaptation-primary-button" type="submit">
                Adapter la lecture <ArrowRight aria-hidden="true" size={17} />
              </button>
              {adaptedSentences.length > 0 && (
                <button className="adaptation-secondary-button" onClick={speakText} type="button">
                  {isSpeaking
                    ? <><VolumeX aria-hidden="true" size={17} /> Arrêter la lecture</>
                    : <><Volume2 aria-hidden="true" size={17} /> Lire à voix haute</>}
                </button>
              )}
            </div>
          </form>

          {adaptedSentences.length > 0 && (
            <div className="adapted-reading" aria-live="polite">
              <div className="adapted-reading-heading">
                <h3>Lecture adaptée</h3>
                <span>{adaptedSentences.length} phrases</span>
              </div>
              <div className="adapted-reading-settings">
                <label>
                  Taille du texte
                  <select value={readingFontSize} onChange={(event) => setReadingFontSize(Number(event.currentTarget.value))}>
                    <option value={16}>Petite</option>
                    <option value={18}>Moyenne</option>
                    <option value={21}>Grande</option>
                  </select>
                </label>
                <label>
                  Espacement des lignes
                  <select value={readingLineHeight} onChange={(event) => setReadingLineHeight(Number(event.currentTarget.value))}>
                    <option value={1.6}>Standard</option>
                    <option value={1.9}>Aéré</option>
                    <option value={2.2}>Très aéré</option>
                  </select>
                </label>
              </div>
              <div className="adapted-reading-content" style={{ fontSize: `${readingFontSize}px`, lineHeight: readingLineHeight }}>
                {adaptedSentences.map((sentence, index) => (
                  <p key={`${index}-${sentence}`} style={{ fontSize: `${readingFontSize}px`, lineHeight: readingLineHeight }}>{sentence}</p>
                ))}
              </div>
              <small>Le texte est mis en forme et découpé en phrases. Il n’est pas réécrit par une IA.</small>
            </div>
          )}
        </section>
        )}

        {showAutism && (
          <section aria-labelledby="autism-title" className="adaptation-tool adaptation-autism-tool" id="autism-tool">
            <div className="adaptation-tool-intro">
              <span className="adaptation-tool-icon"><ListChecks aria-hidden="true" /></span>
              <div>
                <span className="adaptation-tool-kicker">AUTISME · ROUTINE ET REPÈRES</span>
                <h2 id="autism-title">Préparer une séance prévisible</h2>
                <p>Définissez un objectif : FocusFlow prépare une suite d’étapes stable, visible et cochable, avec la pause annoncée à l’avance.</p>
              </div>
            </div>
            <form className="adaptation-task-form" onSubmit={createRoutine}>
              <label>
                <span>Quel est l’objectif de la séance ?</span>
                <input
                  onChange={(event) => setRoutineGoal(event.currentTarget.value)}
                  placeholder="Ex. : préparer les exercices du chapitre 2"
                  required
                  value={routineGoal}
                />
              </label>
              <button className="adaptation-primary-button" type="submit">
                Préparer ma routine <ArrowRight aria-hidden="true" size={17} />
              </button>
            </form>
            {routine.length > 0 && (
              <div className="adaptation-plan" aria-live="polite">
                <div className="adaptation-plan-heading">
                  <h3>Votre déroulé, étape par étape</h3>
                  <span>{routine.filter((step) => step.completed).length} / {routine.length} terminées</span>
                </div>
                <ol>
                  {routine.map((step, index) => (
                    <li className="routine-step" key={`${index}-${step.title}`}>
                      <label>
                        <input
                          checked={step.completed}
                          onChange={() => setRoutine((current) => current.map((item, itemIndex) => (
                            itemIndex === index ? { ...item, completed: !item.completed } : item
                          )))}
                          type="checkbox"
                        />
                        <span><small>ÉTAPE {index + 1}</small>{step.title}</span>
                      </label>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </section>
        )}

        <p className="adaptation-privacy-note">
          <Check aria-hidden="true" size={15} /> Ces outils fonctionnent dans cette page. Aucun texte n’est envoyé à un service externe.
        </p>
      </main>
    </div>
  )
}

export default AdaptationsPage
