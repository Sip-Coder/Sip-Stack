import { distance, poses } from './poses.js';

// Two small dead zones protect the decision boundary. The new still must
// beat the last candidate by a margin and the previous fade must settle.
const margin = .06;
const dwell = 285;

export function createPortrait(frame, label, reduced, onError) {
  const neutral = frame.querySelector('img');
  const titles = Object.keys(poses);
  const cache = new Map([['neutral', neutral]]);
  let current = 'neutral', target = current, shown = -Infinity, timer;
  frame.dataset.pose = current;

  function load(name) {
    if (!cache.has(name)) {
      const img = new Image();
      img.alt = name[0].toUpperCase() + name.slice(1);
      img.src = 'poses/' + name + '.webp';
      cache.set(name, img);
    }
    return cache.get(name);
  }

  async function swap(name) {
    const next = load(name);
    try { await next.decode(); }
    catch (error) { return onError(error); }
    if (name !== target || current === name) return;
    const wait = dwell - (performance.now() - shown);
    if (wait > 0) {
      timer = setTimeout(() => swap(name), wait);
      return;
    }
    const previous = cache.get(current);
    frame.append(next);
    shown = performance.now();
    current = frame.dataset.pose = name;
    label.textContent = next.alt;
    if (reduced.matches) previous.remove();
    else {
      // Keep the opaque backing image until the incoming one is fully visible.
      next.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease-in-out' })
        .finished.then(() => { if (current === name) frame.replaceChildren(next); });
    }
  }

  function align(pose) {
    const zoom = reduced.matches ? 1 : pose.zoom;
    frame.style.transform = zoom !== 1 ? 'scale(' + zoom + ')' : '';
  }

  return {
    frame: align,
    ready: neutral.decode(),
    preload: () => titles.forEach(load),
    follow(pose) {
      align(pose);
      let nearest = target;
      let best = distance(pose, target) - margin;
      for (const name of titles) {
        const score = distance(pose, name);
        if (score < best) { nearest = name; best = score; }
      }
      if (nearest === target) return;
      clearTimeout(timer);
      target = nearest;
      if (current !== target) swap(target);
    },
  };
}
