import { ICON_PATHS, type IconName } from './icons'

type IconProps = {
  name: IconName
  size?: number
  className?: string
  /** Accessible name. Without it the icon is decorative and hidden from assistive tech. */
  title?: string
}

export function Icon({ name, size = 20, className, title }: IconProps) {
  return (
    <svg
      className={className ? `icon ${className}` : 'icon'}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {ICON_PATHS[name]}
    </svg>
  )
}
