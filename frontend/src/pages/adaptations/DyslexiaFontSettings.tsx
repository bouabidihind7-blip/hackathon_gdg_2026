import { useEffect, useState } from 'react'
import './DyslexiaFontSettings.css'

type ReadingFont = 'sans-serif' | 'monospace'
const STORAGE_KEY = 'mindix.dyslexia.reading-font'

const readFont = (): ReadingFont => {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'monospace' ? 'monospace' : 'sans-serif'
  } catch {
    return 'sans-serif'
  }
}

function DyslexiaFontSettings() {
  const [font, setFont] = useState<ReadingFont>(readFont)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, font)
    } catch {
      // Le réglage reste actif pendant la session si le stockage est indisponible.
    }
  }, [font])

  return (
    <div className="dyslexia-mini-tool dyslexia-font-settings">
      <label htmlFor="dyslexia-font-choice">Police de lecture</label>
      <select aria-label="Choisir la police de lecture" id="dyslexia-font-choice" onChange={(event) => setFont(event.currentTarget.value as ReadingFont)} value={font}>
        <option value="sans-serif">Sans-serif standard</option>
        <option value="monospace">Monospace</option>
      </select>
      <span aria-live="polite">Police active : {font === 'monospace' ? 'monospace' : 'sans-serif standard'}</span>
    </div>
  )
}

export default DyslexiaFontSettings
