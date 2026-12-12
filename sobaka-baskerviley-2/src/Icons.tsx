const paths = {
  open: "M12 6C9.3 4 5.1 3.6 1.8 4.5v14.2c3.3-.9 7.5-.5 10.2 1.5 2.7-2 6.9-2.4 10.2-1.5V4.5C18.9 3.6 14.7 4 12 6Zm0 0v14.2",
  bookmark: "M6.5 3h11A1.5 1.5 0 0 1 19 4.5v17L12 17l-7 4.5v-17A1.5 1.5 0 0 1 6.5 3Z",
  search: "M18.2 10.7a7.6 7.6 0 1 1-15.2 0 7.6 7.6 0 1 1 15.2 0Zm-2.1 5.4 5 5",
  moon: "M20.9 14.6A9.25 9.25 0 0 1 9.4 3.1a9.1 9.1 0 1 0 11.5 11.5Z",
  sun: "M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0ZM12 1.6v2.2m0 16.4v2.2m-10.4-10.4h2.2m16.4 0h2.2M4.7 4.7l1.5 1.5m11.6 11.6 1.5 1.5m-14.6 0 1.5-1.5M17.8 6.2l1.5-1.5",
  clock: "M21.4 12a9.4 9.4 0 1 1-18.8 0 9.4 9.4 0 1 1 18.8 0ZM12 6.6V12l3.7 2.3",
  menu: "M2.5 5.5h19m-19 6.5h19m-19 6.5h19",
  list: "M7.8 5.3H21m-13.2 6.7H21M7.8 18.7H21M2.8 5.3h.6M2.8 12h.6m-.6 6.7h.6",
  close: "M5.5 5.5l13 13m0-13-13 13",
  prev: "M21 12H3m7-7-7 7 7 7",
  next: "M3 12h18m-7-7 7 7-7 7",
  up: "M12 21V3m-7 7 7-7 7 7",
  down: "m6 9 6 6 6-6",
  save: "M12 3v12m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4",
};

export function Icon({ name, size = 22 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg className={`icon icon-${name}`} width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={paths[name]} />
    </svg>
  );
}

export function Flourish() {
  return (
    <svg className="flourish" viewBox="0 0 110 18" width="110" height="18" aria-hidden="true" fill="currentColor">
      <path d="M0 9 83 8.35v1.3L0 9ZM102 9l-5-3.1L92 9l5 3.1zM107 7.4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2Z" />
      <path d="M67 9c10-.4 11-6.1 16-6.1 4.2 0 4.4 4.3 2 4.3-1.6 0-1.4-2.2-.1-2.2-1.5-2.8-6.5.5-10 2.9 9.8-3.1 14.3 2 18.7 1.1-3.3 1.6-8.1 1.6-11.3.8C78.5 8.7 73 8.9 67 9Z" />
      <path d="M67 9c10 .4 11 6.1 16 6.1 4.2 0 4.4-4.3 2-4.3-1.6 0-1.4 2.2-.1 2.2-1.5 2.8-6.5-.5-10-2.9L67 9Z" />
    </svg>
  );
}