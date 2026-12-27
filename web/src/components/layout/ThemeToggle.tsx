import { useTheme } from '../../hooks/useTheme'
import { Icon } from '../ui/Icon'

export function ThemeToggle() {
  const [theme, toggle] = useTheme()
  const next = theme === 'light' ? 'dark' : 'light'
  const label = `Switch to ${next} theme`
  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label={label} title={label}>
      <Icon name={theme === 'light' ? 'moon' : 'sun'} size={18} />
    </button>
  )
}
