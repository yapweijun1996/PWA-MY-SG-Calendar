const paths = {
  heart: 'M12 21 4 13C-2 6 6 0 12 7C18 0 26 6 20 13Z',
  home: 'M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9',
  table: 'M3 4h18v16H3zM3 9h18M9 9v11m6-11v11',
  list: 'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',
  method: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM17 7l-3 7-7 3 3-7 7-3Zm-7 3 4 4',

  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 5v2',
  document: 'M5 3h9l5 5v13H5ZM14 3v5h5M9 12h6M9 16h5',
  calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4M8 14h2m4 0h2m-8 3h2',
  holidays: 'M5 22V4q4-3 8 0t8 0v10q-4 3-8 0t-8 0',
  planner: 'M4 7h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V9q0-2 2-2ZM9 7V5q0-2 2-2h2q2 0 2 2v2M7 11v6m10-6v6',
  sky: 'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11ZM17 2v6m-3-3h6m0 5v2m-1-1h2',
  settings:
    'M10 3h4l.6 2.3 2 .9L19 5l2 3.5-1.8 1.8v3.4l1.8 1.8-2 3.5-2.4-1.2-2 .9L14 21h-4l-.6-2.3-2-.9L5 19l-2-3.5 1.8-1.8v-3.4L3 8.5 5 5l2.4 1.2 2-.9ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
  layout: 'M3 4h18v16H3ZM3 10h18M9 10v10',
  left: 'M15 6l-6 6 6 6',
  right: 'M9 6l6 6-6 6',
  close: 'M6 6l12 12M18 6 6 18',
  panel: 'M4 4h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1V5q0-1 1-1ZM15 4v16',
  menu: 'M3 6h18M3 12h18M3 18h18',
  layers: 'M2 8 12 3l10 5-10 5ZM2 12l10 5 10-5M2 16l10 5 10-5',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  check: 'M5 12l5 5L20 7',
  down: 'M6 9l6 6 6-6',
};
export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function Logo() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
      <rect width="36" height="36" rx="11" fill="var(--primary)" />
      <path
        d="M8 14h20M13 7v5m10-5v5M10 10h16q2 0 2 2v14q0 2-2 2H10q-2 0-2-2V12q0-2 2-2Z"
        stroke="var(--white)"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M16 17a4.4 4.4 0 0 0 6 6 4.5 4.5 0 1 1-6-6" fill="var(--white)" />
    </svg>
  );
}
