import { h } from './dom';

const strokes = {
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  building: 'M2 21h20M5 21V3h11v18m0-13h4v13M8 7h1m3 0h1m-5 4h1m3 0h1m-5 4h1m3 0h1m-3 6v-3h1v3',
  tasks: 'M9 5H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-4M9 3h6v4H9z M8 14l3 3 5-6',
  pulse: 'M2 12h5l3-9 5 18 3-9h4',
  team: 'M16 20v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M13 7.5a3.5 3.5 0 1 0-7 0 3.5 3.5 0 0 0 7 0M17 5a3 3 0 0 1 0 6m1 4q3 1 3 5',
  plus: 'M5 12h14M12 5v14',
  check: 'M4 12l5 5L20 6',
  close: 'M6 6l12 12M6 18L18 6',
  up: 'M5 19 18 6M7 6h11v11',
  right: 'M4 12h16m-6-6 6 6-6 6',
  chat: 'M21 11.5a9 9 0 0 1-9 9 10 10 0 0 1-4-.9L3 21l1.3-5A9 9 0 1 1 21 11.5ZM8 10h8m-8 4h5',
  send: 'M21 3 3 10l8 3 3 8zM11 13 21 3',
  gear: 'M10 2h4l.7 2.5 2 .9 2.5-1.1 2 3.5-2 1.9.3 2.3-.3 2.3 2 1.9-2 3.5-2.5-1.1-2 .9L14 22h-4l-.7-2.5-2-.9-2.5 1.1-2-3.5 2-1.9L4.5 12l.3-2.3-2-1.9 2-3.5 2.5 1.1 2-.9zM15.3 12a3.3 3.3 0 1 0-6.6 0 3.3 3.3 0 0 0 6.6 0',
  bell: 'M18 9a6 6 0 1 0-12 0c0 5-2 6-3 8h18c-1-2-3-3-3-8M10 20q2 2.5 4 0',
  terminal: 'M3 4h18v16H3zM7 9l3 3-3 3m6 0h4',
  search: 'M17 10a7 7 0 1 0-14 0 7 7 0 0 0 14 0m-2 5 6 6',
  folder: 'M3 6q0-1 1-1h5l2 2h9q1 0 1 1v11H3z',
  calendar: 'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 14h1m3 0h1m3 0h.1M8 17h1m3 0h1',
  clock: 'M21 12a9 9 0 1 0-18 0 9 9 0 0 0 18 0M12 7v5l3 2',
  code: 'M7 7l-5 5 5 5m10-10 5 5-5 5m-4-13-3 16',
  edit: 'M4 16 16 4l4 4L8 20l-5 1zM13 7l4 4',
  star: 'M11 3q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9M19 2v5m-2.5-2.5h5',
  filter: 'M3 7h5m4 0h9M3 17h10m4 0h4M12 7a2 2 0 1 0-4 0 2 2 0 0 0 4 0m5 10a2 2 0 1 0-4 0 2 2 0 0 0 4 0',
  danger: 'M12 3 1.8 20h20.4zM12 9v5m0 3v.2',
  back: 'M20 12H4m6-6-6 6 6 6',
  bin: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
};
export type SymbolName = keyof typeof strokes;

export function glyph(name: SymbolName): HTMLElement {
  const span = h('span', { class: 'ip-icon', attrs: { 'aria-hidden': 'true' } });
  span.innerHTML = `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${strokes[name]}"/></svg>`;
  return span;
}

export function action(name: SymbolName, text: string, run: (button: HTMLButtonElement) => void, style = '') {
  const compact = style.includes('ip-square');
  const button = h('button', { type: 'button', class: 'ip-button ' + style,
    title: compact ? text : undefined, attrs: { 'aria-label': text } }, glyph(name), !compact && h('span', { text }));
  button.addEventListener('click', () => run(button));
  return button;
}

export function flower() {
  const el = h('span', { class: 'ip-flower', attrs: { 'aria-hidden': 'true' } });
  el.innerHTML = '<svg viewBox="0 0 32 32" shape-rendering="crispEdges"><path fill="#412c21" d="M12 1h8v2h2v5h6v2h2v2h1v6h-2v2h-5v2h2v6h-3v2h-6v-2h-2v-2h-1v2h-2v2H6v-2H4v-6h2v-2H2v-2H1v-7h2V9h2V8h5V3h2z"/><path fill="#ffa114" d="M12 3h8v8h2v-1h6v2h1v5h-2v1h-6v3h2v2h1v4h-3v1h-4v-4h-4v2h-2v2H7v-2H6v-4h2v-2h2v-2H4v-2H3v-5h3v-1h4v1h2z"/><path fill="#ffda35" d="M12 3h7v7h-2v3h-4v-3h-1zM4 11h5v1h4v5H7v-2H4zM20 12h2v-2h5v5h-4v2h-4zM9 20h5v3h-3v2H7v-3h2zM17 18h3v3h2v4h-4v-2h-1z"/><path fill="#6a3520" d="M13 12h6v2h2v4h-2v2h-6v-2h-2v-4h2z"/><path fill="#ff8624" d="M14 14h4v3h-4z"/></svg>';
  return el;
}
