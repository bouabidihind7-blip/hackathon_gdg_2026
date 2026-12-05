import { useEffect, useState } from 'react'
import './DyslexiaReadingHighlight.css'

function DyslexiaReadingHighlight() {
  const [enabled, setEnabled] = useState(false)
  const [activeSentence, setActiveSentence] = useState(0)

  const moveHighlight = (direction: number) => {
    setActiveSentence((current) => Math.min(2, Math.max(0, current + direction)))
  }

  useEffect(() => {
    const sentences = document.querySelectorAll<HTMLElement>('#dyslexia-tool .adapted-reading-content p')
    sentences.forEach((sentence, index) => sentence.classList.toggle('is-reading-highlight', enabled && index === activeSentence))
    return () => sentences.forEach((sentence) => sentence.classList.remove('is-reading-highlight'))
  }, [activeSentence, enabled])

  return (
    <section className={`dyslexia-mini-tool dyslexia-reading-highlight${enabled ? ' is-enabled' : ''}`} aria-labelledby="dyslexia-highlight-title">
      <div>
        <span className="dyslexia-mini-tool-kicker">GUIDE DE LECTURE</span>
        <h3 id="dyslexia-highlight-title">Surligner la phrase suivie</h3>
        <p aria-live="polite">{enabled ? `Phrase ${activeSentence + 1} mise en avant.` : 'Activez le guide puis utilisez les flèches.'}</p>
      </div>
      <button aria-pressed={enabled} className="adaptation-secondary-button" onClick={() => setEnabled((current) => !current)} type="button">
        {enabled ? 'Désactiver' : 'Activer'} le surlignage
      </button>
      {enabled && (
        <div className="dyslexia-highlight-controls" aria-label="Déplacer le surlignage">
          <button aria-label="Phrase précédente" className="adaptation-secondary-button" onClick={() => moveHighlight(-1)} type="button">↑</button>
          <button aria-label="Phrase suivante" className="adaptation-secondary-button" onClick={() => moveHighlight(1)} type="button">↓</button>
        </div>
      )}
    </section>
  )
}

export default DyslexiaReadingHighlight
