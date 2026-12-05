import { useEffect, useState } from 'react'
import './TdahBrainPause.css'

const DURATION = 60

function TdahBrainPause() {
  const [seconds, setSeconds] = useState(DURATION)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (!running) return undefined
    const intervalId = window.setInterval(() => {
      setSeconds((current) => {
        if (current <= 1) {
          setRunning(false)
          return DURATION
        }
        return current - 1
      })
    }, 1000)
    return () => window.clearInterval(intervalId)
  }, [running])

  const reset = () => {
    setRunning(false)
    setSeconds(DURATION)
  }

  const guidance = seconds > 40 ? 'Inspirez doucement' : seconds > 20 ? 'Gardez l’air un instant' : 'Expirez lentement'

  return (
    <section className="tdah-mini-tool tdah-brain-pause" aria-labelledby="tdah-brain-pause-title">
      <div>
        <span className="tdah-mini-tool-kicker">PAUSE CERVEAU</span>
        <h3 id="tdah-brain-pause-title">Une minute pour repartir</h3>
        <p aria-live="polite">{running ? guidance : 'Une respiration guidée, sans pression.'}</p>
      </div>
      <div className="tdah-brain-pause-actions">
        <strong aria-live="polite">{seconds}s</strong>
        <button aria-label={running ? 'Mettre la pause cerveau en pause' : 'Démarrer la pause cerveau'} className="adaptation-primary-button" onClick={() => setRunning((current) => !current)} type="button">
          {running ? 'Pause' : 'Démarrer'}
        </button>
        <button className="adaptation-secondary-button" onClick={reset} type="button">Réinitialiser</button>
      </div>
    </section>
  )
}

export default TdahBrainPause
