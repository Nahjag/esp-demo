// الموقع الكامل: سكرول ناعم، هيدر بمؤشر منزلق، دخول الصفحات، الحصان في الرئيسية، الأعمال، صفحة الحملة، والنموذج
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, maxY = () => root.scrollHeight - innerHeight, page = document.body.dataset.page;
const D = window.ESP || { cases: [], designs: [] };
const icon = id => `<svg><use href="assets/icons.svg#${id}"/></svg>`;

/* السكرول الناعم: العجلة تحرك هدفاً، والصفحة تلحقه بهدوء */
let cur = scrollY, tgt = scrollY, running = false, tw = null;
const ease = t => t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2;
function frame(now) {
  if (tw) { const k = Math.min(1, (now - tw.t0) / tw.d); cur = tgt = tw.a + (tw.b - tw.a) * ease(k); if (k === 1) tw = null; }
  else { cur += (tgt - cur) * .09; if (Math.abs(tgt - cur) < .5) cur = tgt; }
  scrollTo({ top: cur, behavior: 'instant' });
  if (tw || cur !== tgt) requestAnimationFrame(frame); else running = false;
}
const run = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
const halt = () => { tw = null; cur = tgt = scrollY; };
addEventListener('wheel', e => {
  if (e.ctrlKey || $('dialog[open]')) return;
  const ta = e.target.closest('textarea'); if (ta && ta.scrollHeight > ta.clientHeight) return;
  e.preventDefault();
  if (!running) cur = tgt = scrollY;
  tw = null;
  tgt = Math.max(0, Math.min(maxY(), tgt + e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1)));
  run();
}, { passive: false });
addEventListener('keydown', halt); addEventListener('pointerdown', e => { if (e.target === root) halt(); });
addEventListener('scroll', () => { if (!running) cur = tgt = scrollY; }, { passive: true });

/* روابط داخل نفس الصفحة: انتقال متدرّج */
function goTo(y) {
  y = Math.max(0, Math.min(maxY(), y)); const a = scrollY; cur = a;
  tw = { a, b: y, t0: performance.now(), d: Math.min(1700, Math.max(850, Math.abs(y - a) * .4)) }; run();
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.hash.length < 2) return;
  const el = $(a.hash); if (!el) return;
  e.preventDefault();
  const off = parseFloat(getComputedStyle(el).scrollMarginTop) || 68;
  goTo(a.hash === '#top' ? 0 : el.getBoundingClientRect().top + scrollY - off);
});

/* الهيدر: يتغير مع النزول، ومؤشر يقف على الصفحة الحالية وينزلق مع الماوس */
const head = $('.top'), toTop = $('.totop'), nav = $('.links'), ind = $('.ind', nav), links = $$('a', nav), here = $('a[aria-current]', nav);
function moveInd(a) {
  if (!a) { ind.style.opacity = 0; return; }
  if (ind.style.opacity !== '1') { ind.style.transition = 'none'; void ind.offsetWidth; }
  ind.style.left = a.offsetLeft + 'px'; ind.style.width = a.offsetWidth + 'px'; ind.style.opacity = 1;
  requestAnimationFrame(() => ind.style.transition = '');
}
links.forEach(a => a.addEventListener('mouseenter', () => moveInd(a)));
nav.addEventListener('mouseleave', () => moveInd(here));
addEventListener('resize', () => moveInd(here));
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => moveInd(here));
let ticking = false;
function onScroll() {
  ticking = false;
  const y = scrollY, p = Math.min(1, y / Math.max(1, maxY()));
  head.classList.toggle('scrolled', y > 20);
  head.style.setProperty('--p', p); toTop.style.setProperty('--p', p);
  toTop.classList.toggle('show', y > innerHeight * .8);
  scrollHooks.forEach(f => f());
}
const scrollHooks = [];
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

/* الأرقام تعدّ مرة عند ظهورها */
function count(el) {
  if (!el) return; const to = +el.dataset.n, dec = el.dataset.n.includes('.') ? 1 : 0, t0 = performance.now();
  (function step(t) { const k = Math.min(1, Math.max(0, (t - t0 - 300) / 1400)); el.textContent = (to * (1 - Math.pow(1 - k, 4))).toFixed(dec); if (k < 1) requestAnimationFrame(step); })(t0);
}

/* ===== أدوات العرض المرئي للنتائج (ألوان فحصناها: تباين + عمى الألوان على خلفية الكروت) ===== */
const PAL = ['#1AAE9C', '#9C7DF3', '#C98E28'];
const pctOf = c => Math.round(c.gn / c.wn * 100);
// مؤشر: المستهدف (خط) مقابل المحقق (تعبئة)
const meter = (c, sm) => {
  const p = pctOf(c), ax = p + 12;
  return `<div class="meter${sm ? ' sm' : ''}" style="--v:${(p / ax * 100).toFixed(1)};--t:${(100 / ax * 100).toFixed(1)}" data-tip="المستهدف: ${c.want} · المحقق: ${c.got} (${p}% من الهدف)">
    <span class="m-t-lbl">المستهدف: ${c.want}</span><div class="m-track"><span class="m-fill"></span><i class="m-target"></i></div><b class="m-g-lbl">المحقق: ${c.got}</b></div>`;
};
const ARW = '<svg class="ar"><use href="assets/icons.svg#arrow"/></svg>';

/* ===== صفحة الأعمال: أقسام (الحملات، الريلز، البراندينج، السوشيال، إعلانات الطرق) ===== */
if (page === 'work') {
  $('.camps').innerHTML = D.cases.map(c => `
    <article class="camp ${c.c}">
      <div class="camp-img"><img src="assets/work/${c.v[0]}.webp" alt="من حملة ${c.t}" loading="lazy"></div>
      <div class="camp-body">
        <span class="tag">${c.s}</span><h3>${c.t}</h3><p class="hook">«${c.hook.replace('|', ' ')}»</p><p>${c.pr}</p>
        <div class="camp-res"><span class="up" dir="ltr">+${pctOf(c) - 100}%</span><small>فوق المستهدف</small></div>
        ${meter(c, true)}
        <ul class="camp-nums">${c.n.slice(0, 2).map(([b, s]) => `<li><b dir="auto">${b}</b><span>${s}</span></li>`).join('')}</ul>
        <a class="btn" href="case.html?c=${c.id}">اقرأ دراسة الحالة${ARW}</a>
      </div>
    </article>`).join('');
  $('.reels-grid').innerHTML = D.reels.map(([img, t, cl, v]) => `
    <button type="button" class="reel-card" data-img="${img}" aria-label="ريل ${t} لـ ${cl}">
      <img src="assets/work/${img}.webp" alt="" loading="lazy"><span class="play" aria-hidden="true"></span>
      <span class="reel-info"><em>${cl}</em><b>${t}</b><small>${v} مشاهدة</small></span>
    </button>`).join('');
  $('.brands').innerHTML = D.cases.map(c => `
    <article class="brand">
      <div class="brand-main">
        <div class="brand-mark" style="background:${c.pal[0][0]};color:${c.pal[2][0]}"><b>${c.t}</b><span style="color:${c.pal[1][0]}">${c.hook.replace('|', ' ')}</span></div>
        <ul class="swatches">${c.pal.map(([h, n]) => `<li><i style="background:${h}"></i><b>${n}</b><span dir="ltr">${h}</span></li>`).join('')}</ul>
        <p class="brand-meta"><span class="tag">${c.s}</span>هوية الحملة: الألوان والرسالة والشكل الثابت في كل منشور</p>
      </div>
      <img src="assets/work/${c.id}.webp" alt="تصميم من هوية ${c.t}" loading="lazy">
    </article>`).join('');
  $('.gallery').innerHTML = D.designs.map(([id, t, g]) => `<button type="button" class="w" data-g="${g}" data-img="${id}" aria-label="عرض تصميم ${t}"><img src="assets/work/${id}.webp" alt="" loading="lazy"><span class="w-info"><b>${t}</b></span></button>`).join('');
  $('.boards').innerHTML = D.cases.map(c => `
    <figure class="bb">
      <div class="bb-frame"><img src="assets/work/${c.v[1]}.webp" alt="لوحة طرق لحملة ${c.t}" loading="lazy"></div>
      <div class="bb-legs" aria-hidden="true"><i></i><i></i></div>
      <figcaption><b>${c.t}</b><span class="bb-nums">${c.road.map(([n, u]) => `<span><b>${n}</b> ${u}</span>`).join('')}</span></figcaption>
    </figure>`).join('');
  // القسم الحالي في الشريط العلوي
  const sl = $$('.subnav a'), ss = sl.map(a => $(a.hash));
  scrollHooks.push(() => { let k = 0; ss.forEach((s, j) => { if (s.getBoundingClientRect().top < innerHeight * .4) k = j; }); sl.forEach((a, j) => a.classList.toggle('on', j === k)); });
}
const tiles = $$('.gallery .w'), fbtns = $$('.filters button');
fbtns.forEach(b => b.addEventListener('click', () => {
  fbtns.forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
  const f = b.dataset.f, show = tiles.filter(t => f === 'all' || t.dataset.g === f);
  tiles.forEach(t => t.classList.add('fade'));
  setTimeout(() => { tiles.forEach(t => t.classList.toggle('gone', !show.includes(t))); requestAnimationFrame(() => requestAnimationFrame(() => show.forEach(t => t.classList.remove('fade')))); }, 320);
}));
const viewer = $('.viewer');
if (viewer) {
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-img]'); if (!t) return;
    $('img', viewer).src = `assets/work/${t.dataset.img}.webp`; $('img', viewer).alt = t.getAttribute('aria-label');
    $('figcaption', viewer).textContent = $('b', t).textContent; viewer.showModal();
  });
  $('.x', viewer).addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
}

/* ===== صفحة دراسة الحالة: تُبنى من البيانات حسب ?c= ===== */
if (page === 'case') {
  const id = new URLSearchParams(location.search).get('c'), i = Math.max(0, D.cases.findIndex(c => c.id === id)), c = D.cases[i];
  const nx = D.cases[(i + 1) % D.cases.length], pv = D.cases[(i + D.cases.length - 1) % D.cases.length];
  document.title = `${c.t} | دراسة حالة | إيليت شركاء النجاح`;
  const head = (n, t, h, p) => `<div class="chap-head"><div><p class="eyebrow">${n} · ${t}</p><h2>${h}</h2></div><p>${p}</p></div>`;
  // دائرة القنوات: كل قطعة بلون ثابت، وفاصل صغير بلون الخلفية
  const R = 80, CIRC = 2 * Math.PI * R; let off = 0;
  const donut = c.split.map(([n, v], k) => { const len = v / 100 * CIRC, s = `<circle r="${R}" cx="100" cy="100" stroke="${PAL[k]}" stroke-dasharray="${(len - 3).toFixed(1)} ${CIRC.toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" data-tip="${n}: ${v}%"/>`; off += len; return s; }).join('');
  const legend = rows => `<ul class="legend">${rows.map(([n, v, d], k) => `<li data-tip="${n}: ${v}%"><i style="background:${PAL[k]}"></i><span><b>${n}</b>${d ? `<small>${d}</small>` : ''}</span><em dir="ltr">${v}%</em></li>`).join('')}</ul>`;
  const maxA = Math.ceil(Math.max(...c.ads.map(a => a[1])) + .5), maxV = Math.max(...c.rv.map(r => parseFloat(r[1])));
  $('.case-root').innerHTML = `
  <section class="case-hero ${c.c}">
    <div class="wrap">
      <nav class="crumbs start" aria-label="المسار"><a href="index.html">الرئيسية</a><span>/</span><a href="work.html">أعمالنا</a><span>/</span><b>${c.t}</b></nav>
      <div class="case-top">
        <div><span class="tag">${c.s}</span><h1>${c.t}</h1><p class="hook">${c.d}</p></div>
        <div class="meta"><div><small>المدة</small><b>${c.du}</b></div><div><small>القنوات</small><b>${c.ch}</b></div><div><small>ما قدمناه</small><b>${c.sv}</b></div></div>
      </div>
      <div class="cover"><img src="assets/work/${c.v[0]}.webp" alt="من حملة ${c.t}"></div>
      <ul class="kpis">${c.n.map(([b, s], k) => `<li style="--c:${PAL[k]}"><b dir="auto">${b}</b><span>${s}</span></li>`).join('')}</ul>
      <p class="demo">أرقام تجريبية للعرض</p>
    </div>
  </section>

  <section class="chap"><div class="wrap">
    ${head('01', 'التحدي', 'ما الذي كان يقف في الطريق؟', c.pr)}
    <div class="chal"><div class="box"><h3>الهدف</h3><p>${c.goal}</p></div><div class="box"><h3>الجمهور</h3><p>${c.aud}</p></div><div class="box"><h3>المستهدف</h3><p>${c.want}</p></div></div>
  </div></section>

  <section class="chap alt"><div class="wrap">
    ${head('02', 'النقلة الاستراتيجية', 'الفكرة المحورية', c.so)}
    <div class="shift"><div class="slogan"><small>رسالة الحملة</small>${c.hook.replace('|', '<br>')}</div><button type="button" class="w" data-img="${c.v[1]}" aria-label="عرض تصميم من حملة ${c.t}"><img src="assets/work/${c.v[1]}.webp" alt="" loading="lazy"><span class="w-info" hidden><b>${c.t}</b></span></button></div>
  </div></section>

  <section class="chap"><div class="wrap">
    ${head('03', 'التنفيذ', 'كيف وزّعنا المحتوى', 'نسبة كل نوع من المنشورات خلال الحملة، وأمثلة مما نُشر.')}
    <div class="panel"><h3>توزيع المحتوى</h3>
      <div class="stack" role="img" aria-label="${c.mix.map(([n, v]) => `${n} ${v}%`).join('، ')}">${c.mix.map(([n, v], k) => `<span style="flex:${v};background:${PAL[k]}" data-tip="${n}: ${v}%"></span>`).join('')}</div>
      ${legend(c.mix)}
    </div>
    <div class="shots">${c.v.map(v => `<button type="button" class="w" data-img="${v}" aria-label="عرض تصميم من حملة ${c.t}"><img src="assets/work/${v}.webp" alt="" loading="lazy"><span class="w-info" hidden><b>${c.t}</b></span></button>`).join('')}</div>
  </div></section>

  <section class="chap alt"><div class="wrap">
    ${head('04', 'الأثر والنتائج', 'الأثر بالأرقام', 'قراءة سريعة لما حققته الحملة مقارنة بالهدف، ومن أين جاءت النتيجة.')}
    <div class="dash">
      <div class="panel full">
        <div class="panel-top"><div><h3>المستهدف مقابل المحقق</h3><p class="sub">الخط الأبيض هو الهدف المتفق عليه قبل البدء.</p></div><div class="big-up"><b dir="ltr">+${pctOf(c) - 100}%</b><span>فوق المستهدف</span></div></div>
        ${meter(c)}
      </div>
      <div class="panel half"><h3>من أين جاء الجمهور</h3><p class="sub">نصيب كل قناة من النتيجة.</p>
        <div class="donut"><div class="dn-wrap"><svg viewBox="0 0 200 200" role="img" aria-label="${c.split.map(([n, v]) => `${n} ${v}%`).join('، ')}">${donut}</svg><span class="dn-mid"><b>${c.split.length}</b>قنوات</span></div>${legend(c.split)}</div>
      </div>
      <div class="panel half"><h3>أفضل الإعلانات أداءً</h3><p class="sub">العائد مقابل كل وحدة صُرفت على الإعلان.</p>
        <div class="cols" role="img" aria-label="${c.ads.map(([n, v]) => `${n} ${v}×`).join('، ')}">${c.ads.map(([n, v]) => `<div class="col" data-tip="${n}: عائد ${v}×"><b dir="ltr">${v}×</b><i style="--v:${(v / maxA * 100).toFixed(1)}"></i></div>`).join('')}</div>
        <div class="col-names">${c.ads.map(([n]) => `<span>${n}</span>`).join('')}</div>
      </div>
      ${c.rv.map(([t, v, img]) => `<div class="panel third reel"><img src="assets/work/${img}.webp" alt="" loading="lazy"><div><small>ريل «${t}»</small><b>${v}</b><small>مشاهدة</small><span class="r-bar" data-tip="${t}: ${v} مشاهدة"><span style="--v:${(parseFloat(v) / maxV * 100).toFixed(1)}"></span></span></div></div>`).join('')}
      <div class="panel third road"><h3>على الطرق</h3><ul>${c.road.map(([n, u]) => `<li><b>${n}</b><span>${u}</span></li>`).join('')}</ul></div>
    </div>
    <p class="demo">كل الأرقام في هذه الصفحة تجريبية للعرض</p>
  </div></section>

  <section class="sec">
    <div class="wrap next-case">
      <a href="case.html?c=${pv.id}"><span><small>الحملة السابقة</small><b>${pv.t}</b></span><img src="assets/work/${pv.v[0]}.webp" alt=""></a>
      <a href="case.html?c=${nx.id}"><span><small>الحملة التالية</small><b>${nx.t}</b></span><img src="assets/work/${nx.v[0]}.webp" alt=""></a>
    </div>
  </section>
  <section class="cta-band"><div class="wrap"><div class="cta-box"><h2>تريد نتيجة مشابهة؟</h2><p>احجز جلسة استراتيجية مجانية (20 دقيقة) ونرسم معاً الخطوة الأذكى لعلامتك.</p><div class="acts"><a class="btn" href="contact.html">احجز جلسة استراتيجية${ARW}</a></div></div></div></section>`;
}

/* تلميح عند المرور على أي جزء من الرسوم */
const tip = document.createElement('div'); tip.className = 'tip'; tip.setAttribute('role', 'tooltip'); document.body.append(tip);
document.addEventListener('pointermove', e => {
  const t = e.target.closest('[data-tip]');
  if (!t) { tip.classList.remove('on'); return; }
  tip.textContent = t.dataset.tip; tip.classList.add('on');
  const w = tip.offsetWidth; tip.style.left = Math.min(innerWidth - w - 8, Math.max(8, e.clientX - w / 2)) + 'px'; tip.style.top = e.clientY - tip.offsetHeight - 14 + 'px';
}, { passive: true });

/* ===== المنهجية: الخط يمتلئ مع النزول ===== */
const steps = $('.steps');
if (steps) scrollHooks.push(() => {
  const r = steps.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .55 - r.top) / r.height));
  steps.style.setProperty('--sp', p.toFixed(3));
  $$('li', steps).forEach(li => li.classList.toggle('on', li.getBoundingClientRect().top < innerHeight * .55));
});

/* ===== الرئيسية: واجهة رسمية ثابتة، تدخل بهدوء مرة واحدة ===== */
const hero = $('.hero');
if (hero) {
  $$('.hero-strip figure').forEach((f, k) => f.style.setProperty('--i', k));
  const start = () => { hero.classList.add('ready'); $$('[data-n]', hero).forEach(count); };
  (document.fonts ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]) : Promise.resolve()).then(() => requestAnimationFrame(start));
}
const ph = $('.page-head');
if (ph) requestAnimationFrame(() => requestAnimationFrame(() => ph.classList.add('ready')));

/* الشعارات تمر بلا توقف */
const logos = $('.logos');
if (logos) { const track = document.createElement('div'), clone = logos.cloneNode(true); track.className = 'track'; clone.setAttribute('aria-hidden', 'true'); $$('img', clone).forEach(i => i.alt = ''); logos.before(track); track.append(logos, clone); }

/* الظهور مع النزول: العناصر المتجاورة تظهر بالتتابع */
const groups = ['.trust p', '.head', '.filters', '.case', '.card', '.why-head', '.points li', '.works .w', '.idea-box', '.cta-box', '.intro > *', '.mvv li', '.values li', '.pieces li', '.svc', '.incl li', '.steps li', '.camp', '.gallery .w', '.contact-text', '.form', '.kpis li', '.chap-head', '.chal .box', '.shift > *', '.panel', '.shots .w', '.reel-card', '.brand', '.bb', '.next-case a', '.foot-grid > div'];
groups.forEach(g => $$(g).forEach((el, i) => { if (!el.classList.contains('rv')) { el.classList.add('rv'); el.style.setProperty('--d', (i % 6) * .1 + 's'); } }));
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; e.target.classList.add('in'); io.unobserve(e.target);
  setTimeout(() => e.target.style.removeProperty('--d'), 1600);
  $$('[data-n]', e.target).forEach(count);
}), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
$$('.rv').forEach(el => io.observe(el));

/* ضوء يتبع المؤشر داخل الكروت */
document.addEventListener('pointermove', e => {
  const g = e.target.closest('.glow'); if (!g) return;
  const r = g.getBoundingClientRect(); g.style.setProperty('--gx', e.clientX - r.left + 'px'); g.style.setProperty('--gy', e.clientY - r.top + 'px');
}, { passive: true });

/* النموذج: يختار الخدمة من الرابط (?s=) ونسخة عرض لا ترسل شيئاً */
const form = $('#form');
if (form) {
  const s = new URLSearchParams(location.search).get('s'), pick = s && $(`[name=service][value="${s}"]`, form); if (pick) pick.checked = true;
  const note = $('.note', form);
  form.addEventListener('submit', e => {
    e.preventDefault(); const el = form.elements, mailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.email.value.trim());
    const bad = [[el.name, !el.name.value.trim()], [el.email, !mailOk]].filter(([f, x]) => (f.setAttribute('aria-invalid', x), x)).map(([f]) => f);
    const none = !$$('[name=service]', form).some(c => c.checked);
    if (bad.length) { note.textContent = bad[0] === el.name ? 'اكتب اسمك الكامل.' : 'اكتب بريداً إلكترونياً صحيحاً.'; return bad[0].focus(); }
    if (none) { note.textContent = 'اختر خدمة واحدة على الأقل.'; return; }
    note.textContent = 'تم استلام رسالتك بنجاح. سيراجع فريق إيليت شركاء النجاح طلبك ويتواصل معك خلال 24 ساعة عمل. (نسخة عرض: لم يُرسل شيء)';
    form.reset();
  });
}
onScroll();
})();
