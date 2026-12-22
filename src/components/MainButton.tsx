import { Link } from 'react-router-dom'

interface MainButtonProps {
  label: string
  to?: string
  href?: string
  onClick?: () => void
  isActive?: boolean
  type?: 'button' | 'submit'
  className?: string
}

export function MainButton({
  label,
  to,
  href,
  onClick,
  isActive = false,
  type = 'button',
  className = '',
}: MainButtonProps) {
  const inner = (
    <>
      <span className="main-btn__icon" aria-hidden="true" />
      <span className="main-btn__label">
        <span className="main-btn__clip">
          <span className="main-btn__from">{label}</span>
          <span className="main-btn__to" aria-hidden="true">
            {label}
          </span>
        </span>
      </span>
    </>
  )

  const classes = `main-btn ${isActive ? 'is-active' : ''} ${className}`.trim()

  if (to) {
    return (
      <Link to={to} className={classes} onClick={onClick}>
        {inner}
      </Link>
    )
  }

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
        onClick={onClick}
      >
        {inner}
      </a>
    )
  }

  return (
    <button type={type} className={classes} onClick={onClick}>
      {inner}
    </button>
  )
}
