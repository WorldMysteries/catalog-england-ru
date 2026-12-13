const paths = {
  book: 'M12 5.5C9.1 3.8 5.4 3.6 2 4.3v15.1c3.4-.8 7.1-.6 10 1.1 2.9-1.7 6.6-1.9 10-1.1V4.3c-3.4-.7-7.1-.5-10 1.2Zm0 0v15',
  bookmark: 'M6.5 3h11A1.5 1.5 0 0 1 19 4.5V21l-7-4.75L5 21V4.5A1.5 1.5 0 0 1 6.5 3Z',
  moon: 'M21.1 14.2A9.45 9.45 0 0 1 9.8 2.9a9.35 9.35 0 1 0 11.3 11.3Z',
  sun: 'M12 2v2m10 8h-2M12 22v-2M2 12h2m15-7-1.5 1.5m1.5 12.5-1.5-1.5M5 19l1.5-1.5M5 5l1.5 1.5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
  search: 'M17.7 10.65a7.05 7.05 0 1 1-14.1 0 7.05 7.05 0 1 1 14.1 0Zm-2.1 5L21 21',
  clock: 'M21.25 12a9.25 9.25 0 1 1-18.5 0 9.25 9.25 0 1 1 18.5 0ZM12 6.75V12l3.4 2',
  left: 'm15 5-7 7 7 7',
  right: 'm9 5 7 7-7 7',
  arrowLeft: 'M21 12H3m7-7-7 7 7 7',
  arrowRight: 'M3 12h18m-7-7 7 7-7 7',
  up: 'M12 21V3m-7 7 7-7 7 7',
  down: 'm5 9 7 7 7-7',
  close: 'm5.5 5.5 13 13m-13 0 13-13',
  menu: 'M3 5.5h18M3 12h18M3 18.5h18',
  list: 'M3 5h.75m4.25 0h13M3 12h.75M8 12h13M3 19h.75M8 19h13',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  check: 'm4 12 5 5L20 6',
  reset: 'M4 5v5h5M4.5 10a8 8 0 1 1 1 6',
  download: 'M12 2v13m-5-5 5 5 5-5M4 15v5h16v-5',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
}

export function Icon({ name, size = 22 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg className={`icon i-${name}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"
      fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}

export function Flourish() {
  return (
    <svg className="flourish" viewBox="0 0 178 24" width="178" height="24" aria-hidden="true" fill="currentColor">
      {[false, true].map(mirror => (
        <g key={String(mirror)} transform={mirror ? 'translate(178 0) scale(-1 1)' : undefined}>
          <path d="M0 12 56 11.25V12.75Z M55 12l3.2-2.1 3.3 2.1-3.3 2.1z" />
          <path d="M89 12.4c-6.1 0-11.4-8.3-17.8-8.3-6.4 0-8.6 7.9-2 8 5.1.1 4.2-5.1 1.6-3.8M88.7 12c-9.7 0-9.6 7.3-16.5 7.3-5.3 0-7.6-4.7-10.9-7.3m27.6 0c-8.1 0-8.2-4.2-10.5-7" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
          <path d="M89 12c-14.1-1.4-12.2 6.9-22.7 2.7C78.5 16 74.8 8.1 89 12Zm0 1c-6.3.1-9 7.5-12 6.9 1.8 2.2 3.5 1.3 4.9-.9 2-3.2 3.4-4.6 7.1-6ZM89 12c-3.4-1-7.3-3-6-7 3.4.5 3.3 4.7 6 7Z" />
          <circle cx="70.3" cy="8.5" r="1.35" />
          <circle cx="78.5" cy="5" r="1.25" />
        </g>
      ))}
      <path d="M89 1.5c2.7 3.6 2.5 6.1 0 10.5-2.5-4.4-2.7-6.9 0-10.5ZM89 23c-2.7-3.6-2.5-6.1 0-10.5 2.5 4.4 2.7 6.9 0 10.5Z" />
      <circle cx="89" cy="12" r="2.35" />
    </svg>
  )
}