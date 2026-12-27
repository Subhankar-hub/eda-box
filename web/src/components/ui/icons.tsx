import type { ReactNode } from 'react'

// Neutral technical glyphs on a 24×24 grid, drawn for this site. They are not
// the official logos of the tools (see public/logos/CREDITS.md).
export const ICON_PATHS = {
  cube: (
    <>
      <path d="M12 2.75 20.5 7.5v9L12 21.25 3.5 16.5v-9Z" />
      <path d="M3.5 7.5 12 12.25l8.5-4.75M12 12.25v9" />
    </>
  ),
  chip: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="1.5" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="0.5" />
      <path d="M9 2.5V6M12 2.5V6M15 2.5V6M9 18v3.5M12 18v3.5M15 18v3.5M2.5 9H6M2.5 12H6M2.5 15H6M18 9h3.5M18 12h3.5M18 15h3.5" />
    </>
  ),
  container: (
    <>
      <rect x="3" y="7" width="18" height="12" rx="1.5" />
      <path d="M7.5 7v12M12 7v12M16.5 7v12M6 7l1.5-3h9L18 7" />
    </>
  ),
  layers: (
    <>
      <path d="M12 3.5 21 8l-9 4.5L3 8Z" />
      <path d="m3 12 9 4.5 9-4.5M3 16l9 4.5 9-4.5" />
    </>
  ),
  terminal: (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="1.5" />
      <path d="m7 9.5 3 2.5-3 2.5M12.5 15H17" />
    </>
  ),
  sliders: (
    <>
      <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
      <circle cx="15" cy="7" r="2" />
      <circle cx="9" cy="17" r="2" />
    </>
  ),
  database: (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="2.75" />
      <path d="M5 6v12c0 1.52 3.13 2.75 7 2.75s7-1.23 7-2.75V6" />
      <path d="M5 12c0 1.52 3.13 2.75 7 2.75s7-1.23 7-2.75" />
    </>
  ),
  monitor: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="1.5" />
      <path d="M8.5 20h7M12 16v4" />
      <rect x="6.5" y="7" width="6" height="5" rx="0.5" />
    </>
  ),
  laptop: (
    <>
      <path d="M5 5.5A1.5 1.5 0 0 1 6.5 4h11A1.5 1.5 0 0 1 19 5.5V15H5Z" />
      <path d="M2.5 19 5 15h14l2.5 4Z" />
    </>
  ),
  window: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="1.5" />
      <path d="M3 8.5h18M6 6.25h.01M8.5 6.25h.01" />
      <path d="m7 13 2.5 2-2.5 2M12 17h4" />
    </>
  ),
  folder: (
    <path d="M3 7.5A1.5 1.5 0 0 1 4.5 6H9l2 2h8.5A1.5 1.5 0 0 1 21 9.5v8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5Z" />
  ),
  copy: (
    <>
      <rect x="8.5" y="8.5" width="11" height="11" rx="1.5" />
      <path d="M15.5 8.5V6A1.5 1.5 0 0 0 14 4.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  x: <path d="m6.5 6.5 11 11M17.5 6.5l-11 11" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  arrowRight: <path d="M5 12h14M13 6l6 6-6 6" />,
  external: (
    <>
      <path d="M14 4.5h5.5V10M19.5 4.5 11 13" />
      <path d="M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10" />
    </>
  ),
  book: (
    <>
      <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5Z" />
      <path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5Z" />
    </>
  ),
  chevronDown: <path d="m6 9 6 6 6-6" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
    </>
  ),
  moon: <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.75h.01" />
    </>
  ),
  alert: (
    <>
      <path d="M10.3 4.2 2.9 17.5A2 2 0 0 0 4.6 20.5h14.8a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9.5v4.5M12 17.25h.01" />
    </>
  ),
  pulse: <path d="M3 12h4l2.5-6 5 12 2.5-6H21" />,
  memory: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="1" />
      <path d="M4 9.33h16M4 14.67h16M9.33 4v16M14.67 4v16" />
    </>
  ),
  // Tool glyphs
  flow: (
    <>
      <path d="M3 6h7l4 6M3 18h7l4-6M3 12h11" />
      <rect x="14" y="9" width="7" height="6" rx="1" />
    </>
  ),
  gate: (
    <>
      <path d="M7 5h5a7 7 0 0 1 0 14H7Z" />
      <path d="M3 9h4M3 15h4M19 12h2.5" />
    </>
  ),
  route: (
    <>
      <circle cx="5" cy="6" r="2" />
      <circle cx="19" cy="18" r="2" />
      <path d="M7 6h4a3 3 0 0 1 3 3v6a3 3 0 0 0 3 3" />
    </>
  ),
  layout: (
    <>
      <rect x="3" y="3" width="11" height="11" rx="0.75" />
      <rect x="10" y="10" width="11" height="11" rx="0.75" />
      <rect x="10.5" y="10.5" width="3" height="3" fill="currentColor" stroke="none" />
    </>
  ),
  viewer: (
    <>
      <rect x="3" y="3" width="14" height="14" rx="1" />
      <path d="M3 8h14M8 3v14" />
      <circle cx="15.5" cy="15.5" r="3.5" />
      <path d="m18 18 3 3" />
    </>
  ),
  compare: (
    <>
      <circle cx="5.5" cy="5.5" r="2" />
      <circle cx="5.5" cy="18.5" r="2" />
      <circle cx="18.5" cy="5.5" r="2" />
      <circle cx="18.5" cy="18.5" r="2" />
      <path d="M5.5 7.5v9M18.5 7.5v9M10 10.5h4M10 13.5h4" />
    </>
  ),
  wave: <path d="M3 16h3V8h4v8h4V8h4v8h3" />,
  lint: <path d="M3 15h3V8h4v7h3M14 15l2.5 2.5L21 12" />,
  fetch: (
    <>
      <path d="M12 4v10M8 10l4 4 4-4" />
      <path d="M4 16v2.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V16" />
    </>
  ),
  github: (
    <path
      fill="currentColor"
      stroke="none"
      d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.76 2.68 1.25 3.34.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"
    />
  ),
} satisfies Record<string, ReactNode>

export type IconName = keyof typeof ICON_PATHS
