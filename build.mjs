// node build.mjs → الفكرة التالتة لموقع البطل («يمين ولا شمال؟»). البيانات والصور من ../batal-site. متعدّلش الـHTML بإيدك.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, copyFileSync } from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert'; import { fileURLToPath } from 'node:url';
import { stockOf, num, motor, rangeOf, searchText, norm, FUEL, CHECKED, priceWord, byPrice } from '../batal-site/js/data.js'; import { PHOTOS, pic } from '../batal-site/js/photos.js'; import { content, ELECTRIC_LICENSE } from '../batal-site/content.mjs';
import { MAIN, SUB, mainOf, subOf } from './groups.mjs'; import { card, METRICS, HEART, price } from './kit.js';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const SRC = '../batal-site/', w = {}; vm.runInNewContext(readFileSync(`${SRC}shop.js`, 'utf8'), { window: w });
const S = { ...w.SHOP, url: 'https://amrahmed2850-ship-it.github.io/scooter-3/', installment: undefined }, list = stockOf(S), BOX = JSON.parse(readFileSync('boxes.json', 'utf8'));
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), abs = p => new URL(p, S.url).href, path = s => `scooters/${s.slug}/`;
const full = s => `${s.ar}${/كهرباء/.test(s.ar) || s.fuel === 'petrol' ? '' : ' كهرباء'}${s.ar.includes(s.cc) || !motor(s) ? '' : ` ${motor(s)}`}`;
const NAMES = { s: 'الجنب اليمين', q: 'من قدام يمين', f: 'الوش', ql: 'من قدام شمال', l: 'الجنب الشمال', bl: 'من ورا شمال', r: 'من ورا', b: 'من ورا يمين' }, RING = Object.keys(NAMES);
const rider = id => { for (const k of ['s', 'l', 'q', 'ql', 'b', 'bl', 'f', 'r']) for (const c of PHOTOS[id]) if (c.views[k]) return { img: c.views[k], view: k }; };
const M = s => MAIN.find(m => m.id === mainOf(s)), subName = s => SUB[mainOf(s)].find(x => x[0] === subOf(s))[1];
const used = new Set, shot = (v, d = 't') => { used.add(`${d}/${v}.webp`); return `photos/${d}/${v}.webp`; };
const img = (root, v, alt = '', d = 't', more = 'loading="lazy"') => `<img src="${root}${shot(v, d)}" alt="${esc(alt)}" width="${d === 'h' ? 1000 : 560}" height="${d === 'h' ? 714 : 400}" ${more} decoding="async">`;
const tel = S.phones[0], chat = m => S.whatsapp ? `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(m)}` : `tel:${tel}`, CALL = S.whatsapp ? 'ابعت على واتساب' : 'كلّم المعرض';
// بيانات خفيفة للمتصفح
const lite = s => ({ id: s.id, ar: s.ar, u: path(s), img: rider(s.id).img, view: rider(s.id).view, main: mainOf(s), color: M(s).color, sub: `${M(s).name}، ${subName(s)}`, facts: [motor(s), s.speed && `${s.speed} كم/س`, s.range && rangeOf(s), s.kg && `${s.kg} كيلو`].filter(Boolean).slice(0, 2), good: s.good?.[0], ...Object.fromEntries(Object.keys(METRICS).map(k => [k, k === 'range' ? s.range?.[1] : s[k]]).filter(x => x[1])) });
const L = Object.fromEntries(list.map(s => [s.id, lite(s)])); list.forEach(s => shot(L[s.id].img, 'h'));

const HELP = [['faq/', 'أسئلة بتتسأل كتير'], ['blog/', 'المدونة']], urls = [];
const dealer = { '@type': 'MotorcycleDealer', '@id': abs('#dealer'), name: S.name, url: S.url, telephone: `+2${tel}`, image: abs('logo.webp'), address: { '@type': 'PostalAddress', streetAddress: S.address, addressLocality: S.city, addressCountry: 'EG' } };
const page = ({ dir, title, desc, og, ld = [], body, cls = '', data }) => {
  const root = '../'.repeat(dir.split('/').length - 1), on = d => dir === d ? ' aria-current="page"' : ''; if (og) used.add(`og/${og}.jpg`);
  mkdirSync(dir || '.', { recursive: true });
  writeFileSync(`${dir}index.html`, `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${abs(dir)}"><meta name="robots" content="${S.demo ? 'noindex' : 'index,follow,max-image-preview:large'}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${abs(dir)}">${og ? `<meta property="og:image" content="${abs(`photos/og/${og}.jpg`)}">` : ''}<meta name="theme-color" content="#8ff0c8">
<link rel="icon" href="${root}logo.webp"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;700;900&display=swap"><link rel="stylesheet" href="${root}style.css">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [dealer, ...ld] }).replace(/</g, '\\u003c')}</script></head>
<body class="${cls}" data-root="${root}"><a class="skip" href="#main">روح للمحتوى</a>${S.demo ? `<p class="notice">${S.notice}</p>` : ''}
<header><a class="logo" href="${root || './'}" aria-label="${S.name}، الرئيسية"><img src="${root}logo.webp" alt="" width="38" height="47"><span>البطل</span></a><nav aria-label="القائمة"><a href="${dir ? `${root}all/` : '#browse'}"${on('all/')}>الأقسام</a><a href="${root}vs/"${on('vs/')}>قارن</a><a class="mine" href="${root}vs/#liked" aria-label="اللي عاجبني">${HEART}<b id="hearts">0</b></a></nav></header>
<main id="main">${body(root)}</main>
<footer><p class="shout">تعالى جرّبه</p><div class="foot"><div>${S.branches.map(b => `<p>${esc(b)}</p>`).join('')}<p>${esc(S.hours)}</p></div><p class="go"><a class="btn" href="${S.map}" target="_blank" rel="noopener">الخريطة</a>${S.phones.map(p => `<a class="btn ghost" href="tel:${p}"><bdi>${p}</bdi></a>`).join('')}${S.social.tiktok ? `<a class="btn ghost" href="${S.social.tiktok}" target="_blank" rel="noopener">تيك توك</a>` : ''}</p></div>
<nav aria-label="معلومات">${[...MAIN.map(m => [`c/${m.id}/`, m.long]), ...HELP].map(([d, t]) => `<a href="${root}${d}">${t}</a>`).join('')}</nav><p class="fine">${esc(S.name)}، ${S.city}. الأسعار استرشادية لحد ما يأكدها المعرض، مراجعة ${CHECKED}.</p></footer>
<div class="toast" id="toast" role="status" hidden></div>${data ? `<script type="application/json" id="data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>` : ''}<script type="module" src="${root}app.js"></script></body></html>`);
  urls.push(dir);
};
const crumbs = (...c) => ({ '@type': 'BreadcrumbList', itemListElement: [['الرئيسية', ''], ...c].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(p) })) });
const faqLd = q => ({ '@type': 'FAQPage', mainEntity: q.map(([name, a]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '').replaceAll('{root}', S.url) } })) });
const asks = (q, root) => `<div class="asks">${q.map(([k, v]) => `<details><summary>${k}</summary><p>${v.replaceAll('{root}', root)}</p></details>`).join('')}</div>`;
const trail = (root, ...c) => `<nav class="trail" aria-label="مسار الصفحة"><a href="${root || './'}">الرئيسية</a>${c.map(([t, h]) => ` / ${h ? `<a href="${root}${h}">${t}</a>` : `<span>${t}</span>`}`).join('')}</nav>`;

// ---------- القوايم ----------
const tile = (s, root) => `<li data-id="${s.id}" data-m="${mainOf(s)}" data-s="${subOf(s)}" data-q="${esc(searchText(s))}" style="--c:${M(s).color}"><a href="${root}${path(s)}">${img(root, pic(s.id, true))}<strong>${esc(s.ar)}</strong><small>${L[s.id].facts.join('، ') || subName(s)}</small><span>${price(s)}</span></a><button type="button" class="love" aria-pressed="false" aria-label="عاجبني: ${esc(s.ar)}">${HEART}</button></li>`;
const count = (m, u) => list.filter(s => mainOf(s) === m && (!u || subOf(s) === u)).length;
const browse = (root, items, main) => `<div class="tabs" id="mains" role="group" aria-label="نوع السكوتر">${MAIN.map(m => { const s = list.find(x => mainOf(x) === m.id && rider(x.id).view === 's'); return `<button type="button" data-m="${m.id}" aria-pressed="${m.id === main}" style="--c:${m.color}">${img(root, L[s.id].img)}<b>${m.name}</b><small>${count(m.id)}</small></button>`; }).join('')}</div>
<div class="subs" id="subs" role="group" aria-label="الاستخدام"></div><div class="row"><p class="hint" id="hint" role="status"></p><div class="seek"><input type="search" id="q" placeholder="ولا عارف اسمه؟ اكتبه هنا" aria-label="دوّر بالاسم أو الماركة"></div></div>
<ul class="tiles" id="tiles">${items.map(s => tile(s, root)).join('')}</ul><p class="go mid"><button type="button" class="btn" id="rest" hidden></button></p>`;
const groups = { mains: MAIN.map(({ id, name, long, say }) => ({ id, name, long, say })), subs: Object.fromEntries(MAIN.map(m => [m.id, SUB[m.id].map(([id, name, say]) => ({ id, name, say, n: count(m.id, id) }))])) };
const sorted = list.toSorted((a, b) => (S.front.indexOf(a.id) + 1 || 99) - (S.front.indexOf(b.id) + 1 || 99));

// ---------- الرئيسية ----------
const { faq, posts, policies } = (() => { const c = f => list.filter(s => s.fuel === f).sort(byPrice())[0]; return content({ S, says: s => `${full(s)} بسعر استرشادي ${num(s.price)} جنيه`, num, e0: c('electric'), p0: c('petrol'), far: list.filter(s => s.range).sort((a, b) => b.range[1] - a.range[1])[0], rangeOf }); })();
HELP.push(...policies.map(p => [p.dir, p.nav]));
// الكوتشينة: واحد من كل نوع بالدور عشان كل سحبة تفاجئك
const piles = MAIN.map(m => sorted.filter(s => mainOf(s) === m.id)), deck = []; for (let i = 0; i < 60; i++) for (const p of piles) if (p[i]) deck.push(p[i].id);
// أقرب منافس: نفس القسم وأقرب سعر، ولو السعر مش معلن أقرب موتور
const rivals = s => list.filter(x => x !== s && mainOf(x) === mainOf(s) && subOf(x) === subOf(s)).sort((a, b) => { const d = x => s.price && x.price ? Math.abs(s.price - x.price) / s.price : 5 + Math.abs((s.cc ?? s.watt ?? 0) - (x.cc ?? x.watt ?? 0)) / 1000; return d(a) - d(b); });
const pairs = ['jet14', 'vespa', 'keet', 'cruisym400', 'x5pro', 'xroad'].map(id => { const s = list.find(x => x.id === id); return [s, rivals(s).find(x => x.price) ?? rivals(s)[0]]; });
const pair = ([a, b], root) => `<li><a href="${root}vs/?a=${a.id}&amp;b=${b.id}">${[a, b].map(s => `<span>${img(root, L[s.id].img)}<b>${esc(s.ar)}</b><small>${s.price ? `${num(s.price)} جنيه` : 'اسأل عن السعر'}</small></span>`).join('<i>ضد</i>')}</a></li>`;
page({ dir: '', cls: 'home', title: `${S.name} | سكوترات كهرباء وبنزين في ${S.city}`, desc: `اسحب يمين لو عاجبك وشمال لو لأ. ${list.length} سكوتر كهرباء وبنزين في ${S.city}، ومقارنة بتقولك تاخد مين وليه.`, og: pic(list[0].id), data: { deck, all: L, groups },
  body: root => `<section class="hero" id="hero"><div class="talk"><h1>عاجبك؟ <em>يمين.</em><br>مش ليك؟ <em>شمال.</em></h1><p>${list.length} سكوتر كهرباء وبنزين في معرض البطل، ${S.city}. اختار اتنين ونقولك تاخد مين.</p></div>
<div class="deck" id="deck" role="group" tabindex="0" aria-label="اسحب الكارت، أو استخدم سهم اليمين والشمال">${deck.slice(0, 3).map((id, i) => card(L[id], root, !i)).reverse().join('')}</div>
<div class="acts"><button type="button" class="yes" id="yes">${HEART}<span>عاجبني</span></button><a class="info" id="info" href="${L[deck[0]].u}">اعرف أكتر</a><button type="button" class="no" id="no"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg><span>غيره</span></button><button type="button" class="back" id="back" aria-label="رجّع الكارت اللي فات" hidden><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4 3.500 8.500 8 13M4 8.500h10a5.750 5.750 0 0 1 0 11.500H9"/></svg></button><span class="sr" id="said" aria-live="polite"></span></div>
<div class="picks"><a class="slot" id="p0" href="#deck">الأول</a><i>ضد</i><a class="slot" id="p1" href="#deck">التاني</a><a class="btn" id="fight" href="vs/" aria-disabled="true">قارنهم</a></div></section>
<section class="wrap" id="browse"><h2>عارف نوعك؟</h2>${browse(root, sorted, 'petrol')}</section>
<section class="ring"><div class="wrap"><h2>محتار بين اتنين؟</h2><p class="lead">دي أقرب منافسات في السعر والاستخدام. افتح أي واحدة تلاقي الفرق اللي هتحس بيه بجد.</p><ul class="pairs">${pairs.map(p => pair(p, root)).join('')}</ul><p class="go"><a class="btn" href="vs/">اختار اتنين بنفسك</a></p></div></section>
<section class="wrap before"><h2>قبل ما تيجي</h2>${asks([['السكوتر الكهرباء محتاج رخصة؟', ELECTRIC_LICENSE], ...faq.flatMap(g => g[1]).filter(q => /أرجّع|نهائية|الاستلام؟/.test(q[0]))], root)}</section>` });

for (const m of MAIN) { const on = sorted.filter(s => mainOf(s) === m.id), dir = `c/${m.id}/`;
  page({ dir, title: `${m.long} في ${S.city}: ${on.length} موديل بالأسعار | ${S.name}`, desc: `${m.say} ${SUB[m.id].map(x => x[1]).join('، ')}. ${on.length} ${m.long} بالسعر والصور والمواصفات.`, og: pic(on[0].id), data: { all: L, groups, main: m.id }, ld: [crumbs([m.long, dir]), { '@type': 'ItemList', itemListElement: on.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: full(s), url: abs(path(s)) })) }],
    body: root => `<section class="wrap first" id="browse">${trail(root, [m.long])}<h1 id="kind">${m.long}</h1>${browse(root, [...on, ...sorted.filter(s => !on.includes(s))], m.id)}</section>` }); }
page({ dir: 'all/', title: `كل السكوترات وأسعارها | ${S.name}`, desc: `${list.length} سكوتر متقسمين حسب النوع والاستخدام، بالسعر والصور.`, og: pic(list[0].id), data: { all: L, groups, main: '' }, ld: [crumbs(['كل السكوترات', 'all/'])], body: root => `<section class="wrap first" id="browse">${trail(root, ['كل السكوترات'])}<h1>كل السكوترات</h1>${browse(root, deck.map(id => list.find(s => s.id === id)), '')}</section>` });

// ---------- المقارنة ----------
const options = MAIN.map(m => SUB[m.id].map(u => `<optgroup label="${m.name}: ${u[1]}">${list.filter(s => mainOf(s) === m.id && subOf(s) === u[0]).map(s => `<option value="${s.id}">${esc(s.ar)}</option>`).join('')}</optgroup>`).join('')).join('');
page({ dir: 'vs/', cls: 'vs', title: `قارن بين سكوترين | ${S.name}`, desc: 'اختار سكوترين وشوف الفرق اللي هتحس بيه: السعر والموتور والوزن والمدى، وتاخد مين حسب اللي يهمك.', og: pic(list[0].id), data: { all: L, license: ELECTRIC_LICENSE, start: pairs[0].map(s => s.id) }, ld: [crumbs(['قارن', 'vs/'])],
  body: root => `<h1 class="sr">قارن بين سكوترين</h1><section class="face" id="face">${['a', 'b'].map((k, i) => `<div class="side ${k}"><div class="pic" id="${k}pic"></div><label class="sr" for="${k}">السكوتر ${i ? 'التاني' : 'الأول'}</label><select id="${k}">${options}</select><p id="${k}cost"></p></div>`).join('')}<b class="versus" aria-hidden="true">ضد</b></section>
<section class="wrap next" aria-live="polite"><h2>يهمك إيه أكتر؟</h2><p class="lead">اختار اللي يفرق معاك، والنتيجة تتغير على مزاجك.</p><div class="chips" id="want"></div><div class="judge" id="judge"></div></section>
<section class="wrap" id="liked" hidden><h2 class="mini">اللي عاجبينك</h2><p class="lead">دوس على واحد يدخل المقارنة.</p><div class="chips" id="likes"></div></section>
<section class="wrap"><h2>الفرق بالأرقام</h2><p class="lead">لو الفرق أقل من 5% بنعتبرهم زي بعض، لأنك مش هتحس بيه.</p><ul class="bars" id="bars"></ul><div id="also"></div><p class="go"><button type="button" class="btn" id="share">ابعت المقارنة لصاحبك</button><button type="button" class="btn ghost" id="swap">اقلبهم</button></p></section>` });

// ---------- صفحة السكوتر ----------
const SPOT = { side: { seat: [.34, .42], bar: [.69, .17], rear: [.17, .8], front: [.86, .8], floor: [.55, .76] }, q: { seat: [.36, .4], bar: [.62, .19], rear: [.17, .74], front: [.74, .82], floor: [.45, .7] }, kick: { bar: [.8, .05], stem: [.83, .45], front: [.9, .91], floor: [.48, .9] }, kq: { bar: [.6, .05], stem: [.65, .45], front: [.78, .9], floor: [.45, .84] } };
const spots = (s, view, img_) => {
  if (!['s', 'l', 'q', 'ql'].includes(view) || s.kind === 'سايدكار') return [];
  const kick = mainOf(s) === 'kick', side = 'sl'.includes(view), t = SPOT[kick ? side ? 'kick' : 'kq' : side ? 'side' : 'q'], b = BOX[img_], more = r => s.more.find(x => r.test(x[0]))?.[1], say = (k, v) => METRICS[k].say(v);
  return [
    s.speed && ['bar', 'أقصى سرعة', `${s.speed} كم/س`, say('speed', s.speed)], !kick && s.seat && ['seat', 'ارتفاع الكرسي', `${s.seat} مم`, say('seat', s.seat)],
    !kick && (s.cc || s.watt) && ['rear', 'الموتور', motor(s), s.cc ? say('cc', s.cc) : say('watt', s.watt)],
    s.range ? ['floor', 'المدى بالشحنة', rangeOf(s), say('range', s.range[1])] : s.tank && ['floor', 'تانك البنزين', `${s.tank} لتر`, s.use ? `بيكفي نظريًا حوالي ${Math.round(s.tank / s.use * 10) * 10} كم.` : say('tank', s.tank)],
    kick && s.kg && ['stem', 'الوزن', `${s.kg} كيلو`, say('kg', s.kg)], more(/الفرامل/) && ['front', 'الفرامل', more(/الفرامل/), /ABS/.test(more(/الفرامل/)) ? 'الـABS بيمنع العجلة تقفل لو فرملت فجأة.' : /ديسك قدام وورا/.test(more(/الفرامل/)) ? 'ديسك على العجلتين، فالوقفة أقوى.' : 'جرّب مسكتها في المعرض قبل ما تستلم.'],
  ].filter(Boolean).map(([k, label, v, why]) => { let [x, y] = t[k]; if (view === 'l' || view === 'ql') x = 1 - x; return { x: ((b[0] + x * (b[2] - b[0])) * 100).toFixed(1), y: ((b[1] + y * (b[3] - b[1])) * 100).toFixed(1), label, v, why }; });
};
// شريط المنافسين: كل نقطة سكوتر من نفس النوع، والكبيرة هي ده
const strip = (k, s, root) => { const m = METRICS[k], v = L[s.id][k], peers = list.filter(x => mainOf(x) === mainOf(s) && L[x.id][k]).map(x => L[x.id][k]), lo = Math.min(...peers), hi = Math.max(...peers), at = x => hi === lo ? 50 : ((x - lo) / (hi - lo) * 100).toFixed(1), better = peers.filter(x => m.best > 0 ? x < v : x > v).length, others = peers.length - 1;
  return `<li><div class="big"><span>${m.label}</span><strong>${n0(v)} <small>${m.unit}</small></strong></div><p>${m.say ? m.say(v) : `من ${others} ${M(s).long} تاني سعرهم معلن، ${better} أغلى منه.`}</p>${peers.length > 2 ? `<div class="strip" role="img" aria-label="${m.label}: ${n0(v)} ${m.unit}، والباقي من ${n0(lo)} لـ${n0(hi)}">${[...new Set(peers)].map(x => `<i style="--x:${at(x)}%"></i>`).join('')}<b style="--x:${at(v)}%"></b></div><p class="ends"><span>${n0(lo)}</span><span>${m.say ? better === others ? 'الأول هنا' : better * 2 >= others ? `${m.win} من ${better} من ${others}` : '' : ''}</span><span>${n0(hi)}</span></p>` : ''}</li>`; };
const n0 = num;
rmSync('scooters', { recursive: true, force: true });
for (const s of list) { const m = M(s), name = full(s), r = rider(s.id), sp = spots(s, r.view, r.img), riv = rivals(s).slice(0, 3), ks = Object.keys(METRICS).filter(k => L[s.id][k]);
  const specs = [['الماركة', s.brand], ['الموديل', s.name], ['بيشتغل بـ', FUEL[s.fuel]], ['الموتور', motor(s)], ['القوة', s.hp && `${s.hp} حصان`], ['أقصى سرعة', s.speed && `${s.speed} كم/س`], ['المدى بالشحنة', rangeOf(s)], ['وقت الشحن', s.charge], ['استهلاك البنزين', s.use && `${s.use} لتر لكل 100 كم`], ['تانك البنزين', s.tank && `${s.tank} لتر`], ['الوزن', s.kg && `${s.kg} كيلو`], ['ارتفاع الكرسي', s.seat && `${s.seat} مم`], ['أقصى حمولة', s.load && `${s.load} كيلو`], ...s.more].filter(x => x[1]);
  const q = [[`سعر ${name} كام؟`, s.price ? `${priceWord(s)}: ${num(s.price)} جنيه، مراجعة ${CHECKED}. السعر النهائي بيتأكد في المعرض.` : 'ملقيناش سعر مصري معلن ومؤكد. كلّم المعرض وهيقولك السعر والمتاح.'], [`${s.ar} محتاج رخصة؟`, s.fuel === 'electric' ? ELECTRIC_LICENSE : 'أيوه. سكوتر البنزين بيترخّص في المرور كموتوسيكل ومحتاج رخصة قيادة.']];
  page({ dir: path(s), cls: 'one', title: `سعر ومواصفات سكوتر ${name} | ${S.name}`, desc: `${s.line} ${s.price ? `سعر استرشادي ${num(s.price)} جنيه` : 'اسأل المعرض عن السعر'}، وشرح المواصفات ومقارنته بأقرب منافس.`, og: pic(s.id), data: { all: { [s.id]: L[s.id] } },
    ld: [crumbs([m.long, `c/${m.id}/`], [name, path(s)]), { '@type': 'Product', name: `سكوتر ${name}`, description: s.about, category: m.long, brand: { '@type': 'Brand', name: s.brand }, image: abs(`photos/og/${pic(s.id)}.jpg`), url: abs(path(s)), additionalProperty: specs.slice(3).map(([name, value]) => ({ '@type': 'PropertyValue', name, value: String(value) })) }, faqLd(q)],
    body: root => `<section class="show" style="--c:${m.color}">${trail(root, [m.long, `c/${m.id}/`], [s.ar])}<h1>${esc(name)}</h1><p class="line">${s.line}</p>
<div class="map" id="map"><div class="scene">${img(root, r.img, `سكوتر ${name}`, 'h', 'fetchpriority="high" id="shot"')}${sp.map((p, i) => `<button type="button" class="dot" style="left:${p.x}%;top:${p.y}%" data-i="${i}" aria-pressed="${!i}" aria-label="${p.label}"></button>`).join('')}</div>
${sp.length ? `<div class="box"><div class="chips" id="keys" role="group" aria-label="اختار الرقم اللي عايز شرحه">${sp.map((p, i) => `<button type="button" data-i="${i}" aria-pressed="${!i}">${p.label}</button>`).join('')}</div><div class="tell" id="tell" aria-live="polite">${sp.map((p, i) => `<div${i ? ' hidden' : ''}><span>${p.label}</span><strong>${p.v}</strong><p>${p.why}</p></div>`).join('')}</div></div>` : ''}</div>
<div class="buy"><p><small>${s.price ? priceWord(s) : 'السعر'}</small>${price(s)}</p><button type="button" class="love" data-id="${s.id}" aria-pressed="false" aria-label="عاجبني: ${esc(s.ar)}">${HEART}</button><a class="btn" href="${chat(`السلام عليكم، عايز أعاين سكوتر ${name}. متاح؟`)}">${CALL}</a></div></section>
<section class="wrap"><h2>الأرقام بتقول إيه؟</h2><p class="lead">كل نقطة ${m.long} تاني في المعرض، والكبيرة هي ${esc(s.ar)}.</p><ul class="strips">${ks.map(k => strip(k, s, root)).join('')}</ul></section>
<section class="wrap two"><div class="pro"><h2>هتحبه عشان</h2><ul>${s.good.map(x => `<li>${x}</li>`).join('')}</ul></div><div class="con"><h2>بس خد بالك</h2><ul>${s.note.map(x => `<li>${x}</li>`).join('')}</ul></div></section>
${riv.length ? `<section class="ring"><div class="wrap"><h2>حطّه قدام منافسه</h2><ul class="pairs">${riv.map(x => pair([s, x], root)).join('')}</ul></div></section>` : ''}
<section class="wrap"><h2>شوفه من كل ناحية</h2>${PHOTOS[s.id].map(c => `<h3 class="ink"><i style="background:${c.paint}"></i>${c.n}</h3><ul class="reel" tabindex="0" aria-label="صور اللون ${c.n}">${RING.filter(k => c.views[k]).map(k => `<li>${img(root, c.views[k], `${s.ar} ${c.n}، ${NAMES[k]}`)}<span>${NAMES[k]}</span></li>`).join('')}</ul>`).join('')}</section>
<section class="wrap"><details class="full"><summary>ورقة المواصفات كاملة</summary><p>${s.about}</p><dl>${specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></details>${asks(q, root)}</section>
<div class="stick" id="stick" hidden><p><small>${esc(s.ar)}</small>${price(s)}</p><a class="btn" href="${chat(`السلام عليكم، عايز أعاين سكوتر ${name}. متاح؟`)}">${CALL}</a></div>` }); }

// ---------- صفحات المعلومات ----------
const doc = (o, inner) => page({ ...o, title: `${o.title} | ${S.name}`, ld: [crumbs([o.title, o.dir]), ...(o.ld ?? [])], body: root => `<article class="wrap doc first">${trail(root, ...(o.up ? [o.up] : []), [o.title])}<h1>${o.title}</h1>${o.lead ? `<p class="lead">${o.lead}</p>` : ''}${inner(root).replaceAll('{root}', root)}</article>` });
const parts = p => () => p.map(([h, b]) => `<h2>${h}</h2>${b.replace(' وحساب القسط', '')}`).join('');
doc({ dir: 'faq/', title: 'أسئلة بتتسأل كتير', desc: 'الشراء والدفع والترخيص والضمان وما بعد البيع.', ld: [faqLd(faq.flatMap(g => g[1]))] }, root => faq.map(([h, q]) => `<h2>${h}</h2>${asks(q, root)}`).join(''));
doc({ dir: 'blog/', title: 'المدونة', desc: 'نصايح قصيرة قبل ما تشتري وبعد ما تستلم.', lead: 'نصايح قصيرة قبل ما تشتري وبعد ما تستلم.' }, () => `<ul class="posts">${posts.map(p => `<li><a href="${p.slug}/"><strong>${p.title}</strong><span>${p.desc}</span></a></li>`).join('')}</ul>`);
for (const p of posts) doc({ dir: `blog/${p.slug}/`, title: p.title, desc: p.desc, lead: p.lead, up: ['المدونة', 'blog/'], ld: [{ '@type': 'BlogPosting', headline: p.title, datePublished: p.date, inLanguage: 'ar-EG', url: abs(`blog/${p.slug}/`), author: { '@id': abs('#dealer') } }] }, parts(p.parts));
for (const p of policies) doc({ dir: p.dir, title: p.title, desc: p.desc, lead: p.lead }, parts(p.parts));

// ---------- ملفات مشتركة وفحص ----------
writeFileSync('norm.js', `// بيتولّد من batal-site/js/data.js\nexport const norm = ${norm};\n`);
for (const f of used) { const to = `photos/${f}`; if (!existsSync(to)) { mkdirSync(to.slice(0, to.lastIndexOf('/')), { recursive: true }); copyFileSync(`${SRC}${to}`, to); } }
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${abs(u)}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${abs('sitemap.xml')}\n`);
for (const s of list) assert(subOf(s), `${s.id} من غير قسم`);
assert.equal(MAIN.reduce((t, m) => t + SUB[m.id].reduce((a, u) => a + count(m.id, u[0]), 0), 0), list.length, 'سكوتر واقع بره الأقسام');
for (const u of urls) { const h = readFileSync(`${u}index.html`, 'utf8'); assert(!/undefined|NaN|قسّط|القسط/.test(h.replace(/<script.*?<\/script>/gs, '')), `${u}: نص غلط أو تقسيط`); for (const [, l] of h.matchAll(/(?:href|src)="([^"#:]+)"/g)) { const p = new URL(l.replaceAll('&amp;', '&'), abs(u)).pathname.replace(new URL(S.url).pathname, ''); assert(existsSync(p === '' ? 'index.html' : p.endsWith('/') ? `${p}index.html` : p), `${u}: لينك مكسور ${l}`); } }
console.log(`✓ ${urls.length} صفحة، ${list.length} سكوتر، ${used.size} صورة، ومفيش لينك مكسور ولا تقسيط`);
