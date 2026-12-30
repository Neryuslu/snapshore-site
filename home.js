// The home page's script: the shutter button, hopping people, the clips, and what moves while you scroll.
{
const $ = id => document.getElementById(id), all = q => [...document.querySelectorAll(q)], calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const again = (e, c = 'on') => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };

const lang = document.documentElement.lang;
// the shutter button on the beach
const print = $('print'), people = [...$('group').querySelectorAll('.cast,.pet')]; let n = 0;
$('press').addEventListener('click', () => {
  print.hidden = false; print.querySelectorAll('img').forEach((m, i) => m.hidden = i !== n); print.querySelector('figcaption').textContent = SAY[lang][n];
  if (n === 2 && !calm) people.forEach((e, i) => setTimeout(() => again(e, 'hop'), 200 + i * 45));
  n = (n + 1) % 3; if (!calm) again($('flash')); again(print);
});
// tap anyone and they hop
for (const e of [...people, ...$('meadow').children]) { e.addEventListener('click', () => again(e, 'hop')); e.addEventListener('animationend', () => e.classList.remove('hop')); }

// clips with words in them are there in all four languages
for (const v of all('video[data-words]')) for (const k of ['src', 'poster']) v.setAttribute(k, v.getAttribute(k).replace('-en.', '-' + lang + '.'));
// clips only run while you can see them
const watch = new IntersectionObserver(L => { for (const { target: v, isIntersecting: on } of L) if (calm) v.controls = !v.closest('.row'); else if (on) v.play().catch(() => {}); else v.pause(); }, { rootMargin: '80px' });
all('video').forEach(v => watch.observe(v));

// things that move as you scroll; the page itself scrolls as usual
const rows = all('.row'), sides = all('[data-from]'), room = document.querySelector('.room'), fan = [...$('fan').children], walker = $('walker');
let W = 0, H = 0, wait = false, last = scrollY, side = 1, steps = 0;
const mix = (a, b, k) => a + (b - a) * k, part = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
function frame() {
  wait = false; const y = scrollY, max = Math.max(1, document.documentElement.scrollHeight - H);
  if (!calm) {
    const off = rows[0].parentNode.getBoundingClientRect(), k = part(-off.top, -H, off.height);
    rows.forEach(r => { const a = W * .08, b = W * .92 - r.scrollWidth, t = r.dataset.dir > 0 ? k : 1 - k; r.style.transform = `translateX(${mix(a, b, t)}px)`; });
    sides.forEach(e => { if (W <= 760 && e.matches('.two,.pair')) return void (e.style.transform = ''); /* swiped with a finger there */ const r = e.parentNode.classList.contains('step') ? e.parentNode.getBoundingClientRect() : e.getBoundingClientRect(), q = part(r.top, H * .45, H), d = +e.dataset.from; e.style.transform = `translateX(${d * q * Math.min(W * .16, 200)}px) rotate(${d * q * 5}deg)`; });
    const h = room.parentNode.getBoundingClientRect(); room.style.transform = `translateX(${mix(90, -90, part(-h.top, -H, h.height))}px)`;
    const f = fan[0].parentNode.getBoundingClientRect(), o = part(f.top, H * .4, H * 1.05); fan.forEach((e, i) => { const c = W > 760 ? i - 1.5 : i % 2 - .5; e.style.transform = `translate(${-c * o * 62}%,${Math.abs(c) * o * 26}px) rotate(${mix([-1.8, 1.6, -1.4, 1.5][i], c * 9, o)}deg)`; });
  }
  const d = y - last; if (Math.abs(d) > 1) { side = d > 0 ? 1 : -1; steps += Math.abs(d); last = y; }
  walker.style.opacity = y > H * .9 && y < max - H * .9 ? 1 : 0; walker.style.setProperty('--f', Math.floor(steps / 40) % 4);
  walker.style.transform = `translateX(${(W - walker.offsetWidth) * y / max}px) scaleX(${side})`;
}
const ask = () => { if (!wait) { wait = true; requestAnimationFrame(frame); } }, size = () => { W = document.documentElement.clientWidth; H = innerHeight; ask(); };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', size); size();
}
