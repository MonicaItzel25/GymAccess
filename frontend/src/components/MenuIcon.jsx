// components/MenuIcon.jsx
// Iconos de línea del menú lateral. Heredan el color del texto y son
// decorativos: el nombre de cada opción lo da su texto.

const USER = 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM5 20a7 7 0 0 1 14 0';

const PATHS = {
  home: 'M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10',
  chart: 'M4 20h16M7 20v-7M12 20V5M17 20v-10',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2ZM10 21h4',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3ZM9 12l2 2 4-4',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 20a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M18 14a7 7 0 0 1 4 6',
  user: USER,
  userCheck: 'M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 20a7 7 0 0 1 13-3M15 14l2 2 4-4',
  dumbbell: 'M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12',
  link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
  idCard: 'M3 5h18v14H3ZM9 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM6 16a3 3 0 0 1 6 0M15 10h3M15 14h3',
  tag: 'M3 12V3h9l9 9-9 9-9-9ZM7.5 7.5h.01',
  card: 'M3 6h18v12H3ZM3 10h18M7 15h4',
  cash: 'M3 6h18v12H3ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 12h.01M18 12h.01',
  scan: 'M3 8V4h4M17 4h4v4M21 16v4h-4M7 20H3v-4M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM8 17a4 4 0 0 1 8 0',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  door: 'M14 4h5v16h-5M4 12h11M11 8l4 4-4 4',
  camera: 'M4 8h4l2-3h4l2 3h4v11H4ZM12 16.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  clipboard: 'M9 4h6v3H9ZM9 5H5v16h14V5h-4M9 12h6M9 16h4',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 12h.01',
  trend: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  file: 'M6 3h9l4 4v14H6ZM14 3v5h5M9 12h7M9 16h7',
};

export default function MenuIcon({ name }) {
  return (
    <svg
      className="menu-icono"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
