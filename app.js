import { card, METRICS, duel, HEART, n, price } from './kit.js'; import { norm } from './norm.js';
const $ = id => document.getElementById(id), $$ = (q, r = document) => [...r.querySelectorAll(q)], root = document.body.dataset.root;
const D = $('data') ? JSON.parse($('data').textContent) : {}, all = D.all ?? {}, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = 'cubic-bezier(.2,.9,.25,1)', move = (el, frames, ms = 380, more = {}) => el.animate(frames, { duration: calm ? 1 : ms, easing: EASE, ...more });
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// ---------- اللي عاجبني (على جهاز العميل بس) ----------
const KEY = 'batal3-likes'; let likes = []; try { const v = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(v)) likes = v.filter(x => typeof x === 'string'); } catch {}
let tt; const toast = t => { const e = $('toast'); e.textContent = t; e.hidden = false; move(e, [{ opacity: 0, translate: '0 20px' }, { opacity: 1, translate: '0 0' }], 250); clearTimeout(tt); tt = setTimeout(() => e.hidden = true, 2200); };
const paint = () => { $('hearts').textContent = likes.length; document.querySelector('.mine').setAttribute('aria-label', `اللي عاجبني: ${likes.length}`); $$('.love').forEach(b => b.setAttribute('aria-pressed', likes.includes(b.dataset.id ?? b.closest('li').dataset.id))); };
const like = (id, on = !likes.includes(id)) => { likes = likes.filter(x => x !== id); if (on) likes.push(id); try { localStorage.setItem(KEY, JSON.stringify(likes)); } catch {} paint(); if (on) move(document.querySelector('.mine'), [{ scale: 1 }, { scale: 1.25 }, { scale: 1 }], 350); };
document.addEventListener('click', e => { const b = e.target.closest('.love'); if (!b) return; const id = b.dataset.id ?? b.closest('li').dataset.id; like(id); toast(likes.includes(id) ? 'اتحط في اللي عاجبينك' : 'اتشال من اللي عاجبينك'); });

// ---------- الزرار اللي بيتزحلق بين الاختيارات ----------
const slide = box => { const on = box.querySelector('[aria-pressed=true]'); let p = box.querySelector('.pill'); if (!on) return; if (!p) { p = document.createElement('i'); p.className = 'pill still'; box.prepend(p); }
  p.style.cssText = `width:${on.offsetWidth}px;height:${on.offsetHeight}px;translate:${on.offsetLeft}px ${on.offsetTop}px;--c:${on.style.getPropertyValue('--c') || 'inherit'}`; p.offsetWidth; p.classList.remove('still');
  if (box.scrollWidth > box.clientWidth) box.scrollBy({ left: on.getBoundingClientRect().left + on.offsetWidth / 2 - box.getBoundingClientRect().left - box.clientWidth / 2, behavior: calm ? 'auto' : 'smooth' }); };
const press = (box, b) => { $$('button', box).forEach(x => x.setAttribute('aria-pressed', x === b)); slide(box); };
const slides = ['mains', 'subs', 'want', 'keys']; addEventListener('resize', () => slides.forEach(i => $(i) && slide($(i)))); document.fonts?.ready.then(() => slides.forEach(i => $(i) && slide($(i))));

// ---------- الكوتشينة ----------
if ($('deck')) {
  const deck = $('deck'), ids = D.deck; let i = 0, picks = likes.filter(x => all[x]).slice(-2), busy = false, last;
  const top = () => deck.lastElementChild, now = () => ids[i % ids.length];
  const slots = () => { [0, 1].forEach(k => { const s = all[picks[k]], e = $('p' + k); e.innerHTML = s ? `<img src="photos/h/${s.img}.webp" alt=""><span>${esc(s.ar)}</span>` : ['الأول', 'التاني'][k]; e.href = s ? s.u : '#deck'; e.classList.toggle('full', !!s); });
    const ok = picks.length === 2; $('fight').setAttribute('aria-disabled', !ok); $('fight').href = ok ? `vs/?a=${picks[0]}&b=${picks[1]}` : 'vs/'; };
  const show = () => { const s = all[now()]; $('info').href = s.u; [...deck.children].forEach(c => c.setAttribute('aria-hidden', c !== top())); $('back').hidden = !last; busy = false; return s; };
  const next = () => { top().remove(); i++; deck.insertAdjacentHTML('afterbegin', card(all[ids[(i + 2) % ids.length]], '')); const s = show(); $('said').textContent = `${s.ar}، ${s.price ? `${n(s.price)} جنيه` : 'اسأل عن السعر'}`; };
  $('back').onclick = () => { if (busy || !last) return; const { id, was, yes } = last; if (yes && !was) like(id, false); picks = last.picks.filter(x => likes.includes(x)); last = null; i--; deck.firstElementChild.remove(); deck.insertAdjacentHTML('beforeend', card(all[id], '')); slots(); show(); move(top(), [{ transform: `translateX(${yes ? 70 : -70}%) rotate(${yes ? 14 : -14}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], 420); deck.focus({ preventScroll: true }); };
  const go = async (yes, x = 0, y = 0) => { if (busy) return; busy = true; const c = top(), id = now(); last = { id, yes, was: likes.includes(id), picks }; const from = { transform: `translate(${x}px,${y}px) rotate(${x / 18}deg)`, opacity: 1 }; c.style.setProperty(yes ? '--yes' : '--no', 1);
    if (yes) { like(id, true); if (!picks.includes(id)) picks = [...picks, id].slice(-2); const s = $('p' + picks.indexOf(id)).getBoundingClientRect(), b = deck.getBoundingClientRect(), far = Math.abs(s.top - b.top) > innerHeight;
      await move(c, [from, { transform: `translate(${Math.max(x, 60) + 60}px,${y - 20}px) rotate(9deg)`, opacity: 1, offset: .4 }, { transform: far ? 'translate(120vw,0) rotate(20deg)' : `translate(${s.left + s.width / 2 - b.left - b.width / 2}px,${s.top + s.height / 2 - b.top - b.height / 2}px) scale(.12)`, opacity: .2 }], 520).finished; slots(); move($('p' + picks.indexOf(id)), [{ scale: .8 }, { scale: 1.08 }, { scale: 1 }], 300);
      if (picks.length === 2) move($('fight'), [{ scale: 1 }, { scale: 1.1 }, { scale: 1 }], 420);
    } else await move(c, [from, { transform: `translate(-${innerWidth * .9}px,${y}px) rotate(-22deg)`, opacity: 1 }], 380).finished;
    next(); };
  let d = null;
  deck.addEventListener('pointerdown', e => { if (busy || e.button || d) return; d = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId, dx: 0 }; top().getAnimations().forEach(a => a.cancel()); });
  addEventListener('pointermove', e => { if (!d || e.pointerId !== d.id) return; d.dx = e.clientX - d.x; d.dy = (e.clientY - d.y) * .3; if (Math.abs(d.dx) > 6 && !d.on) { d.on = true; deck.setPointerCapture(d.id); } if (!d.on) return; const c = top(); c.style.transform = `translate(${d.dx}px,${d.dy}px) rotate(${d.dx / 18}deg)`; c.style.setProperty('--yes', Math.min(1, Math.max(0, d.dx / 90))); c.style.setProperty('--no', Math.min(1, Math.max(0, -d.dx / 90))); });
  const end = e => { if (!d || e.pointerId !== d.id) return; const { dx, dy, on, t } = d, c = top(); d = null; if (e.type === 'pointercancel' || (on && Math.abs(dx) < 90 && !(Math.abs(dx) > 30 && Math.abs(dx) / (e.timeStamp - t) > .5))) { if (on) move(c, [{ transform: c.style.transform }, { transform: 'none' }], 420, { easing: 'cubic-bezier(.3,1.5,.5,1)' }); c.style.cssText = `--c:${all[now()].color}`; return; }
    if (on) go(dx > 0, dx, dy); else if (e.target.closest('.card')) location.href = all[now()].u; };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  deck.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(e.key === 'ArrowRight'); } });
  $('yes').onclick = () => go(true); $('no').onclick = () => go(false);
  $('fight').addEventListener('click', e => { if (picks.length < 2) { e.preventDefault(); toast(picks.length ? 'فاضل واحد كمان يعجبك' : 'اسحب يمين على اتنين الأول'); } });
  $$('.slot').forEach(s => s.addEventListener('click', e => { if (!s.classList.contains('full')) { e.preventDefault(); deck.focus(); } }));
  slots(); show(); if (!likes.length) setTimeout(() => d || busy || move(top(), [{ transform: 'none' }, { transform: 'translateX(46px) rotate(4deg)' }, { transform: 'translateX(-46px) rotate(-4deg)' }, { transform: 'none' }], 1300, { easing: 'ease-in-out' }), 900);
}

// ---------- الأقسام ----------
if ($('tiles')) {
  const { mains, subs } = D.groups, box = $('tiles'), li = $$('li', box), q = $('q'); let m = D.main ?? 'petrol', u = '', open = false;
  const hash = /^#(\w+)-(\w+)$/.exec(location.hash); if (hash && subs[hash[1]]?.some(x => x.id === hash[2])) [, m, u] = hash;
  const draw = dir => { const words = norm(q.value).split(' ').filter(Boolean), hit = li.filter(x => words.length ? words.every(w => norm(x.dataset.q).includes(w)) : (!m || x.dataset.m === m) && (!u || x.dataset.s === u)), show = new Set(open ? hit : hit.slice(0, 8));
    // اللي باقي في القايمة بيتحرك لمكانه الجديد، والجديد بيدخل من ناحية القسم اللي دوست عليه
    const was = new Map(li.filter(x => !x.hidden).map(x => [x, x.getBoundingClientRect()])); li.forEach(x => x.hidden = !show.has(x));
    if (dir !== undefined) { let k = 0; const boxes = [...show].map(x => [x, x.getBoundingClientRect()]); for (const [x, b] of boxes) { const a = was.get(x); if (a) { if (a.left !== b.left || a.top !== b.top) move(x, [{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], 420); } else move(x, [{ opacity: 0, transform: `translateX(${dir * 70}px) scale(.94)` }, { opacity: 1, transform: 'none' }], 420, { delay: calm ? 0 : Math.min(k++, 8) * 35, fill: 'backwards' }); } }
    $('rest').hidden = hit.length <= show.size; $('rest').textContent = `وريني الـ${hit.length} كلهم`; $('mains').classList.toggle('off', !!words.length || !m); $('subs').hidden = !!words.length || !m;
    $('hint').textContent = words.length ? hit.length ? `لقينا ${hit.length}` : 'مفيش سكوتر بالاسم ده. جرّب الماركة، زي فيسبا أو شاومي.' : !m ? 'اختار نوعك من فوق، أو لف فيهم كلهم.' : (subs[m].find(x => x.id === u) ?? mains.find(x => x.id === m)).say; };
  const fill = dir => { if (!m) return; const b = $('subs'); b.hidden = false; b.innerHTML = [{ id: '', name: 'الكل' }, ...subs[m]].map(x => `<button type="button" data-u="${x.id}" aria-pressed="${x.id === u}">${x.name}${x.n ? ` <small>${x.n}</small>` : ''}</button>`).join(''); b.scrollLeft = 0; slide(b); if (dir) $$('button', b).forEach((e, k) => move(e, [{ opacity: 0, transform: `translateX(${dir * 40}px)` }, { opacity: 1, transform: 'none' }], 320, { delay: calm ? 0 : k * 30, fill: 'backwards' })); };
  const way = (bs, b) => { const at = bs.findIndex(x => x.getAttribute('aria-pressed') === 'true'); return bs.indexOf(b) > at ? -1 : 1; };
  $('mains').onclick = e => { const b = e.target.closest('button'); if (!b) return; const dir = way($$('button', $('mains')), b); m = D.main === '' && m === b.dataset.m && !q.value ? '' : b.dataset.m; u = ''; open = false; q.value = ''; press($('mains'), m && b); fill(dir); draw(dir);
    if ($('kind')) { const { long } = mains.find(x => x.id === m); $('kind').textContent = document.querySelector('.trail span').textContent = long; document.title = document.title.replace(/^.*(?= \| )/, long); history.replaceState(null, '', `${root}c/${m}/`); } };
  $('subs').onclick = e => { const b = e.target.closest('button'); if (!b) return; const dir = way($$('button', $('subs')), b); u = b.dataset.u; open = false; press($('subs'), b); draw(dir); };
  $('rest').onclick = () => { open = true; draw(0); }; q.oninput = () => { open = false; draw(); };
  press($('mains'), m && $('mains').querySelector(`[data-m=${m}]`)); fill(); draw();
}

// ---------- شرح السكوتر ----------
if ($('keys')) slide($('keys'));
if ($('tell')) $('map').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; const was = $$('.dot').findIndex(x => x.getAttribute('aria-pressed') === 'true'); $$('[data-i]', $('map')).forEach(x => x.setAttribute('aria-pressed', x.dataset.i === b.dataset.i)); slide($('keys')); $$('#tell>div').forEach((x, i) => x.hidden = i !== +b.dataset.i); if (+b.dataset.i !== was) move($('tell').children[b.dataset.i], [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], 320); });

if ($('stick')) { const buy = document.querySelector('.buy'), seen = new Set, io = new IntersectionObserver(es => { es.forEach(e => seen[e.isIntersecting ? 'add' : 'delete'](e.target)); $('stick').hidden = seen.size > 0 || buy.getBoundingClientRect().top > 0; }); io.observe(buy); io.observe(document.querySelector('footer')); }

// ---------- المقارنة ----------
if ($('face')) {
  const P = new URLSearchParams(location.search), mine = likes.filter(x => all[x]).slice(-2), ok = x => all[x] && x, // واحد بس عاجبه: نحط قدامه أقرب سعر من نفس قسمه
    near = x => { const s = all[x], gap = y => s.price && y.price ? Math.abs(s.price - y.price) : 1e9, rest = Object.values(all).filter(y => y !== s && y.main === s.main), same = rest.filter(y => y.sub === s.sub); return (same.length ? same : rest).sort((a, b) => gap(a) - gap(b))[0].id; }, toLiked = location.hash === '#liked';
  let two = mine.length ? [mine[0], mine[1] ?? near(mine[0])] : D.start; two = [ok(P.get('a')) || two[0], ok(P.get('b')) || two[1]]; if (two[0] === two[1]) two[1] = D.start.find(x => x !== two[0]);
  let want = '', turn = 1; const petrol = s => s.main === 'petrol', val = (k, v) => v ? `${n(v)} ${METRICS[k].unit}` : 'مش معلن';
  const rows = (a, b) => Object.keys(METRICS).map(k => (['cc', 'tank'].includes(k) && !(petrol(a) && petrol(b))) || (['watt', 'range'].includes(k) && (petrol(a) || petrol(b))) ? null : duel(k, a, b)).filter(Boolean);
  const by = r => `${METRICS[r.k].win} بـ${n(r.diff)} ${METRICS[r.k].unit}`;
  const verdict = (a, b, R) => { const s = [a, b], wins = w => R.filter(r => r.win === w), pts = w => wins(w).reduce((t, r) => t + (r.size === 'big' ? 2 : 1), 0), r = want && R.find(x => x.k === want); let w, head, why = '';
    if (r?.win) { w = r.win; head = `خد ${s[w - 1].ar}`; why = `عشان ${by(r)}.`; }
    else { w = pts(1) === pts(2) ? 0 : pts(1) > pts(2) ? 1 : 2; if (r) why = r.size === 'missing' ? `${METRICS[want].label} مش معلن لواحد فيهم، فاسأل المعرض.` : `في ${METRICS[want].label} هما زي بعض.`; head = w ? `${s[w - 1].ar} كسبان ${r ? 'في باقي الأرقام' : 'بالأرقام'}` : 'متعادلين، اختار اللي يعجبك شكله'; }
    const col = k => `<div class="${k ? 'b' : 'a'}"><h3>${esc(s[k].ar)}</h3><ul>${wins(k + 1).map(x => `<li>${by(x)}</li>`).join('') || '<li>مفيش رقم أحسن بفرق تحس بيه</li>'}</ul></div>`, p = R.find(x => x.k === 'price' && x.win), rich = p && 3 - p.win, gains = rich ? wins(rich) : [];
    // سطر السعر تحت بيقول الباقي، فهنا اللي كسبه غير السعر بس
    const plus = w && !r && w !== rich ? wins(w).filter(x => x.k !== 'price') : []; if (plus.length) why = `عشان ${plus.map(by).join('، ')}.`;
    return `<div class="final ${['', 'a', 'b'][w]}"><strong>${esc(head)}</strong>${why ? `<p>${why}</p>` : ''}${p ? `<p>${esc(s[rich - 1].ar)} أغلى بـ${n(p.diff)} جنيه، ${gains.length ? `والفرق ده بيجيبلك: ${gains.map(by).join('، ')}.` : petrol(a) !== petrol(b) ? 'بس ده بنزين وده كهرباء، فالفرق في طريقة الاستخدام مش في الأرقام بس.' : 'ومفيش رقم معلن يبرر الفرق، فاسأل المعرض عن السبب.'}</p>` : R.find(x => x.k === 'price')?.size === 'same' ? '<p>السعر تقريبًا واحد، فاختار باللي يفرق معاك.</p>' : '<p>السعر مش معلن لواحد منهم على الأقل. اسأل المعرض قبل ما تقرر.</p>'}</div><div class="cols">${col(0)}${col(1)}</div>`; };
  const draw = side => { const [a, b] = two.map(x => all[x]), R = rows(a, b); history.replaceState(null, '', `?a=${two[0]}&b=${two[1]}`);
    ['a', 'b'].forEach((k, i) => { const s = all[two[i]]; $(k).value = two[i]; $$('option', $(k)).forEach(o => o.disabled = o.value === two[1 - i]); if (side === undefined || side === i || side === 2) { $(k + 'pic').innerHTML = `<a href="${root}${s.u}" aria-label="تفاصيل ${esc(s.ar)}"><img src="${root}photos/h/${s.img}.webp" alt="" width="1000" height="714"${(s.view === 'l' || s.view === 'ql') === !i ? '' : ' class="flip"'}></a>`; $(k + 'cost').innerHTML = price(s); move($(k + 'pic').firstChild, [{ opacity: 0, transform: `translateX(${i ? -120 : 120}px)` }, { opacity: 1, transform: 'none' }], 520); } });
    const W = Object.keys(METRICS).filter(k => METRICS[k].want && R.some(r => r.k === k)); if (!W.includes(want)) want = ''; $('want').innerHTML = [['', 'كله على بعضه'], ...W.map(k => [k, METRICS[k].want])].map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="${k === want}">${t}</button>`).join(''); slide($('want')); judge(a, b, R);
    $('bars').innerHTML = R.map(r => { const M = METRICS[r.k], hi = Math.max(r.x ?? 0, r.y ?? 0), bar = (v, c, w) => `<div class="${c}${r.win === w ? ' won' : ''}"><span>${val(r.k, v)}</span><i style="--w:${v ? v / hi : 0}"></i></div>`; return `<li><h3>${M.label}</h3><div class="pairbar">${bar(r.x, 'a', 1)}${bar(r.y, 'b', 2)}</div><p>${r.size === 'missing' ? 'رقم منهم مش معلن، فمش هنحكم.' : r.size === 'same' ? 'زي بعض تقريبًا.' : `${esc([a, b][r.win - 1].ar)} ${by(r)}. ${r.size === 'small' ? 'فرق بسيط.' : 'فرق هتحس بيه.'}`}${M.say && r.win ? ` ${M.say([r.x, r.y][r.win - 1])}` : ''}</p></li>`; }).join('');
    requestAnimationFrame(() => requestAnimationFrame(() => $('bars').classList.add('in'))); if (side !== undefined) $$('#bars i').forEach(e => move(e, [{ scale: '0 1' }, { scale: '1 1' }], 600));
    $('also').innerHTML = `${petrol(a) !== petrol(b) ? `<p class="mix"><b>خد بالك، دول نوعين مختلفين.</b> البنزين بتموّنه في دقايق ومحتاج ترخيص. الكهرباء بتشحنه في البيت، ومشوارك مربوط بمدى البطارية. ${D.license}</p>` : ''}`; };
  const judge = (a, b, R = rows(a, b)) => { $('judge').innerHTML = verdict(a, b, R); move($('judge').firstChild, [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], 350); };
  ['a', 'b'].forEach((k, i) => $(k).onchange = e => { two[i] = e.target.value; draw(i); });
  $('want').onclick = e => { const b = e.target.closest('button'); if (!b) return; want = b.dataset.k; press($('want'), b); judge(...two.map(x => all[x])); };
  $('swap').onclick = () => { two.reverse(); draw(2); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); };
  $('share').onclick = async () => { const t = `${all[two[0]].ar} ولا ${all[two[1]].ar}؟ إيه رأيك`; try { if (navigator.share) await navigator.share({ text: t, url: location.href }); else { await navigator.clipboard.writeText(`${t}\n${location.href}`); toast('اللينك اتنسخ، ابعته'); } } catch (e) { if (e.name !== 'AbortError') toast('انسخ اللينك من فوق وابعته'); } };
  const L = likes.filter(x => all[x]); if (L.length) { $('liked').hidden = false; $('likes').innerHTML = L.map(x => `<span><button type="button" data-pick="${x}"><img src="${root}photos/h/${all[x].img}.webp" alt="" loading="lazy">${esc(all[x].ar)}</button><button type="button" class="love" data-id="${x}" aria-label="عاجبني: ${esc(all[x].ar)}">${HEART}</button></span>`).join(''); $('likes').onclick = e => { const b = e.target.closest('[data-pick]'); if (!b || two.includes(b.dataset.pick)) return; turn = 1 - turn; two[turn] = b.dataset.pick; draw(turn); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); }; }
  draw(); if (toLiked) L.length ? $('liked').scrollIntoView({ behavior: 'instant' }) : toast('لسه مفيش. دوس على القلب عند اللي يعجبك');
}
paint(); addEventListener('pageshow', e => e.persisted && location.reload());
