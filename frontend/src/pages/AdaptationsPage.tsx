import { useEffect, useState, type FormEvent } from 'react'
import { ArrowRight, BellRing, BrainCircuit, Check, Clock3, LayoutDashboard, Pause, Play, RotateCcw, ScanText, Volume2, VolumeX } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import BackButton from '../components/BackButton'
import DyslexiaFontSettings from './adaptations/DyslexiaFontSettings'
import DyslexiaReadingHighlight from './adaptations/DyslexiaReadingHighlight'
import TdahBrainPause from './adaptations/TdahBrainPause'
import TdahSessionsCounter from './adaptations/TdahSessionsCounter'
import './AdaptationsPage.css'

type PlanStep = { id: number; title: string; duration: number; isBreak: boolean; completed: boolean }

const splitIntoSentences = (text: string) => text.split(/\n+/).flatMap((paragraph) => paragraph.match(/[^.!?]+[.!?]*/g) ?? []).map((sentence) => sentence.trim()).filter(Boolean)

function AdaptationsPage() {
  const location = useLocation()
  const mode = location.pathname.endsWith('/dyslexie') ? 'dyslexie' : 'tdah'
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

  useEffect(() => {
    if (!timerRunning) return undefined
    const intervalId = window.setInterval(() => setTimerSeconds((seconds) => Math.max(0, seconds - 1)), 1000)
    return () => window.clearInterval(intervalId)
  }, [timerRunning])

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
      nextPlan.push({ id: id++, title: `Avancer sur : ${title}`, duration, isBreak: false, completed: false })
      remaining -= duration
      if (remaining > 0) nextPlan.push({ id: id++, title: 'Faire une pause, bouger et boire un verre d’eau', duration: 5, isBreak: true, completed: false })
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

  const minutes = Math.floor(timerSeconds / 60).toString().padStart(2, '0')
  const seconds = (timerSeconds % 60).toString().padStart(2, '0')

  return (
    <div className="adaptations-shell">
      <aside className="adaptations-sidebar">
        <Link aria-label="MINDIX, accueil" className="brand assistant-brand" to="/"><span className="brand-mark"><BrainCircuit aria-hidden="true" size={22} /></span><span className="brand-name">MINDIX</span></Link>
        <nav aria-label="Navigation de l’espace" className="assistant-navigation">
          <Link to="/assistant"><BrainCircuit aria-hidden="true" size={18} /> Assistant IA</Link>
          <Link to="/dashboard"><LayoutDashboard aria-hidden="true" size={18} /> Tableau de bord</Link>
          <Link to="/alerts"><BellRing aria-hidden="true" size={18} /> Alertes</Link>
          <Link to="/tasks"><Clock3 aria-hidden="true" size={18} /> Tâches</Link>
        </nav>
        <nav aria-label="Profils d’adaptation" className="assistant-navigation adaptation-mode-navigation">
          <Link className={mode === 'tdah' ? 'is-active' : ''} to="/adaptations/tdah"><BrainCircuit aria-hidden="true" size={18} /> TDAH</Link>
          <Link className={mode === 'dyslexie' ? 'is-active' : ''} to="/adaptations/dyslexie"><ScanText aria-hidden="true" size={18} /> Dyslexie</Link>
        </nav>
        <BackButton className="assistant-back" />
      </aside>

      <main className="adaptations-main">
        <header className="adaptations-header">
          <span className="section-eyebrow">OUTILS D’APPRENTISSAGE</span>
          <h1>{mode === 'tdah' ? 'Avancer à votre rythme.' : 'Lire à votre façon.'}</h1>
          <p>{mode === 'tdah' ? 'Des outils simples pour organiser votre attention et vos sessions.' : 'Des outils pour aérer les textes et faciliter la lecture.'}</p>
        </header>

        {mode === 'tdah' ? (
          <section aria-labelledby="tdah-title" className="adaptation-tool adaptation-tdah-tool" id="tdah-tool">
            <div className="adaptation-tool-intro"><span className="adaptation-tool-icon"><BrainCircuit aria-hidden="true" /></span><div><span className="adaptation-tool-kicker">TDAH · ORGANISATION ET ATTENTION</span><h2 id="tdah-title">Découper une tâche en séances courtes</h2><p>Créez un plan avec des pauses, puis cochez chaque étape.</p></div></div>
            <TdahBrainPause />
            <TdahSessionsCounter />
            <form className="adaptation-task-form" onSubmit={createPlan}>
              <label><span>Quelle tâche voulez-vous commencer ?</span><input onChange={(event) => setTask(event.currentTarget.value)} placeholder="Ex. : réviser le chapitre sur les fonctions" required value={task} /></label>
              <div className="adaptation-form-row"><label><span>Temps total disponible</span><select onChange={(event) => setTotalMinutes(Number(event.currentTarget.value))} value={totalMinutes}><option value={30}>30 minutes</option><option value={45}>45 minutes</option><option value={60}>1 heure</option><option value={90}>1 h 30</option></select></label><label><span>Durée d’un bloc</span><select onChange={(event) => { const duration = Number(event.currentTarget.value); setFocusMinutes(duration); if (!timerRunning) setTimerSeconds(duration * 60) }} value={focusMinutes}><option value={10}>10 minutes</option><option value={15}>15 minutes</option><option value={20}>20 minutes</option><option value={25}>25 minutes</option></select></label></div>
              <button className="adaptation-primary-button" type="submit">Créer mon plan <ArrowRight aria-hidden="true" size={17} /></button>
            </form>
            <div className="focus-timer" aria-label="Minuteur de concentration"><div><span className="adaptation-tool-kicker">MINUTEUR DE CONCENTRATION</span><strong className="focus-timer-display" aria-live="polite">{minutes}:{seconds}</strong><span className="focus-timer-note">{timerFinished ? 'Séance terminée. Faites une pause.' : 'Concentrez-vous sur une seule tâche.'}</span></div><div className="focus-timer-actions"><button aria-label={timerRunning ? 'Mettre le minuteur en pause' : 'Démarrer le minuteur'} className="adaptation-primary-button" onClick={() => { if (timerSeconds === 0) { setTimerSeconds(focusMinutes * 60); setTimerFinished(false) } else setTimerRunning((current) => !current) }} type="button">{timerRunning ? <Pause aria-hidden="true" size={17} /> : <Play aria-hidden="true" size={17} />}{timerRunning ? 'Pause' : 'Démarrer'}</button><button aria-label="Réinitialiser le minuteur" className="adaptation-secondary-button" onClick={() => { setTimerRunning(false); setTimerSeconds(focusMinutes * 60); setTimerFinished(false) }} type="button"><RotateCcw aria-hidden="true" size={16} /> Réinitialiser</button></div></div>
            {plan.length > 0 && <div className="adaptation-plan" aria-live="polite"><div className="adaptation-plan-heading"><h3>Votre plan</h3><span>{plan.filter((step) => step.completed).length} / {plan.length} étapes terminées</span></div><ol>{plan.map((step) => <li className={step.isBreak ? 'is-break' : ''} key={step.id}><label><input checked={step.completed} onChange={() => setPlan((current) => current.map((item) => item.id === step.id ? { ...item, completed: !item.completed } : item))} type="checkbox" /><span>{step.title}</span></label><small>{step.duration} min{step.isBreak ? ' · pause' : ''}</small></li>)}</ol></div>}
          </section>
        ) : (
          <section aria-labelledby="dyslexia-title" className="adaptation-tool adaptation-dyslexia-tool" id="dyslexia-tool">
            <div className="adaptation-tool-intro"><span className="adaptation-tool-icon"><ScanText aria-hidden="true" /></span><div><span className="adaptation-tool-kicker">DYSLEXIE · LECTURE CONFORTABLE</span><h2 id="dyslexia-title">Aérer et écouter un texte</h2><p>Collez un texte pour le séparer en phrases faciles à suivre.</p></div></div>
            <DyslexiaFontSettings />
            <DyslexiaReadingHighlight />
            <form className="adaptation-reader-form" onSubmit={adaptText}><label htmlFor="source-course-text">Texte de cours</label><textarea id="source-course-text" onChange={(event) => setSourceText(event.currentTarget.value)} placeholder="Collez ici un extrait de cours ou vos notes..." required rows={7} value={sourceText} /><div className="adaptation-reader-actions"><button className="adaptation-primary-button" type="submit">Adapter la lecture <ArrowRight aria-hidden="true" size={17} /></button>{adaptedSentences.length > 0 && <button className="adaptation-secondary-button" onClick={speakText} type="button">{isSpeaking ? <><VolumeX aria-hidden="true" size={17} /> Arrêter la lecture</> : <><Volume2 aria-hidden="true" size={17} /> Lire à voix haute</>}</button>}</div></form>
            {adaptedSentences.length > 0 && <div className="adapted-reading" aria-live="polite"><div className="adapted-reading-heading"><h3>Lecture adaptée</h3><span>{adaptedSentences.length} phrases</span></div><div className="adapted-reading-settings"><label>Taille du texte<select value={readingFontSize} onChange={(event) => setReadingFontSize(Number(event.currentTarget.value))}><option value={16}>Petite</option><option value={18}>Moyenne</option><option value={21}>Grande</option></select></label><label>Espacement des lignes<select value={readingLineHeight} onChange={(event) => setReadingLineHeight(Number(event.currentTarget.value))}><option value={1.6}>Standard</option><option value={1.9}>Aéré</option><option value={2.2}>Très aéré</option></select></label></div><div className="adapted-reading-content" style={{ fontSize: `${readingFontSize}px`, lineHeight: readingLineHeight }}>{adaptedSentences.map((sentence, index) => <p key={`${index}-${sentence}`} style={{ fontSize: `${readingFontSize}px`, lineHeight: readingLineHeight }}>{sentence}</p>)}</div></div>}
          </section>
        )}
        <p className="adaptation-privacy-note"><Check aria-hidden="true" size={15} /> Ces outils fonctionnent dans cette page. Aucun texte n’est envoyé à un service externe.</p>
      </main>
    </div>
  )
}

export default AdaptationsPage
