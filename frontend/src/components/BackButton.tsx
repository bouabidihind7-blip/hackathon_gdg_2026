import { ArrowLeft } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'

interface BackButtonProps {
  className?: string
  iconOnly?: boolean
}

function BackButton({ className = '', iconOnly = false }: BackButtonProps) {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <button
      aria-label={iconOnly ? 'Retour à la page précédente' : undefined}
      className={`page-back-button ${className}`.trim()}
      onClick={() => {
        if (location.key !== 'default') {
          navigate(-1)
        } else {
          navigate('/')
        }
      }}
      title={iconOnly ? 'Retour' : undefined}
      type="button"
    >
      <ArrowLeft aria-hidden="true" size={15} />
      {!iconOnly && 'Retour'}
    </button>
  )
}

export default BackButton
