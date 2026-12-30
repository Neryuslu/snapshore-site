// The home page's script: the shutter button, hopping people, the clips, and what moves while you scroll.
{
const $ = id => document.getElementById(id), all = q => [...document.querySelectorAll(q)], calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const again = (e, c = 'on') => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };

// the shutter button on the beach
const print = $('print'), people = [...$('group').querySelectorAll('.cast,.pet')]; let n = 0;
$('press').addEventListener('click', () => {
  print.hidden = false; print.querySelectorAll('img').forEach((m, i) => m.hidden = i !== n); print.querySelector('figcaption').textContent = SAY[n];
  if (n === 2 && !calm) people.forEach((e, i) => setTimeout(() => again(e, 'hop'), 200 + i * 45));
  n = (n + 1) % 3; if (!calm) again($('flash')); again(print);
});
// tap anyone and they hop
for (const e of [...people, ...$('meadow').children]) { e.addEventListener('click', () => again(e, 'hop')); e.addEventListener('animationend', () => e.classList.remove('hop')); }

// clips only run while you can see them, and so do the little animations of each part of the page
const watch = new IntersectionObserver(L => { for (const { target: v, isIntersecting: on } of L) if (calm) v.controls = !v.closest('.row'); else if (on) v.play().catch(() => {}); else v.pause(); }, { rootMargin: '120px' });
all('video').forEach(v => watch.observe(v));
const near = new IntersectionObserver(L => { for (const { target: e, isIntersecting: on } of L) e.classList.toggle('away', !on); }, { rootMargin: '120px' });
all('main>section').forEach(e => near.observe(e));

// Things that move as you scroll; the page itself scrolls as usual. Everything is measured once, not while scrolling,
// and each thing glides to its place (ease), so a late scroll event on a phone doesn't show as a jump.
const rows = all('.row'), sides = all('[data-from]'), room = document.querySelector('.room'), fan = [...$('fan').children], walker = $('walker');
const mix = (a, b, k) => a + (b - a) * k, part = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
let W = 0, H = 0, last = scrollY, side = 1, steps = 0, running = false, then = 0, things = [];
const top = e => { let y = 0; for (; e; e = e.offsetParent) y += e.offsetTop; return y; }; // transforms don't count
function measure() {
  const w = document.documentElement.clientWidth; if (w !== W || Math.abs(innerHeight - H) > 160) { W = w; H = innerHeight; } // the height changes when the phone's address bar hides: ignore that
  const old = new Map(things.map(x => [x.e, x.k])), add = (e, box, at, draw) => things.push({ e, y: top(box), h: box.offsetHeight, fresh: true, at, draw, k: old.get(e) }); things = [];
  if (!calm) {
    rows.forEach(e => { const a = W * .08, b = W * .92 - e.scrollWidth, d = e.dataset.dir > 0; add(e, e.parentNode, (y, h) => part(-y, -H, h), k => `translate3d(${mix(a, b, d ? k : 1 - k)}px,0,0)`); });
    sides.forEach(e => { if (W <= 760 && e.matches('.two,.pair')) { e.style.transform = ''; return; } // swiped with a finger there
      const d = +e.dataset.from * Math.min(W * .16, 200), g = e.dataset.from * 5; add(e, e.parentNode.classList.contains('step') ? e.parentNode : e, y => part(y, H * .45, H), k => k ? `translate3d(${d * k}px,0,0) rotate(${g * k}deg)` : 'translate3d(0,0,0)'); });
    add(room, room.parentNode, (y, h) => part(-y, -H, h), k => `translate3d(${mix(90, -90, k)}px,0,0)`);
    fan.forEach((e, i) => { const c = W > 760 ? i - 1.5 : i % 2 - .5, g = [-1.8, 1.6, -1.4, 1.5][i]; add(e, e.parentNode, y => part(y, H * .4, H * 1.05), k => `translate3d(${-c * k * 62}%,${Math.abs(c) * k * 26}px,0) rotate(${mix(g, c * 9, k)}deg)`); });
  }
  ask();
}
function frame(now) {
  const y = scrollY, ease = 1 - Math.exp(-Math.min(50, now - then) / 70); let busy = false; then = now;
  for (const x of things) {
    const to = x.at(x.y - y, x.h), seen = x.y - y < H * 1.3 && x.y + x.h - y > -H * .3;
    if (x.k === undefined || !seen) { if (x.k === to && !x.fresh) continue; x.k = to; } else { if (x.k === to && !x.fresh) continue; x.k += (to - x.k) * ease; if (Math.abs(to - x.k) < .0004) x.k = to; else busy = true; }
    x.fresh = false; x.e.style.transform = x.draw(x.k);
  }
  if (W > 760) {
    const max = Math.max(1, document.documentElement.scrollHeight - H), d = y - last; if (Math.abs(d) > 1) { side = d > 0 ? 1 : -1; steps += Math.abs(d); last = y; }
    walker.style.opacity = y > H * .9 && y < max - H * .9 ? 1 : 0; walker.style.setProperty('--f', Math.floor(steps / 40) % 4);
    walker.style.transform = `translateX(${(W - walker.offsetWidth) * y / max}px) scaleX(${side})`;
  }
  if (busy) requestAnimationFrame(frame); else running = false;
}
const ask = () => { if (!running) { running = true; then = performance.now() - 16; requestAnimationFrame(frame); } };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', measure); new ResizeObserver(measure).observe(document.querySelector('main')); measure();
}
