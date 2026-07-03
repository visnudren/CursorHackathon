// Inline SVG icon set (stroke-based, 1.8px, rounded) so the app has zero
// external icon-font dependency and every icon inherits `currentColor`.

// Icons default to a 1em box so they inherit a sane size from their
// container's font-size wherever a component doesn't explicitly size them.
const wrap = (paths, viewBox = "0 0 24 24") =>
  `<svg viewBox="${viewBox}" width="1em" height="1em" fill="none" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`;

export const icons = {
  today: wrap(`<path d="M12 3l2.6 5.9L21 9.6l-4.7 4.2L17.6 21 12 17.6 6.4 21l1.3-7.2L3 9.6l6.4-.7L12 3Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>`),
  tasks: wrap(`<path d="M9 6h11M9 12h11M9 18h11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`),
  timetable: wrap(`<rect x="3.5" y="4.5" width="17" height="16" rx="3.5" stroke="currentColor" stroke-width="1.7"/><path d="M3.5 9.5h17M8 3v3M16 3v3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`),
  focus: wrap(`<circle cx="12" cy="12" r="8.3" stroke="currentColor" stroke-width="1.7"/><path d="M12 8v4l2.6 2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`),
  squad: wrap(`<circle cx="8.5" cy="8" r="3" stroke="currentColor" stroke-width="1.7"/><circle cx="16.2" cy="9.2" r="2.4" stroke="currentColor" stroke-width="1.7"/><path d="M3 19c.6-3.3 2.8-5 5.5-5s4.9 1.7 5.5 5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M14.8 14.6c2.2.3 3.7 1.8 4.2 4.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`),
  resources: wrap(`<path d="M5 4.8C5 4 5.6 3.5 6.4 3.6l10 1.2c.7.1 1.2.7 1.2 1.4v12.5c0 .8-.7 1.4-1.5 1.3l-9.9-1.2A1.4 1.4 0 0 1 5 17.4V4.8Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M8.3 8.2l5 .6M8.3 11.6l5 .6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`),
  settings: wrap(`<circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.7"/><path d="M19.4 13.5a1.7 1.7 0 0 0 .35 1.9l.06.06a2.1 2.1 0 1 1-3 3l-.07-.07a1.7 1.7 0 0 0-1.9-.34 1.7 1.7 0 0 0-1 1.55V20a2.1 2.1 0 1 1-4.2 0v-.1a1.7 1.7 0 0 0-1.1-1.55 1.7 1.7 0 0 0-1.9.34l-.07.07a2.1 2.1 0 1 1-3-3l.07-.07a1.7 1.7 0 0 0 .34-1.9 1.7 1.7 0 0 0-1.55-1H3a2.1 2.1 0 1 1 0-4.2h.1a1.7 1.7 0 0 0 1.55-1.1 1.7 1.7 0 0 0-.34-1.9l-.07-.07a2.1 2.1 0 1 1 3-3l.07.07a1.7 1.7 0 0 0 1.9.34h.08a1.7 1.7 0 0 0 1-1.55V3a2.1 2.1 0 1 1 4.2 0v.1a1.7 1.7 0 0 0 1 1.55h.08a1.7 1.7 0 0 0 1.9-.34l.07-.07a2.1 2.1 0 1 1 3 3l-.07.07a1.7 1.7 0 0 0-.34 1.9v.08a1.7 1.7 0 0 0 1.55 1H21a2.1 2.1 0 1 1 0 4.2h-.1a1.7 1.7 0 0 0-1.5 1.02Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`),
  plus: wrap(`<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>`),
  close: wrap(`<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`),
  check: wrap(`<path d="M5 13l4 4L19 7" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>`),
  trash: wrap(`<path d="M4 7h16M9.5 7V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v2M6.5 7l.7 12a2 2 0 0 0 2 1.9h5.6a2 2 0 0 0 2-1.9l.7-12" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`),
  dots: wrap(`<circle cx="12" cy="5" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="19" r="1.6" fill="currentColor"/>`),
  chevronRight: wrap(`<path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`),
  edit: wrap(`<path d="M4 20l4.2-.7L19 8.6a1.9 1.9 0 0 0 0-2.7l-.9-.9a1.9 1.9 0 0 0-2.7 0L4.7 15.8 4 20Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`),
  link: wrap(`<path d="M10 14.3a3.8 3.8 0 0 0 5.5.2l3-3a3.8 3.8 0 1 0-5.4-5.4l-1.6 1.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M14 9.7a3.8 3.8 0 0 0-5.5-.2l-3 3a3.8 3.8 0 1 0 5.4 5.4l1.5-1.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`),
  externalLink: wrap(`<path d="M9.5 14.5L20 4M20 4h-6M20 4v6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 13v5.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`),
  flame: wrap(`<path d="M12 21c4 0 6.5-2.6 6.5-6.1 0-3-1.9-4.9-3-7 0 2-1 3-2 3 .3-2.6-.6-5.2-2.6-6.9-.4 2.3-1.4 3.8-3 5.4C6 11 5.5 12.7 5.5 14.9 5.5 18.4 8 21 12 21Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`),
  calendarPlus: wrap(`<rect x="3.5" y="4.5" width="17" height="16" rx="3.5" stroke="currentColor" stroke-width="1.7"/><path d="M3.5 9.5h17M8 3v3M16 3v3M12 13v5M9.5 15.5h5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`),
  clock: wrap(`<circle cx="12" cy="12" r="8.3" stroke="currentColor" stroke-width="1.7"/><path d="M12 8v4l2.6 2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`),
  book: wrap(`<path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v15.5H7.5A2.5 2.5 0 0 0 5 21V5.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M5 18.5A2.5 2.5 0 0 1 7.5 16H19" stroke="currentColor" stroke-width="1.7"/>`),
  users: wrap(`<circle cx="8.5" cy="8" r="3" stroke="currentColor" stroke-width="1.7"/><circle cx="16.2" cy="9.2" r="2.4" stroke="currentColor" stroke-width="1.7"/><path d="M3 19c.6-3.3 2.8-5 5.5-5s4.9 1.7 5.5 5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M14.8 14.6c2.2.3 3.7 1.8 4.2 4.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`),
  empty: wrap(`<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.4" stroke-dasharray="3 3"/><path d="M9 13.5s1.2 1.5 3 1.5 3-1.5 3-1.5M9 9.5h.01M15 9.5h.01" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`),
  sparkle: wrap(`<path d="M12 3l1.6 5 5 1.6-5 1.6-1.6 5-1.6-5-5-1.6 5-1.6 1.6-5Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>`),
  search: wrap(`<circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" stroke-width="1.8"/><path d="M20 20l-4.3-4.3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`),
  play: wrap(`<path d="M7 5.5v13l11-6.5-11-6.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" fill="currentColor"/>`),
  pause: wrap(`<rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/>`),
  reset: wrap(`<path d="M4 12a8 8 0 1 1 2.6 5.9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M4 17v-4h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`),
  download: wrap(`<path d="M12 3v12m0 0l-4-4m4 4l4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.5 17.5V19a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-1.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`),
  upload: wrap(`<path d="M12 15V3m0 0l-4 4m4-4l4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.5 17.5V19a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-1.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`),
  location: wrap(`<path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="9.5" r="2.3" stroke="currentColor" stroke-width="1.6"/>`),
  arrowLeft: wrap(`<path d="M19 12H5M5 12l6-6M5 12l6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`),
  arrowRight: wrap(`<path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`),
};
