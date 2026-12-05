import { useState } from 'react'
import './TdahSessionsCounter.css'

function TdahSessionsCounter() {
  const [sessions, setSessions] = useState(0)

  return (
    <section className="tdah-mini-tool tdah-sessions-counter" aria-labelledby="tdah-sessions-title">
      <div>
        <span className="tdah-mini-tool-kicker">PROGRESSION DU JOUR</span>
        <h3 id="tdah-sessions-title">Sessions terminées</h3>
        <p aria-live="polite">{sessions} session{sessions === 1 ? '' : 's'} validée{sessions === 1 ? '' : 's'}.</p>
      </div>
      <div className="tdah-sessions-actions">
        <button className="adaptation-primary-button" onClick={() => setSessions((current) => current + 1)} type="button">+ Ajouter une session</button>
        <button className="adaptation-secondary-button" onClick={() => setSessions(0)} type="button">Réinitialiser</button>
      </div>
    </section>
  )
}

export default TdahSessionsCounter
