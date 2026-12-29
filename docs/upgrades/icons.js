// Keep the controls usable offline, including when embedded in Sip-Stack.
const paths = {
  grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  note:'M6 3h13a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm2 0v18m3-13h6m-6 4h4',
  prev:'m15 6-6 6 6 6', next:'m9 6 6 6-6 6', minus:'M5 12h14',plus:'M5 12h14M12 5v14',
  close:'M5 5l14 14M19 5 5 19', search:'M17 17l4 4M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Z',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v5m0-9v.5',
  body:'M8 8h8M12 8v6m-7-4 7-2 7 2m-3 11-4-7-4 7M14 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  face:'M18 9c0 4-2.5 7-6 7s-6-3-6-7 2.5-6 6-6 6 2 6 6Zm3 12c-1-3-4-3-5-3m-8 0c-1 0-4 0-5 3',
  orbit:'M3 13c1 5 17 5 19 0 1-3-6-5-10-5M4 9l-2 4 4 1 M11 2c-5 2-4 17 1 20 4 1 5-9 4-13',
  hand:'M7 12V6a1.5 1.5 0 0 1 3 0v5-7.5a1.5 1.5 0 0 1 3 0V11 5a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-12 5L2.5 14a1.6 1.6 0 0 1 2.4-2L7 14Z',
  reset:'M3 4v6h6M3 10A9 9 0 1 1 5 18',
  fit:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  expand:'M14 4h6v6M4 14v6h6M20 4l-6 6M4 20l6-6',
  collapse:'M20 10h-6V4M4 14h6v6M20 4l-6 6M4 20l6-6',
  split:'M3 4h18v16H3zM12 4v16',
  export:'M12 3v13m-6-6 6 6 6-6M4 16v5h16v-5',
  play:'M7 4v16l13-8Z',pause:'M6 5h3v14H6zM15 5h3v14h-3z',
  step:'M5 5v14l11-7Z M19 5v14'
};
export function icon(node, name) {
  if (node.firstElementChild?.localName === 'svg') {
    if (name === node.dataset.icon) return;
    node.firstElementChild.remove();
  }
  node.dataset.icon = name;
  node.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="${['play','pause'].includes(name)?'currentColor':'none'}"><path d="${paths[name]}"/></svg>`);
}
