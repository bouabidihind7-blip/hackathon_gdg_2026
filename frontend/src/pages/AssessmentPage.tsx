import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, BrainCircuit, Check, LoaderCircle, RotateCcw, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getStudentProfile } from '../data/studentProfile'
import './AssessmentPage.css'

type AssessmentQuestion = {
  competency: string
  prompt: string
  choices: string[]
  correct_index: number
  explanation: string
}

type CompetencyAssessment = {
  title: string
  introduction: string
  questions: AssessmentQuestion[]
}

type PageState = 'loading' | 'ready' | 'error' | 'results'

function AssessmentPage() {
  const [profile] = useState(getStudentProfile)
  const [pageState, setPageState] = useState<PageState>('loading')
  const [quiz, setQuiz] = useState<CompetencyAssessment | null>(null)
  const [answers, setAnswers] = useState<Array<number | null>>([])
  const [questionIndex, setQuestionIndex] = useState(0)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const modes = useMemo(() => profile.cognitiveProfiles.filter((mode) => (
    mode === 'TDAH' || mode === 'Dyslexie' || mode === 'Autisme'
  )), [profile.cognitiveProfiles])

  useEffect(() => {
    let cancelled = false

    const generateQuiz = async () => {
      if (!profile.fieldOfStudy.trim() && !profile.careerGoal.trim()) {
        setError('Ajoutez un domaine d’études ou un métier à votre profil pour créer un test ciblé.')
        setPageState('error')
        return
      }

      setPageState('loading')
      setError('')
      try {
        const response = await fetch('/api/assessment/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            field_of_study: profile.fieldOfStudy,
            career_goal: profile.careerGoal,
            study_level: profile.studyLevel,
            experience_level: profile.experienceLevel,
            current_skills: profile.currentSkills.slice(0, 20),
            learning_goal: profile.learningGoal,
            cognitive_profiles: modes,
          }),
        })
        const rawBody = await response.text()
        let payload: (CompetencyAssessment & { detail?: string }) | null = null
        if (rawBody.trim()) {
          try {
            payload = JSON.parse(rawBody) as CompetencyAssessment & { detail?: string }
          } catch {
            payload = null
          }
        }

        if (!response.ok) {
          throw new Error(payload?.detail
            ?? `Le backend a répondu sans détail exploitable (HTTP ${response.status}). Vérifiez qu’il tourne sur le port 8000.`)
        }
        if (!payload || !Array.isArray(payload.questions) || payload.questions.length !== 5) {
          throw new Error('Le backend a renvoyé une réponse vide ou invalide. Vérifiez l’API puis réessayez.')
        }

        if (cancelled) return
        setQuiz(payload)
        setAnswers(Array(payload.questions.length).fill(null))
        setQuestionIndex(0)
        setPageState('ready')
      } catch (generationError) {
        if (cancelled) return
        setError(generationError instanceof TypeError
          ? 'Impossible de joindre l’API FocusFlow. Démarrez le backend FastAPI sur le port 8000, puis réessayez.'
          : generationError instanceof Error
            ? generationError.message
            : 'Une erreur est survenue pendant la génération du test.')
        setPageState('error')
      }
    }

    void generateQuiz()
    return () => { cancelled = true }
  }, [attempt, modes, profile])

  const currentQuestion = quiz?.questions[questionIndex]
  const correctCount = quiz?.questions.reduce((count, question, index) => (
    count + (answers[index] === question.correct_index ? 1 : 0)
  ), 0) ?? 0
  const needsReview = quiz?.questions
    .filter((question, index) => answers[index] !== question.correct_index)
    .map((question) => question.competency)
    .filter((competency, index, all) => all.indexOf(competency) === index) ?? []

  const submitAnswer = () => {
    if (!quiz || answers[questionIndex] === null) return
    if (questionIndex === quiz.questions.length - 1) {
      setPageState('results')
      return
    }
    setQuestionIndex((current) => current + 1)
  }

  return (
    <div className={`assessment-shell${modes.includes('Dyslexie') ? ' assessment-dyslexia' : ''}`}>
      <header className="assessment-header">
        <Link aria-label="FocusFlow, accueil" className="brand" to="/">
          <span className="brand-mark"><BrainCircuit aria-hidden="true" size={22} /></span>
          <span className="brand-name">FocusFlow</span>
        </Link>
        <Link className="assessment-back-link" to="/profile"><ArrowLeft aria-hidden="true" size={16} /> Modifier mon profil</Link>
      </header>

      <main className="assessment-main">
        <span className="section-eyebrow"><Sparkles aria-hidden="true" size={15} /> TEST DE COMPÉTENCES · GÉNÉRÉ PAR L’AGENT IA</span>

        {pageState === 'loading' && (
          <section aria-live="polite" className="assessment-state-card">
            <LoaderCircle aria-hidden="true" className="assessment-spinner" size={30} />
            <h1>Votre test se prépare</h1>
            <p>L’agent construit des questions à partir de votre domaine, de votre métier et de votre niveau.</p>
            {modes.length > 0 && <p className="assessment-mode-note">Présentation adaptée : {modes.join(' · ')}</p>}
          </section>
        )}

        {pageState === 'error' && (
          <section aria-live="polite" className="assessment-state-card assessment-error-card">
            <h1>Le test n’a pas pu démarrer</h1>
            <p>{error}</p>
            {profile.fieldOfStudy.trim() || profile.careerGoal.trim()
              ? <button className="button button-primary" onClick={() => setAttempt((value) => value + 1)} type="button">Réessayer <RotateCcw aria-hidden="true" size={16} /></button>
              : <Link className="button button-primary" to="/profile">Compléter mon profil <ArrowRight aria-hidden="true" size={16} /></Link>}
          </section>
        )}

        {pageState === 'ready' && quiz && currentQuestion && (
          <section aria-labelledby="assessment-title" className="assessment-quiz-card">
            <div className="assessment-quiz-heading">
              <div>
                <span className="assessment-kicker">{profile.careerGoal || profile.fieldOfStudy}</span>
                <h1 id="assessment-title">{quiz.title}</h1>
              </div>
              <span className="assessment-counter">Question {questionIndex + 1} sur {quiz.questions.length}</span>
            </div>
            <p className="assessment-introduction">{quiz.introduction}</p>
            <div aria-label={`Progression : question ${questionIndex + 1} sur ${quiz.questions.length}`} className="assessment-progress">
              <span style={{ width: `${((questionIndex + 1) / quiz.questions.length) * 100}%` }} />
            </div>
            <div className="assessment-question">
              <span className="assessment-competency">Compétence : {currentQuestion.competency}</span>
              <h2>{currentQuestion.prompt}</h2>
              <fieldset>
                <legend className="sr-only">Choisissez une réponse</legend>
                {currentQuestion.choices.map((choice, index) => (
                  <label className={`assessment-choice${answers[questionIndex] === index ? ' is-selected' : ''}`} key={`${index}-${choice}`}>
                    <input
                      checked={answers[questionIndex] === index}
                      name={`assessment-question-${questionIndex}`}
                      onChange={() => setAnswers((current) => current.map((answer, answerIndex) => (
                        answerIndex === questionIndex ? index : answer
                      )))}
                      type="radio"
                    />
                    <span>{choice}</span>
                  </label>
                ))}
              </fieldset>
            </div>
            <div className="assessment-quiz-footer">
              <span>{modes.includes('TDAH') ? 'Sans chronomètre · une question à la fois' : 'Prenez le temps de choisir votre réponse'}</span>
              <button className="button button-primary" disabled={answers[questionIndex] === null} onClick={submitAnswer} type="button">
                {questionIndex === quiz.questions.length - 1 ? 'Voir mon résultat' : 'Question suivante'} <ArrowRight aria-hidden="true" size={16} />
              </button>
            </div>
          </section>
        )}

        {pageState === 'results' && quiz && (
          <section aria-labelledby="assessment-results-title" className="assessment-results-card">
            <span className="assessment-result-icon"><Check aria-hidden="true" size={22} /></span>
            <span className="assessment-kicker">ÉVALUATION DE DÉPART · {profile.careerGoal || profile.fieldOfStudy}</span>
            <h1 id="assessment-results-title">{correctCount} bonnes réponses sur {quiz.questions.length}</h1>
            <p>{needsReview.length > 0
              ? `Pistes à travailler : ${needsReview.join(', ')}.`
              : 'Toutes les compétences de ce test sont acquises. L’agent peut proposer un niveau plus avancé.'}</p>
            <p className="assessment-result-note">Ce test donne un point de départ pour personnaliser votre parcours. Il ne s’agit pas d’un diagnostic ni d’une note définitive.</p>
            <div className="assessment-answer-review">
              {quiz.questions.map((question, index) => {
                const isCorrect = answers[index] === question.correct_index
                return (
                  <article className={`assessment-review-item${isCorrect ? ' is-correct' : ' is-incorrect'}`} key={`${index}-${question.competency}`}>
                    <span>{question.competency} · {isCorrect ? 'Acquis' : 'À revoir'}</span>
                    <h2>{question.prompt}</h2>
                    <p><strong>Réponse attendue :</strong> {question.choices[question.correct_index]}</p>
                    <p>{question.explanation}</p>
                  </article>
                )
              })}
            </div>
            <div className="assessment-result-actions">
              <button className="button button-secondary" onClick={() => setAttempt((value) => value + 1)} type="button">Nouveau test <RotateCcw aria-hidden="true" size={16} /></button>
              <Link className="button button-primary" to="/dashboard">Voir mon tableau de bord <ArrowRight aria-hidden="true" size={16} /></Link>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

export default AssessmentPage
