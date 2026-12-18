// Concept page entrance (anime.js 4.5.0). Works on any concept layout: animates the first h1 word by word,
// then the text and buttons beside it, then the hero pictures. Runs once; reduced motion = no movement.
import { createTimeline, splitText, stagger } from './vendor/anime.esm.min.js';

const root = document.documentElement;
window.__xdMotion = true;
try {
  const h1 = document.querySelector('h1');
  if (!h1 || matchMedia('(prefers-reduced-motion: reduce)').matches) throw 0;
  const box = h1.parentElement;
  const near = [...box.children].filter((el) => el !== h1 && !el.matches('script,style')).slice(0, 4);
  const hero = h1.closest('section, header, .hero') || box.parentElement;
  const pics = [...hero.querySelectorAll('img, picture, figure, [class*="photo"], [class*="ph"], [class*="badge-big"], .art, .visual')]
    .filter((el) => !box.contains(el) && el.getBoundingClientRect().width > 60).slice(0, 5);
  const { words } = splitText(h1, { words: true });
  root.classList.remove('motion');
  const tl = createTimeline({ defaults: { ease: 'out(3)', duration: 380 } })
    .add(words, { opacity: [0, 1], y: [20, 0], delay: stagger(45) });
  if (near.length) tl.add(near, { opacity: [0, 1], y: [12, 0], delay: stagger(70) }, '-=220');
  if (pics.length) tl.add(pics, { opacity: [0, 1], scale: [0.94, 1], delay: stagger(90), duration: 420, ease: 'out(4)' }, '-=420');
} catch (e) {
  root.classList.remove('motion');
}
